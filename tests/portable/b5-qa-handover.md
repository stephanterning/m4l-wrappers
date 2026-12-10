# 2.0-b5 handover for Live QA

10 December 2026 · Follows [the first b5 Live test](b5-live-qa.md) · Based on `b61e6ce` with uncommitted changes

This build replaces the devices from the first b5 run. The only behavioral change since that run is the Rack Macro fix. Everything else is unchanged and has already passed, so only a short smoke test is needed for those items.

## Devices to test

Build: `python3 build.py` on macOS, output in `dist/v2/`. Compare the hashes before testing.

| File | SHA-256 |
|---|---|
| Decapitator Wrapper V2.amxd | `795f34ea424c981fc0a6b9676e926433a4563f58eab0f5cebabd8e0255864f18` |
| Oxford Inflator Wrapper V2.amxd | `43e0050ee2fa03b831155bf517e41004c061b0e841a6eb62044d71123a0df0f3` |
| Spectre Wrapper V2.amxd | `527c46a6102fb3f22eb875efbc5a6db18f69c47d9250e79f6fc9c02a58f0e93a` |

All automated checks pass: `tests/package.py`, `tests/max-host/adapter.cjs`, `tests/decapitator.cjs`, `tests/oxford.cjs`, `tests/editor-state.cjs` and `tests/spectre.cjs`.

## What changed in b5

| Change | Files | Status after the first Live run |
|---|---|---|
| Version label 2.0-b5 | `build.py`, `devices/*/device.json` | Not reported. Check the label on each panel. |
| Gain Match click targets aligned with the drawn buttons in Oxford and Decapitator | `devices/*/device.maxpat` | Passed |
| Minimum versions: Oxford and Spectre Live 12.0 / Max 9.0.0, Decapitator Live 12.4 / Max 9.1.4 | `devices/*/device.maxpat`, README | Declared and loaded in 12.4.16. Rejection below the minimum not run. |
| Platform flags: Oxford and Spectre All, macOS Decapitator Mac Only | `devices/*/device.maxpat`, `build.py` | Declared. Windows not run. |
| Warning overlay patching width matches presentation width | `devices/*/device.maxpat` | Passed |
| Saved plug-in state limited to one Max symbol (32,767 characters, about 24 KB), with an English warning | `host/adapter.js`, `devices/decapitator/native/external.mm` | Passed on the Oxford `vst~` path. The native Decapitator guard is not exercised. |
| **Rack Macro: vendor editor edits no longer change the sound behind Live's back** | `shared/editor-state.js`, `devices/*/controller.js` | **Changed since the first run. Retest.** |

## The Rack Macro fix

**Problem found in the first run.** When a Rack Macro controlled a wrapper parameter, an edit in the vendor editor changed the plug-in and the sound, while Live and the Macro kept the old value. After saving and reopening, Live's value won, so the Set sounded different from what was heard at save time. The first b5 build only stopped the wrapper from writing the vendor value to Live.

**New behavior.** Edits from the vendor editor are passed to Live on the next UI turn, without a timer. If Live reports the mapped parameter as not enabled (`DeviceParameter.is_enabled = 0`, which is the case for a Macro-controlled parameter), the wrapper now does the following:

1. It does not write to Live.
2. It sends Live's current value back to the plug-in.
3. It returns the wrapper's own control to Live's value.

The plug-in therefore always plays what Live will restore. Parameters with active automation (`automation_state = 1`) are skipped as before. Normal parameters are written to Live as before.

**Expected side effect.** While you drag a Macro-controlled parameter in the vendor editor, the vendor control repeatedly jumps back to the Macro value. This is intended. Please describe how it feels, because it decides whether this behavior is acceptable to users.

## Tests to run

Use the same setup as in the first run: Live 12.4.16, the 440 Hz sine at −24.4 dBFS peak and an independent peak meter before the muted output.

### 1. Rack Macro, audio engine running · required

Repeat the procedure from the first run for all three wrappers: Oxford Effect, Decapitator Drive (Punish and AutoGain on) and Spectre Band 3 Gain. Put each in an Audio Effect Rack, map the parameter to Macro 1 with full range, set Macro 1 to 4 of 127, leave automation off and the transport stopped.

Change only the mapped parameter in the vendor editor, with a single click and with a drag.

Pass criteria:
- The vendor control returns to the Macro value.
- The Macro, the wrapper control and the value Live reports are unchanged.
- The steady output peak is the same before and after the edit, within the meter's resolution. The first run measured, for example, −24.1 dBFS for Spectre.

### 2. Save and reopen · required

For Spectre, make the vendor edit of the Macro-controlled Band 3 Gain, save the Set with the vendor editor open, close the Set and reopen it from disk.

Pass criteria: the vendor editor and the peak level are the same at save time and after reopening. The first run measured a 5.3 dB difference here.

### 3. Rack Macro with the audio engine off · recommended

Set both Core Audio devices to *No Device* and repeat test 1 for one wrapper, preferably Oxford. Check the vendor control and the value Live reports. No audio measurement is possible. The fix must not depend on the audio clock.

### 4. Regression on normal parameters · required

With no Macro mapping, change Oxford Effect, Decapitator Drive and Spectre Band 3 Gain in the vendor editor.

Pass criteria:
- Live's parameter follows the vendor value.
- Undo restores the previous value and Redo restores the edit, as in the earlier v2 checks.
- A parameter with an automation envelope is left to the automation.

### 5. Smoke test of the other b5 changes · short

Open all three devices together. Check the version label 2.0-b5, the absence of version or platform warnings, and one Gain Match click on the left part of each button in Oxford and Decapitator.

### 6. Live 13 beta crash · isolation, not a release blocker

The first run saw a `CODESIGNING / Invalid Page` termination when Live 13.0b30 opened the three-device Set, at the arm64 slice of `m4ldecapitator~`.

Working hypothesis, not established: the external has the same class name and bundle version in every build. If the beta process had already loaded an earlier Decapitator external, Max may have unpacked the new file under the same name while the old one was mapped in memory.

Steps:
1. Quit Live 13 beta completely.
2. Start it and open the same three-device Set as the first action in the session.
3. If it opens, open a Set that contains the b4 Decapitator, then the b5 Set, in the same session.

Record whether each step crashes and include the crash report stack for any crash. If step 2 crashes as well, the hypothesis is wrong.

## Out of scope

CPU, latency, upgrade from older wrappers, Windows, and behavior below the minimum versions. Automated parameters edited in the vendor editor with the transport stopped may diverge in a similar way to the Macro case. That is a known open question for the later refactor, not part of this fix.

## What to report

For each test: pass or fail, the measured values, and the wrapper and parameter used. For test 1, include your judgment of the jump-back behavior while dragging. Note any Max Console output from the devices.
