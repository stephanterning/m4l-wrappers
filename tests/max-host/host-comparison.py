"""Build the Live devices for the Decapitator host comparison.

Put Impulse Source first on every test track, and leave one track with only the
source as the dry reference. Put Alignment Probe on Main and start the transport.
The source fires when the transport starts and on each beat, so every track emits the
same impulse at the same song time and Live's delay compensation decides where it lands.
The probe pans the dry track left and the plug-in tracks right, sets every Mix
parameter on the plug-in tracks to 0% so the impulse passes through unshaped,
unmutes one plug-in track at a time, and logs the onset offset from dry in samples
with the reported latencies. Stopping the transport ends the rotation and unmutes the
plug-in tracks, so an individual-track export can follow directly. Press the probe's
button to measure again.
"""
import argparse
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from build import freeze
from host.portable_audio import _box, _patch, _wire

LOG = "/tmp/m4l-alignment.log"


# The first impulse lands on the first played sample, so an export that starts on a
# beat tests whether the reported latency is in place before the first audio block.
PULSE = """History phase(0), playing(0);
start = in2 > 0.5 && playing < 0.5;
wrap = in2 > 0.5 && in1 < phase - 0.5;
phase = in1;
playing = in2;
out1 = (start || wrap) * 0.05;"""


def source():
    gen = _patch("dsp.gen")
    for i in range(2):
        _box(gen, f"in{i}", "newobj", 15 + i * 160, 20, text=f"in {i+1}")
        _wire(gen, f"in{i}", 0, "pulse", i)
    _box(gen, "pulse", "codebox", 15, 80, code=PULSE, numinlets=2, numoutlets=1, outlettype=[""])
    _box(gen, "out", "newobj", 15, 280, text="out 1")
    _wire(gen, "pulse", 0, "out", 0)
    patch = _patch()
    _box(patch, "beat", "newobj", 15, 20, text="plugphasor~")
    _box(patch, "sync", "newobj", 175, 20, text="plugsync~")
    _box(patch, "pulse", "newobj", 15, 80, text="gen~", patcher=gen, numinlets=2,
         numoutlets=1, outlettype=["signal"])
    _box(patch, "output", "newobj", 15, 140, text="plugout~")
    _wire(patch, "beat", 0, "pulse", 0)
    _wire(patch, "sync", 0, "pulse", 1)
    _wire(patch, "pulse", 0, "output", 0)
    _wire(patch, "pulse", 0, "output", 1)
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
out2 = samplerate;
out3 = min(ql, 1000000);
out4 = min(qr, 1000000);"""

LOGGER = """inlets = 6;
outlets = 0;
const logFile = LOGFILE;
let rate = 0, last = -1, turn = -1, since = 0, roles = null, failure = "";
const levels = [0, 0, 0, 0];
function write(line) {
    let f = new File(logFile, "readwrite");
    if (!f.isopen) { f.close(); f = new File(logFile, "write"); }
    if (f.isopen) { f.position = f.eof; f.writestring(line + "\\n"); f.close(); }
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
function latencies(path) {
    const parts = [];
    walk(path, device => {
        let latency = "?";
        try { latency = String(device.get("latency_in_samples")); } catch (error) {}
        parts.push(String(device.get("name")) + "=" + latency);
    });
    return parts.join(",");
}
function scan() {
    const song = new LiveAPI(null, "live_set"), dry = [], tests = [];
    for (let t = 0; t < song.getcount("tracks"); t++) {
        const path = "live_set tracks " + t, names = [];
        walk(path, device => names.push(String(device.get("name"))));
        if (names[0] !== "Impulse Source") continue;
        (names.length === 1 ? dry : tests).push({path, index: t, name: String(new LiveAPI(null, path).get("name"))});
    }
    roles = {dry: dry[0], tests};
    // Template buses can sum or process the signal, so measured tracks go straight to Main.
    for (const track of dry.concat(tests)) {
        const api = new LiveAPI(null, track.path);
        try {
            const raw = String(api.get("available_output_routing_types"));
            const main = JSON.parse(raw.slice(raw.indexOf("{"))).available_output_routing_types
                .find(t => /^(Main|Master)$/.test(t.display_name));
            if (main) api.set("output_routing_type", {identifier: main.identifier});
            write([Date.now(), "route", track.index, main ? main.display_name : "none",
                   String(api.get("output_routing_type"))].join("\\t"));
        } catch (error) { write([Date.now(), "route", track.index, String(error)].join("\\t")); }
    }
    for (const track of tests) walk(track.path, device => {
        for (let p = 0; p < device.getcount("parameters"); p++) {
            const parameter = new LiveAPI(null, device.unquotedpath + " parameters " + p);
            if (String(parameter.get("name")) === "Mix") parameter.set("value", Number(parameter.get("min")));
        }
    });
    write([Date.now(), "scan", "dry", dry.map(t => t.index + ":" + t.name).join(","),
           "tests", tests.map(t => t.index + ":" + t.name).join(",")].join("\\t"));
}
function unmuteTests() {
    for (const track of roles.tests) new LiveAPI(null, track.path).set("mute", 0);
}
function rotate() {
    if (!roles || !roles.dry || !roles.tests.length) { cycle.schedule(4000); return; }
    // Rotation ends at the first stop so a later export renders every measured track.
    if (turn >= 0 && Number(new LiveAPI(null, "live_set").get("is_playing")) !== 1) {
        unmuteTests();
        turn = -1;
        write([Date.now(), "stopped", "tests unmuted"].join("\\t"));
        return;
    }
    cycle.schedule(4000);
    turn = (turn + 1) % roles.tests.length;
    since = Date.now();
    new LiveAPI(null, roles.dry.path + " mixer_device panning").set("value", -1);
    new LiveAPI(null, roles.dry.path).set("mute", 0);
    roles.tests.forEach((track, i) => {
        new LiveAPI(null, track.path + " mixer_device panning").set("value", 1);
        new LiveAPI(null, track.path).set("mute", i === turn ? 0 : 1);
    });
}
const cycle = new Task(rotate, this);
function notifydeleted() {
    cycle.cancel();
    report.task.cancel();
}
function report() {
    report.task.schedule(2000);
    const track = roles && turn >= 0 ? roles.tests[turn] : null;
    write([Date.now(), "level", track ? track.index : "-", "quietL", levels[0], "quietR", levels[1],
           "peakL", levels[2].toFixed(4), "peakR", levels[3].toFixed(4), "raw", last, failure].join("\\t"));
}
report.task = new Task(report, this);
// The newest probe on Main replaces older copies so it can be updated without deleting devices by hand.
function replaceOlderProbes() {
    const main = new LiveAPI(null, "live_set master_track"), self = new LiveAPI(null, "this_device");
    for (let i = main.getcount("devices") - 1; i >= 0; i--) {
        const device = new LiveAPI(null, "live_set master_track devices " + i);
        if (String(device.get("name")) === "Alignment Probe" && device.id !== self.id) main.call("delete_device", i);
    }
}
// live.thisdevice starts the probe. Send "bang" again after adding or removing tracks.
function bang() {
    replaceOlderProbes();
    scan();
    cycle.cancel();
    turn = -1;
    rotate();
    report.task.cancel();
    report();
    const song = new LiveAPI(null, "live_set");
    if (Number(song.get("is_playing")) !== 1) song.call("start_playing");
}
function msg_float(v) {
    if (inlet >= 2) { levels[inlet - 2] = v; return; }
    if (inlet === 1) { rate = v; return; }
    if (v === last) return;
    last = v;
    // Skip impulses that straddle a mute change.
    if (!roles || turn < 0 || Date.now() - since < 1000) return;
    try {
        const pairs = Math.floor(v / 100000), offset = Math.round(v - pairs * 100000 - 20000);
        const track = roles.tests[turn];
        write([Date.now(), track.index + ":" + track.name, rate, pairs, offset,
               latencies(track.path), latencies(roles.dry.path)].join("\\t"));
    } catch (error) { failure = String(error); }
}
"""


def probe():
    gen = _patch("dsp.gen")
    for i in range(2):
        _box(gen, f"in{i}", "newobj", 15 + i * 160, 20, text=f"in {i+1}")
        _wire(gen, f"in{i}", 0, "onset", i)
    _box(gen, "onset", "codebox", 15, 80, code=ONSET, numinlets=2, numoutlets=4, outlettype=["", "", "", ""])
    for i in range(4):
        _box(gen, f"out{i}", "newobj", 15 + i * 160, 280, text=f"out {i+1}")
        _wire(gen, "onset", i, f"out{i}", 0)
    patch = _patch()
    _box(patch, "in", "newobj", 15, 20, text="plugin~")
    _box(patch, "measure", "newobj", 15, 80, text="gen~", patcher=gen, numinlets=2,
         numoutlets=4, outlettype=["signal"] * 4)
    _box(patch, "pairs", "newobj", 15, 140, text="snapshot~ 20")
    _box(patch, "rate", "newobj", 175, 140, text="snapshot~ 500")
    for i in range(2):
        _box(patch, f"quiet{i}", "newobj", 335 + i * 100, 140, text="snapshot~ 500")
        _box(patch, f"peak{i}", "newobj", 535 + i * 100, 140, text="peakamp~ 2000")
    _box(patch, "log", "v8.codebox", 15, 200, code=LOGGER.replace("LOGFILE", json.dumps(LOG)), numinlets=6, numoutlets=0)
    # Live's API is available once live.thisdevice reports.
    _box(patch, "device", "newobj", 735, 80, text="live.thisdevice")
    _box(patch, "start", "newobj", 735, 140, text="delay 2000")
    _box(patch, "rescan", "button", 885, 140)
    _box(patch, "out", "newobj", 15, 320, text="plugout~")
    for i in range(2):
        _wire(patch, "in", i, "measure", i)
        _wire(patch, "in", i, "out", i)
    _wire(patch, "measure", 0, "pairs", 0)
    _wire(patch, "measure", 1, "rate", 0)
    _wire(patch, "pairs", 0, "log", 0)
    _wire(patch, "rate", 0, "log", 1)
    for i in range(2):
        _wire(patch, "measure", 2 + i, f"quiet{i}", 0)
        _wire(patch, f"quiet{i}", 0, "log", 2 + i)
        _wire(patch, "in", i, f"peak{i}", 0)
        _wire(patch, f"peak{i}", 0, "log", 4 + i)
    _wire(patch, "device", 0, "start", 0)
    _wire(patch, "start", 0, "log", 0)
    _wire(patch, "rescan", 0, "log", 0)
    return patch


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    directory = parser.parse_args().output
    directory.mkdir(parents=True, exist_ok=True)
    for name, patch in [("Impulse Source", source()), ("Alignment Probe", probe())]:
        freeze(patch, directory / (name + ".amxd"), [])
        print(directory / (name + ".amxd"))
