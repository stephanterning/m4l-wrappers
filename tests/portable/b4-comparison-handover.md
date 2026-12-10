# b4 comparison handover for Live QA

10 December 2026 · Follows [the b5 retest](b5-live-retest.md)

The b5 retest failed two areas: vendor-editor edits of automated parameters, and Undo after a vendor-editor drag. b5 did not change the code that handles either case. b5 changed this path only when Live reports `is_enabled = 0` (Rack Macro control). We therefore expect b4 to behave the same way. This run decides whether the failures are old behavior or a b5 regression.

**Decision rule.** If b4 matches b5 in both areas, the failures predate b5. b5 is committed and released with them listed as known limitations, and they move to the planned refactor. If b4 behaves better in any test, b5 has a regression and is held until it is explained.

## Devices

| Build | Location | SHA-256 |
|---|---|---|
| b4, released | `dist/v2.0-b4/` (identical to the `.amxd` inside the released zips) | Decapitator `8d8aeaf910f058d120ed7fabca7d77bbdcbbfe6573a93dd9f6ed07a76930b583` · Oxford `e148963e13c806b9bea57d4482c79ff97288638daff4cc692856318d8d72aa0a` · Spectre `ab1d8c3525c2b7687fc37f9d15161ed073bbb9ad43c453cc4d59c9071afd8e64` |
| b5, candidate | `dist/v2/` | Decapitator `795f34ea424c981fc0a6b9676e926433a4563f58eab0f5cebabd8e0255864f18` · Oxford `43e0050ee2fa03b831155bf517e41004c061b0e841a6eb62044d71123a0df0f3` · Spectre `527c46a6102fb3f22eb875efbc5a6db18f69c47d9250e79f6fc9c02a58f0e93a` |

**Keep b4 and b5 in separate Live sessions.** Both builds use the same filenames, and both Decapitator builds use a native external named `m4ldecapitator~`. Max registers an external class once per process, so a second Decapitator build in the same session can run the first build's native code. Quit Live completely between the b4 run and the b5 run. Put each build in its own test Set that points only to that build's files.

Use the same setup as the retest: Live 12.4.16, the 440 Hz sine at −24.4 dBFS peak, the independent peak meter and the Live API observer for `value`, `is_enabled` and `automation_state`. Remove the QA observer between tests if Live becomes unresponsive, and note it in the report.

## Test A · Vendor edit of an automated parameter

Run for **b4**, **b5** and **the same VST3 inserted directly in Live**. The direct run shows Live's own behavior for this gesture. Overriding automation may be the expected behavior rather than a failure.

Use the retest envelopes: Oxford Effect 2–80%, Decapitator Drive 0.3–4.0, Spectre Band 3 Gain 0.3–6.0 dB. For each:

1. Start playback with the envelope running (`automation_state = 1`).
2. Open the vendor editor without touching any control. Record `automation_state`. The retest saw a possible override around this point, so record it separately.
3. Drag the automated control in the vendor editor and release.
4. Record `automation_state`, the value Live reports and whether the value follows the envelope afterwards.
5. Click Re-Enable Automation and record whether the envelope resumes.

Report per path: whether opening the editor changes the state, whether the drag changes the state, and the value left after release.

## Test B · Undo after one vendor-editor drag

Run for **b4** and **b5**, and if time allows, also for the direct VST3. Use a fresh Set with the transport stopped and no Macro or automation. Use the retest gestures: Oxford Effect 0 → about 71%, Decapitator Drive 0 → 4.5 with AutoGain on, Spectre Band 3 Gain 0 → about +7 dB.

1. Make one continuous drag in the vendor editor and release.
2. Press Undo until the parameter returns to its starting value. Record the number of Undos and the Undo menu label at each step.
3. Press Redo until the parameter returns to the edited value. Record the number of Redos, and whether Redo becomes unavailable before that.

Pay attention to entries labelled "Change in …" with the device name, to OutputTrim entries in Decapitator and to the point where Redo disappears in Spectre. These labels help identify which internal write creates the extra steps.

## Out of scope

The Rack Macro tests are not repeated, because b5 already passed them and b4 is known to keep the wrong sound. The Gain Match, version, platform and warning overlay checks are also out of scope.

## What to report

A table per test with b4, b5 and direct VST3 side by side: the state changes, values, Undo and Redo counts and menu labels. End with a verdict of either "b4 matches b5" or "b4 differs", naming the test and parameter that differs.
