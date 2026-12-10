# Oxford pilot · independent Live QA

10 December 2026. **Pilot not accepted.** Test 6 failed twice on the unmodified pilot. This report records the independent run against the handover at `8835c22`. The pilot was built from `e8bd12a`.

## Reproduction on a fresh instance

1. Open a Live-saved test Set in Live 12.4.16 on macOS, with the audio engine running at 96 kHz and transport stopped. Select an empty audio track.
2. Insert the exact pilot AMXD from Live’s browser. Leave all controls alone.
3. Open Edit. The top item is **Undo Change in "Oxford Inflator Wrapper V2"**.
4. Undo once. The wrapper remains on the track. Edit now shows **Undo Insert Device** and **Redo Change in "Oxford Inflator Wrapper V2"**. Undo a second time. The wrapper disappears.

A second fresh insertion produced the same extra entry. Both insertions used the plain pilot without a trace or meter on the track. A separate insertion of Oxford Trace reproduced the same label with its own device name. At initialization the trace recorded `snapshot ready` followed two milliseconds later by `bankWrite written 1372`. This identifies a candidate for the extra history entry. A controlled build isolating that write would establish causality.

## Checks

All six pilot and released b5 SHA-256 values matched the handover. The package check and the adapter, editor-state, Oxford, Spectre and Decapitator suites all passed. Those suites do not inspect Live’s actual Undo menu.

| Handover test | Independent result |
|---|---|
| 1 · Vendor drag and Undo/Redo | Pending physical gesture and comparison. |
| 2 · Automation | No independent vendor-drag comparison yet. |
| 3 · Rack Macro | No independent vendor gesture and peak comparison yet. |
| 4 · Save and reopen with editor open | Pending. |
| 5 · Audio engine off | Pending live comparison. |
| 6 · New instance | **Fail.** Two Undo operations required on the unmodified pilot. |
| 7 · Panel view | Expanded the existing compact panel. The full history, recall and automation chooser checks are pending. |
| 8 · Editor and wrapper controls | Partial. A wrapper Effect drag to approximately 53% raised the independent 440 Hz peak from −24.400 to −22.376 dBFS. Undo restored −24.400 dBFS. Editor visibility during this measurement was unverified. |
| 9 · Gain Match | Pending independent LUFS, RMS and peak checks. |
| 10 · Missing plug-in and Retry | Automated adapter checks passed. The installed Oxford VST3 was present during Live testing. |
| 11 · Latency and minimum version | **Latency passed.** The status bar showed 0 samples at 96 kHz on both the plain pilot and direct VST3, with Band Split off and on. Both changed switch states were verified in Live. The direct VST3 was Sonnox 4.04.0 build 14181. An older Live executable was unavailable. |
| Spectre and Decapitator | Automated regression suites passed. Live editor/overlay, edit and Undo parity are pending. |

## Additional controller check

Three simulated drags sent 240 distinct Effect reports from 0 to 71% through the production JavaScript controller with delayed Live control returns. The test delivered all returns in the first run, the latest return every four ticks in the second and every eight ticks in the third. Each run recorded 240 Live writes, zero snapshot requests and zero echoed parameter messages to the plug-in. A later Undo-like control value reached the plug-in. These are isolated controller results. Actual Live gesture grouping requires the vendor-editor test.

## QA fixture incident

At 19:25:42 local time Live finished closing the pilot Set, began loading the generated direct-reference Set and logged `[std::out_of_range] map::at: key not found` about 53 ms later. macOS recorded a main-thread SIGABRT. The direct reference subsequently loaded successfully from Live’s VST3 browser in a Live-saved Set. The crash occurred with a generated ALS and has not been attributed to the pilot. The two insertion reproductions and the final latency comparison used Live’s normal device insertion path after restart.
