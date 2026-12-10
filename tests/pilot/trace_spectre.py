"""Build a Spectre test device that logs plug-in reports, panel edits and wrapper writes without changing its behavior.

Each line in the log is: milliseconds, source (host or ctrl), event, details.
"""
from pilot_trace import main

CTRL = """
__wrap("control", (i, value) => __trace("fromLive", i, value, phase,
                                        "plugin", pluginValues[i], "pendingReturns", pendingReturns(i).join(","),
                                        "insideLiveWrite", __liveWriteDepth));
__wrap("param", (i, v) => __controlValue(i),
       (before, i, v) => __trace("panelEdit", i, v, "control", before, "->", __controlValue(i)));
__wrap("edited", (i, v) => __controlValue(i),
       (before, i, v) => __trace("edited", i, v, "editorShowing", editorShowing,
                                 "control", before, "->", __controlValue(i)));
__wrap("captureEditedBank", () => snapshotPending, pending => __trace("captureEditedBank", pending, phase));
"""

if __name__ == "__main__":
    main("spectre", "Spectre Trace", CTRL, "/tmp/m4l-spectre-trace.log")
