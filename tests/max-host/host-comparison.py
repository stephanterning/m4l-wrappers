"""Build the Live devices for the Decapitator host comparison.

Each test track holds Impulse Source, a rack with Keep Left in one chain and the
plug-in followed by Keep Right in the other, then Alignment Probe. The probe
measures the test channel's onset against the dry channel in samples, logs it
with the track's reported device latencies, and sets every Mix parameter on its
track to 0% so that the impulse passes through each plug-in unshaped.
"""
import argparse
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from build import freeze
from host.portable_audio import _box, _patch, _wire

LOG = "/tmp/m4l-alignment.log"


def source():
    patch = _patch()
    for i, (name, text) in enumerate([("count", "count~ 0 32768 1 1"), ("impulse", "==~ 64"),
                                      ("level", "*~ 0.05"), ("output", "plugout~")]):
        _box(patch, name, "newobj", 15, 20 + i * 50, text=text)
    _wire(patch, "count", 0, "impulse", 0)
    _wire(patch, "impulse", 0, "level", 0)
    _wire(patch, "level", 0, "output", 0)
    _wire(patch, "level", 0, "output", 1)
    return patch


def keep(channel):
    patch = _patch()
    _box(patch, "in", "newobj", 15, 20, text="plugin~")
    _box(patch, "silence", "newobj", 175, 70, text="*~ 0.")
    _box(patch, "out", "newobj", 15, 120, text="plugout~")
    kept = 0 if channel == "left" else 1
    _wire(patch, "in", kept, "out", kept)
    _wire(patch, "in", 1 - kept, "silence", 0)
    _wire(patch, "silence", 0, "out", 1 - kept)
    return patch


ONSET = """History n(0), tl(0), tr(0), gl(0), gr(0), ql(0), qr(0), d(0), pairs(0);
n = n + 1;
a = abs(in1);
b = abs(in2);
if (ql >= 1000 && a >= 0.01 && gl == 0) { tl = n; gl = 1; }
if (qr >= 1000 && b >= 0.01 && gr == 0) { tr = n; gr = 1; }
ql = a < 0.001 ? ql + 1 : 0;
qr = b < 0.001 ? qr + 1 : 0;
if (gl && gr) { d = tr - tl; pairs = pairs + 1; gl = 0; gr = 0; }
if (gl && n - tl > 20000) gl = 0;
if (gr && n - tr > 20000) gr = 0;
out1 = (pairs % 64) * 100000 + d + 20000;
out2 = samplerate;"""

LOGGER = """inlets = 2;
outlets = 0;
const logFile = %s;
let rate = 0, last = -1;
function write(line) {
    let f = new File(logFile, "readwrite");
    if (!f.isopen) { f.close(); f = new File(logFile, "write"); }
    if (f.isopen) { f.position = f.eof; f.writestring(line + "\\n"); f.close(); }
}
function track() {
    const api = new LiveAPI(null, "this_device");
    api.goto("canonical_parent");
    return api;
}
function walk(path, visit) {
    const owner = new LiveAPI(null, path);
    for (let i = 0; i < owner.getcount("devices"); i++) {
        const device = new LiveAPI(null, path + " devices " + i);
        visit(device);
        if (Number(device.get("can_have_chains")) === 1)
            for (let c = 0; c < device.getcount("chains"); c++) walk(device.unquotedpath + " chains " + c, visit);
    }
}
function latencies() {
    const parts = [];
    walk(track().unquotedpath, device => {
        let latency = "?";
        try { latency = String(device.get("latency_in_samples")); } catch (error) {}
        parts.push(String(device.get("name")) + "=" + latency);
    });
    return parts.join(",");
}
function dryMix() {
    walk(track().unquotedpath, device => {
        for (let p = 0; p < device.getcount("parameters"); p++) {
            const parameter = new LiveAPI(null, device.unquotedpath + " parameters " + p);
            if (String(parameter.get("name")) === "Mix") parameter.set("value", Number(parameter.get("min")));
        }
    });
}
function msg_float(v) {
    if (inlet === 1) { rate = v; return; }
    if (v === last) return;
    last = v;
    const pairs = Math.floor(v / 100000), offset = Math.round(v - pairs * 100000 - 20000);
    write([Date.now(), String(track().get("name")), rate, pairs, offset, latencies()].join("\\t"));
}
function bang() { dryMix(); }
"""


def probe():
    gen = _patch("dsp.gen")
    for i in range(2):
        _box(gen, f"in{i}", "newobj", 15 + i * 160, 20, text=f"in {i+1}")
        _wire(gen, f"in{i}", 0, "onset", i)
    _box(gen, "onset", "codebox", 15, 80, code=ONSET, numinlets=2, numoutlets=2, outlettype=["", ""])
    for i in range(2):
        _box(gen, f"out{i}", "newobj", 15 + i * 160, 280, text=f"out {i+1}")
        _wire(gen, "onset", i, f"out{i}", 0)
    patch = _patch()
    _box(patch, "in", "newobj", 15, 20, text="plugin~")
    _box(patch, "measure", "newobj", 15, 80, text="gen~", patcher=gen, numinlets=2,
         numoutlets=2, outlettype=["signal", "signal"])
    _box(patch, "pairs", "newobj", 15, 140, text="snapshot~ 20")
    _box(patch, "rate", "newobj", 175, 140, text="snapshot~ 500")
    _box(patch, "log", "v8.codebox", 15, 200, code=LOGGER % json.dumps(LOG), numinlets=2, numoutlets=0)
    # Live's API is available once live.thisdevice reports. Racked plug-ins load later.
    _box(patch, "device", "newobj", 330, 80, text="live.thisdevice")
    _box(patch, "start", "newobj", 330, 140, text="delay 3000")
    _box(patch, "out", "newobj", 15, 320, text="plugout~")
    for i in range(2):
        _wire(patch, "in", i, "measure", i)
        _wire(patch, "in", i, "out", i)
    _wire(patch, "measure", 0, "pairs", 0)
    _wire(patch, "measure", 1, "rate", 0)
    _wire(patch, "pairs", 0, "log", 0)
    _wire(patch, "rate", 0, "log", 1)
    _wire(patch, "device", 0, "start", 0)
    _wire(patch, "start", 0, "log", 0)
    return patch


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    directory = parser.parse_args().output
    directory.mkdir(parents=True, exist_ok=True)
    for name, patch in [("Impulse Source", source()), ("Keep Left", keep("left")),
                        ("Keep Right", keep("right")), ("Alignment Probe", probe())]:
        freeze(patch, directory / (name + ".amxd"), [])
        print(directory / (name + ".amxd"))
