"""Check the frozen controls against their painted bounds, optionally after Max loads them."""
import argparse
import json
from itertools import combinations
from pathlib import Path
import subprocess
import tempfile
import time

from package import ROOT, directory


def control_pages(device):
    # Local panel coordinates. Include the dial scales, the complete top-row
    # fields on HG-2 and the full travel of each Oxford fader.
    if device == "studer":
        primary = {2: (10,55,66,108), 0: (102,95,74,68), 1: (313,95,74,68),
                   3: (201,95,86,68), 4: (96,21,86,67), 5: (307,21,86,67)}
        yield primary
        secondary = {6: (657,23,54,42), 13: (733,23,54,42), 16: (657,97,54,42)}
        for j, index in enumerate((7, 9, 11, 14)):
            for row in range(2):
                secondary[index+row] = (411+58*j, 26+66*row, 43, 58)
        yield {**primary, **secondary}
    elif device == "hg2":
        yield {1: (150, 48, 56, 56), 2: (314, 48, 56, 56), 12: (427, 48, 56, 56),
               4: (67, 90, 40, 40), 8: (380, 102, 36, 36),
               3: (17, 122, 32, 30), 6: (119, 122, 44, 30), 7: (334, 128, 16, 27),
               5: (25, 46, 123, 17), 9: (132, 5, 121, 17),
               10: (257, 1, 86, 26), 11: (347, 1, 87, 26), 13: (439, 1, 80, 26)}
    elif device == "decapitator":
        yield {1: (26, 44, 80, 80), 3: (171, 71, 46, 46), 4: (230, 71, 46, 46),
               5: (289, 71, 46, 46), 6: (434, 76, 46, 46), 10: (371, 26, 44, 44),
               0: (152, 131, 202, 30), 2: (116, 27, 28, 28), 7: (418, 42, 30, 19),
               8: (127, 93, 30, 19), 9: (349, 93, 30, 19)}
    elif device == "spectre":
        for base in range(0, 31, 6):
            page = {base+i: (x, 65, 33, 32) for i, x in enumerate((446, 502, 558))}
            page[base+4] = (434, 137, 95, 19)
            page[36 if base == 30 else base+5] = (533, 137, 70, 19)
            if base == 30:
                page[35] = (531, 30, 72, 15)
            else:
                page[base+3] = (572, 30, 32, 15)
            yield page
    elif device == "oxford-inflator":
        yield {"input": (20, 63, 24, 98), "amount": (82, 63, 24, 98),
               "curve": (210, 63, 24, 98), "output": (274, 63, 24, 98),
               "clip": (130, 68, 57, 24), "split": (130, 100, 57, 24),
               "effectIn": (130, 132, 57, 24), "editorButton": (247, 5, 64, 17)}


def verify(device, controls, offset):
    checked = set()
    for page in control_pages(device):
        active = {}
        for key, (x, y, w, h) in page.items():
            name = f"param{key}" if isinstance(key, int) else key
            box = controls[name]
            assert not box.get("ignoreclick") and box.get("active", 1)
            left, top, width, height = box["presentation_rect"]
            left -= offset
            assert left <= x and top <= y and left+width >= x+w and top+height >= y+h, (device, name)
            if device != "oxford-inflator" and box["saved_attribute_attributes"]["valueof"]["parameter_type"] == 0:
                if device == "hg2" and key in (10, 11, 13):
                    # The numbox height follows its font even when the painter is transparent.
                    assert box["maxclass"] == "live.numbox" and box["fontsize"] == 17
                else:
                    assert box["maxclass"] == "live.slider" and box["relative"] == 1
                    assert height >= 50 and not box.get("orientation")
            active[name] = left, top, left+width, top+height
            checked.add(name)
        if device == "spectre" and 35 in page:
            active["inputLink"] = (481, 73, 500, 89)
        for (a, r), (b, s) in combinations(active.items(), 2):
            assert r[2] <= s[0] or s[2] <= r[0] or r[3] <= s[1] or s[3] <= r[1], (device, a, b)
    assert checked == set(controls), (device, checked ^ set(controls))
    print(device, len(checked), "panel targets cover the painted controls without overlap")


def measure(executable, folder, boxes):
    # Max can silently resize live.* objects regardless of presentation_rect.
    # Instantiate only the UI objects. No VST, audio engine or Live Set is needed.
    result = folder / "rectangles.json"
    result.touch()
    code = "const names = " + json.dumps(list(boxes)) + ";\n"
    code += "const path = " + json.dumps(result.as_posix()) + ";\n"
    code += """
const patch = this.patcher;
const measure = new Task(function() {
    const rects = {};
    for (const name of names) rects[name] = patch.getnamed(name).getboxattr("presentation_rect");
    const file = new File(path, "readwrite");
    file.writestring(JSON.stringify(rects));
    file.close();
}, this);
function loadbang() { measure.schedule(750); }
"""
    runner = dict(id="runner", maxclass="v8.codebox", numinlets=1, numoutlets=1,
                  patching_rect=[10, 20, 110, 30], code=code)
    rows = [{"box": dict(box, id=name, varname=name)} for name, box in boxes.items()]
    patch = folder / "Control geometry.maxpat"
    patch.write_text(json.dumps({"patcher": dict(boxes=rows+[{"box": runner}], lines=[],
                                                openinpresentation=1, rect=[80, 80, 950, 169])}))
    process = subprocess.Popen([str(executable), str(patch)])
    try:
        for _ in range(120):
            if result.stat().st_size:
                actual = json.loads(result.read_text())
                for name, box in boxes.items():
                    expected = box["presentation_rect"]
                    assert actual[name] == expected, (name, expected, actual[name])
                print("Max confirmed the dimensions of all", len(actual), "panel controls")
                return
            if process.poll() is not None:
                break
            time.sleep(.25)
        raise RuntimeError("Max did not report control dimensions")
    finally:
        if process.poll() is None:
            process.terminate()
            process.wait(timeout=15)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("devices", type=Path)
    parser.add_argument("--max", type=Path, help="Path to a local Max executable")
    args = parser.parse_args()
    targets = {}
    with tempfile.TemporaryDirectory() as work:
        folder = Path(work)
        for config in sorted((ROOT / "devices").glob("*/device.json")):
            device = config.parent.name
            filename = json.loads(config.read_text())["name"] + ".amxd"
            files = directory((args.devices / filename).read_bytes())
            patch = json.loads(files[filename][1].rstrip(b"\0"))["patcher"]
            visible = {b["varname"]: b for r in patch["boxes"] if (b := r["box"]).get("presentation")}
            x, _, width, _ = visible["face"]["presentation_rect"]
            controls = {k: b for k, b in visible.items() if b["maxclass"].startswith("live.")
                        and x <= b["presentation_rect"][0] < x+width}
            verify(device, controls, x)
            targets.update({device.replace("-", "_")+"_"+k: b for k, b in controls.items()})
            (folder / "wrapper-transparent.js").write_bytes(files["wrapper-transparent.js"][1])
        if args.max:
            measure(args.max, folder, targets)
