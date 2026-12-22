"""Build silent-at-rest Max for Live controls for the offline rate-change test."""
import argparse
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from build import freeze
from host.portable_audio import _box, _patch, _wire


def source():
    patch = _patch()
    for i, (name, text) in enumerate([
        ("osc", "cycle~ 23.4375"), ("pulse", ">~ 0.99997"), ("amp", "*~ 0.05"),
        ("tone", "cycle~ 7999"), ("low", "*~ 0.006"), ("playing", "plugsync~"),
        ("gate", "*~ 0."), ("out", "plugout~"),
    ]):
        _box(patch, name, "newobj", 15 + i // 4 * 180, 20 + i % 4 * 60, text=text)
    for start, end in [("osc", "pulse"), ("pulse", "amp"), ("tone", "low"),
                       ("low", "gate"), ("amp", "gate")]:
        _wire(patch, start, 0, end, 0)
    _wire(patch, "playing", 0, "gate", 1)
    for channel in range(2):
        _wire(patch, "gate", 0, "out", channel)
    return patch


def delay(mode):
    # The DSP tap follows the actual audio rate independently of the notification to Live.
    tap = "118" if mode == "Fixed" else "samplerate > 70000 ? 118 : 86"
    report = {"Fixed": "118", "Dynamic": "hz > 70000 ? 118 : 86", "Stale": "86"}[mode]
    gen = _patch("dsp.gen")
    code = f"""Delay l(256);
Delay r(256);
n = {tap};
out1 = l.read(n);
out2 = r.read(n);
l.write(in1);
r.write(in2);"""
    _box(gen, "delay", "codebox", 15, 85, code=code, numinlets=2, numoutlets=2, outlettype=["", ""])
    for i in range(2):
        _box(gen, f"in{i}", "newobj", 15 + 150*i, 20, text=f"in {i+1}")
        _box(gen, f"out{i}", "newobj", 15 + 150*i, 260, text=f"out {i+1}")
        _wire(gen, f"in{i}", 0, "delay", i)
        _wire(gen, "delay", i, f"out{i}", 0)

    patch = _patch()
    _box(patch, "in", "newobj", 15, 20, text="plugin~")
    _box(patch, "out", "newobj", 15, 265, text="plugout~")
    _box(patch, "audio", "newobj", 15, 115, text="gen~", patcher=gen,
         numinlets=2, numoutlets=2, outlettype=["signal", "signal"])
    for i in range(2):
        _wire(patch, "in", i, "audio", i)
        _wire(patch, "audio", i, "out", i)
    _box(patch, "rate", "newobj", 190, 60, text="dspstate~")
    _box(patch, "loaded", "newobj", 365, 60, text="live.thisdevice")
    # Let the Set finish loading before the first publication. No delay on rate changes.
    _box(patch, "ready", "newobj", 365, 90, text="delay 1500")
    js = f"""inlets = 1;
outlets = 0;
let previous = -1;
let loaded = false;
function bang() {{
    loaded = true;
    if (previous >= 0) this.patcher.setattr("latency", previous);
}}
function msg_int(hz) {{
    if (hz < 8000) return;
    const value = {report};
    if (previous !== value) {{
        previous = value;
        if (loaded) this.patcher.setattr("latency", value);
    }}
}}
function msg_float(hz) {{ msg_int(hz); }}"""
    _box(patch, "report", "v8.codebox", 190, 115, numinlets=1, numoutlets=0, code=js)
    _wire(patch, "in", 0, "rate", 0)
    _wire(patch, "rate", 1, "report", 0)
    _wire(patch, "loaded", 0, "ready", 0)
    _wire(patch, "ready", 0, "report", 0)
    return patch


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    folder = parser.parse_args().output
    folder.mkdir(parents=True, exist_ok=True)
    freeze(source(), folder / "Rate source.amxd", [])
    for name in ("Dynamic", "Fixed", "Stale"):
        freeze(delay(name), folder / f"Rate {name}.amxd", [])
