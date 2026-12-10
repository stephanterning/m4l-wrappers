"""Build an Oxford test device that logs plug-in reports and wrapper writes without changing its behavior.

Each line in the log is: milliseconds, source (host or ctrl), event, details.
"""
from pilot_trace import main

CTRL = """
__wrap("control", (i, value) => __trace("fromLive", i, value, phase,
                                        "plugin", pluginValues[i], "pendingReturns", pendingReturns(i).join(","),
                                        "insideLiveWrite", __liveWriteDepth));
__wrap("edited", (i, v) => [__controlValue(i), pluginValues[i]],
       (before, i, v) => __trace("edited", i, v, "editorShowing", editorShowing, "plugin", before[1],
                                 "control", before[0], "->", __controlValue(i)));
"""

if __name__ == "__main__":
    main("oxford-inflator", "Oxford Trace", CTRL, "/tmp/m4l-oxford-trace.log")
