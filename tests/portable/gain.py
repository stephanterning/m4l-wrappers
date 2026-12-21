"""Compare the samples from both gain stages in Max against the release ramp law."""
import argparse
import json
import math
import subprocess
import sys
import tempfile
import time
import uuid
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1]))
from host.portable_audio import _box, _patch, _wire, gain_stage

INPUT = (0.125, -0.75)
PROCESSED = (0.625, -0.375)


def make_probe(folder, live=False):
    patch = _patch()
    name = "gain_test_" + uuid.uuid4().hex
    result = folder / "samples.jsonl"
    controller = "const bufferName = " + json.dumps(name) + ";\n"
    controller += "const resultFile = " + json.dumps(result.as_posix()) + ";\n"
    controller += "const liveTest = " + json.dumps(live) + ";\n"
    controller += (HERE / "gain-probe.js").read_text()
    _box(patch, "control", "v8.codebox", 450, 15, numinlets=1, numoutlets=3, code=controller)
    for stage, post in (("pre", False), ("post", True)):
        _box(patch, stage, "newobj", 25 if not post else 200, 105,
             text="p " + stage, patcher=gain_stage(post))
        _wire(patch, "control", int(post), stage, 5 if post else 2)
    _wire(patch, "pre", 2, "post", 4)
    for i, value in enumerate(INPUT + PROCESSED):
        source = f"input{i}"
        _box(patch, source, "newobj", 10 + i * 100, 55, text=f"sig~ {value}")
        _wire(patch, source, 0, "post", i)
        if i < 2:
            _wire(patch, source, 0, "pre", i)
    _box(patch, "record", "newobj", 25, 195, varname="recorder", text=f"record~ {name} 4")
    _box(patch, "buffer", "newobj", 220, 195, varname="samples", text=f"buffer~ {name} 1000 4")
    for i in range(2):
        _wire(patch, "pre", i, "record", i)
        _wire(patch, "post", i, "record", i + 2)
    _box(patch, "silent", "newobj", 15, 240, text="*~ 0.")
    _wire(patch, "post", 0, "silent", 0)
    if live:
        from build import freeze
        _box(patch, "input", "newobj", 700, 10, text="plugin~")
        _box(patch, "out", "newobj", 15, 280, text="plugout~")
        for ch in range(2):
            _wire(patch, "silent", 0, "out", ch)
        _box(patch, "start", "button", 620, 10, presentation=1, presentation_rect=[8, 52, 34, 34])
        _box(patch, "display", "comment", 700, 65, presentation=1, presentation_rect=[5, 5, 180, 40],
             varname="display", text="Start ramp test")
        _wire(patch, "start", 0, "control", 0)
        patch.update(openinpresentation=1, devicewidth=190, openrect=[0, 0, 190, 169])
        path = folder / "Lab Ramp.amxd"
        result.touch()
        freeze(patch, path, [])
        return path, result
    _box(patch, "dac", "newobj", 15, 280, text="dac~")
    _wire(patch, "silent", 0, "dac", 0)
    _wire(patch, "control", 2, "dac", 0)
    path = folder / "Stereo gain probe.maxpat"
    path.write_text(json.dumps({"patcher": patch}))
    return path, result


def run(max_executable, folder):
    patch, result = make_probe(folder)
    process = subprocess.Popen([str(max_executable), str(patch)])
    try:
        for _ in range(160):
            if result.exists():
                lines = result.read_text().splitlines()
                if lines and lines[-1] == '["done"]':
                    return [json.loads(line) for line in lines[:-1]]
                if lines and lines[-1].startswith('["error"'):
                    raise RuntimeError(lines[-1])
            if process.poll() is not None:
                break
            time.sleep(0.25)
        raise RuntimeError("Max did not finish the muted stereo gain probe")
    finally:
        if process.poll() is None:
            process.terminate()
            process.wait(timeout=15)


def gain(db):
    return 10 ** (db / 20)


def check_channel(values, start, end, duration):
    """The control tick is asynchronous. Locate its edge, then check every sample."""
    if len(values) < 2 * duration or not math.isclose(values[0], start, rel_tol=1e-7):
        raise ValueError("Missing or unexpected initial signal")
    edge = next((i for i, sample in enumerate(values) if sample != values[0]), len(values))
    if end != start and (edge == len(values) or edge + duration >= len(values)):
        raise ValueError("Transition was missing or incomplete")
    for i, actual in enumerate(values):
        if i < edge:
            expected = start
        elif duration and i < edge + duration:
            expected = start + (end - start) * (i - edge + 1) / duration
        else:
            expected = end
        # record~/buffer~ store 32-bit floats. MSP runs the gain calculation at 64 bits.
        if not math.isclose(actual, expected, rel_tol=1e-7, abs_tol=1e-9):
            raise ValueError(f"Sample {i} measured {actual}, expected {expected}")


def verify(rows):
    expected_stages = ["unity-dry", "trim-while-dry", "wet", "wet-retarget",
                       "missing", "new-trim-while-missing", "recovered", "delta",
                       "delta-compensated", "delta-post", "delta-off", "delta-on", "missing-in-delta"]
    if [row[0] for row in rows] != expected_stages:
        raise ValueError("Incomplete sequence of gain measurements")
    for name, rate, channels in rows:
        if rate <= 0 or len(channels) != 4:
            raise ValueError("Invalid measurement format")
        ramp = math.floor(rate * 0.005 + 0.5)
        for i, runs in enumerate(channels):
            values = [value for value, frames in runs for _ in range(frames)]
            if len(values) < rate * 0.04:
                raise ValueError(f"No active audio in {name}, channel {i + 1}")
            ch = i % 2
            dry, processed = INPUT[ch], PROCESSED[ch]
            if i < 2:
                # Pre Gain always processes input, including when Post Gain passes dry audio.
                start, end = {
                    "unity-dry": (0, 0), "trim-while-dry": (0, 12), "wet": (12, 12),
                    "wet-retarget": (12, -6),
                }.get(name, (-6, -6))
                expected = dry * gain(start), dry * gain(end), ramp
            else:
                # The reference stays at unity. Pre is -6 dB for the Delta sequence.
                post = processed * gain(-12)
                linked = processed * gain(-12 + 6)
                adjusted = processed * gain(-3 + 6)
                expected = {
                    "unity-dry": (dry, dry, 0),
                    "trim-while-dry": (dry, dry, 0),
                    "wet": (dry, processed * gain(-18), 0),
                    "wet-retarget": (processed * gain(-18), processed * gain(18), ramp),
                    "missing": (processed * gain(18), dry, 0),
                    "new-trim-while-missing": (dry, dry, 0),
                    "recovered": (dry, post, 0),
                    "delta": (post, post - dry, ramp),
                    "delta-compensated": (post - dry, linked - dry, 0),
                    "delta-post": (linked - dry, adjusted - dry, ramp),
                    "delta-off": (adjusted - dry, adjusted, ramp),
                    "delta-on": (adjusted, adjusted - dry, ramp),
                    "missing-in-delta": (adjusted - dry, dry, 0),
                }[name]
            try:
                check_channel(values, *expected)
            except ValueError as exc:
                raise ValueError(f"{name}, channel {i + 1} at {rate} Hz: {exc}") from exc
        print(f"PASS {name} at {rate} Hz")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("max_executable", nargs="?", type=Path, help="Executable for a separate Max 9 instance")
    parser.add_argument("--live", type=Path, help="Build a silent Live probe in this folder")
    parser.add_argument("--verify", type=Path, help="Check a completed samples.jsonl from Live")
    args = parser.parse_args()
    if args.live:
        args.live.mkdir(parents=True, exist_ok=True)
        print(make_probe(args.live.resolve(), live=True)[0])
    elif args.verify:
        lines = args.verify.read_text().splitlines()
        if not lines or lines[-1] != '["done"]':
            raise ValueError("Incomplete recording")
        start = max(i for i, line in enumerate(lines) if line.startswith('["unity-dry",'))
        verify([json.loads(line) for line in lines[start:-1]])
    elif args.max_executable:
        with tempfile.TemporaryDirectory(prefix="m4l-gain-") as work:
            verify(run(args.max_executable.resolve(), Path(work)))
    else:
        parser.error("Provide a Max executable, --live or --verify")
