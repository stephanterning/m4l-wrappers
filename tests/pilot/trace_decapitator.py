"""Build a Decapitator test device that logs plug-in reports, panel edits, AutoGain
trim sources and wrapper writes without changing its behavior.

Each line in the log is: milliseconds, source (host or ctrl), event, details.
"""
from pilot_trace import main

CTRL = """
__wrap("control", (i, value) => __trace("fromLive", i, value, phase, "insideLiveWrite", __liveWriteDepth));
__wrap("param", (i, v) => __controlValue(i),
       (before, i, v) => __trace("panelEdit", i, v, "control", before, "->", __controlValue(i)));
__wrap("edited", (i, v) => __controlValue(i),
       (before, i, v) => __trace("edited", i, v, "editorShowing", editorShowing,
                                 "control", before, "->", __controlValue(i)));
__wrap("captureEditedBank", () => snapshotPending, pending => __trace("captureEditedBank", pending, phase));
__wrap("rememberTrimSource", null, () => __trace("trimOrigin", Number(patch.getnamed("trimOrigin").getvalueof())));
__wrap("autoTrim", mode => __trace("autoTrim", mode));
__wrap("audioStarted", () => __trace("audioStarted", restoringTrim));
__wrap("sendLiveValues", () => __trace("sendLiveValues", restoringTrim));
"""

if __name__ == "__main__":
    main("decapitator", "Decapitator Trace", CTRL, "/tmp/m4l-decapitator-trace.log")
