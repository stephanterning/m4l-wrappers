"""Build an Oxford test device that logs plug-in reports and wrapper writes without changing its behavior.

Each line in the log is: milliseconds, source (host or ctrl), event, details.
"""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT))
import build  # noqa: E402

COMMON = """
const __traceFile = %s, __traceSource = %s;
function __trace(...parts) {
    const line = [Date.now(), __traceSource, ...parts].join("\\t");
    try {
        let f = new File(__traceFile, "readwrite");
        if (!f.isopen) { f.close(); f = new File(__traceFile, "write"); }
        if (f.isopen) { f.position = f.eof; f.writestring(line + "\\n"); f.close(); return; }
    } catch (error) {}
    post(line + "\\n");
}
function __wrap(name, before, after) {
    const original = globalThis[name];
    if (typeof original !== "function") { __trace("missing", name); return; }
    globalThis[name] = function (...args) {
        const context = before ? before(...args) : undefined;
        const result = original.apply(globalThis, args);
        if (after) after(context, ...args);
        return result;
    };
}
"""

HOST = """
const __lastSent = [];
__wrap("param", (slot, value) => { __lastSent[slot] = value; __trace("toPlugin", slot, value, phase); });
__wrap("parameterChanged", (index, value) => {
    if (index < 0) return;
    const slot = inverse[index];
    __trace("pluginReport", slot, value, "lastSent", __lastSent[slot], phase);
});
__wrap("snapshot", () => __trace("snapshot", phase));
__wrap("openPlugin", () => __trace("openPlugin"));
__wrap("closePlugin", () => __trace("closePlugin"));
__wrap("endEditorSession", () => __trace("endEditorSession", editorRequested));
__trace("ready", "host");
"""

CTRL = """
const __observers = [];
let __liveWriteDepth = 0;
const __controlValue = i => Number(patch.getnamed(controlName(i)).getvalueof());
__wrap("control", (i, value) => __trace("fromLive", i, value, phase,
                                        "plugin", pluginValues[i], "pendingReturns", liveReturns[i].join(","),
                                        "insideLiveWrite", __liveWriteDepth));
__wrap("edited", (i, v) => [__controlValue(i), pluginValues[i]],
       (before, i, v) => __trace("edited", i, v, "editorShowing", editorShowing, "plugin", before[1],
                                 "control", before[0], "->", __controlValue(i)));
__wrap("writeLiveValue", (api, i, v) => {
    __liveWriteDepth++;
    __trace("liveWrite", i, v, "live", Number(api.get("value")), "enabled", Number(api.get("is_enabled")),
            "automation", Number(api.get("automation_state")));
}, () => { __liveWriteDepth--; __trace("liveWriteDone"); });
__wrap("flushEditorValues", () => Array.from(pendingEditorValues),
       pending => {
           for (const [i, v] of pending) {
               const api = editorParameters.get(editorParameterName(i));
               __trace("flush", i, v, "live", api ? Number(api.get("value")) : "none",
                       "enabled", api ? Number(api.get("is_enabled")) : "none");
           }
       });
__wrap("plugstate", data => storedState() !== String(data),
       (changed, data) => __trace("bankWrite", changed && phase === "ready" ? "written" : "unchanged", String(data).length));
__wrap("editorWindow", value => __trace("editorWindow", value));
__wrap("initialized", null, () => {
    if (__observers.length) return;
    const device = new LiveAPI(null, "this_device");
    const ids = device.get("parameters");
    for (let k = 0; k + 1 < ids.length; k += 2) {
        const api = new LiveAPI(null, "id " + ids[k + 1]);
        const name = String(api.get("name"));
        for (const property of ["automation_state", "value"]) {
            const observer = new LiveAPI(function (args) {
                if (args[0] === property) __trace(property === "value" ? "liveValue" : "automation", name, args[1]);
            }, "id " + ids[k + 1]);
            observer.property = property;
            __observers.push(observer);
        }
    }
    __trace("observing", __observers.length);
});
__trace("ready", "ctrl");
"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=ROOT / "build" / "pilot-trace")
    parser.add_argument("--log", default="/tmp/m4l-oxford-trace.log")
    parser.add_argument("--keep-controls-active", action="store_true",
                        help="Experiment: never deactivate the wrapper controls while the editor is open")
    args = parser.parse_args()
    ctrl_extra = CTRL + ("\npointerControls.splice(0);\n__trace(\"controls\", \"always active\");\n"
                         if args.keep_controls_active else "")
    original_freeze = build.freeze

    def traced_freeze(patch, path, resources):
        boxes = {row["box"].get("varname"): row["box"] for row in patch["boxes"]}
        for name, source, extra in (("ctrl", "ctrl", ctrl_extra), ("maxHostControl", "host", HOST)):
            boxes[name]["code"] += "\n" + COMMON % (json.dumps(args.log), json.dumps(source)) + extra
        original_freeze(patch, path.with_name("Oxford Trace.amxd"), resources)

    build.freeze = traced_freeze
    args.output.mkdir(parents=True, exist_ok=True)
    build.build_device(ROOT / "devices" / "oxford-inflator", args.output)
    print(args.output / "Oxford Trace.amxd", "logs to", args.log)


if __name__ == "__main__":
    main()
