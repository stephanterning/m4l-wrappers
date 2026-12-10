# Oxford pilot handover for Live QA

10 December 2026 · Follows [the b4 comparison](b4-comparison-handover.md) · Based on `19eaa10`, the eighth local commit after `origin/main` (`bfb57ff`)

## Second retest

[Your retest](oxford-pilot-independent-retest.md) passed everything except test 3: on drag 20, Sonnox stayed at 70% while the Macro and Live held 3.15%. Your trace pointed at the cause. When Live refuses an editor edit because the Macro owns the parameter, the pilot sent the Macro value back to the plug-in synchronously, while Sonnox was still reporting its own edit. The plug-in can then apply its edit on top of the value just sent. b5 deferred the correction to the next UI turn and never failed.

`19eaa10` defers the correction to the next UI turn, as b5 did. Ordinary editor edits are still written to Live at once. `tests/editor-state.cjs` now fails if the correction is sent inside the plug-in report.

My own check in Live 12.4.16, using the trace device in a new Rack with Effect mapped to Macro 1 at 0: in four drags in Sonnox, the correction arrived 0–22 ms after the plug-in's last report and never inside it. Sonnox confirmed 0 each time, and the drags added no Undo entries. I could not measure the audio, and the failure was 1 in 20 drags for you, so this does not prove it is gone.

What to run:

- **Test 3 in full, with the rendered signal.** Use your procedure: a newly created mapping, Macro 1 at 4/127, at least 30 drags with Curve at 0 and at least 30 with Curve at +18.62. After each release, check the vendor display and the downstream peak, not only Live's value. Repeat a shorter series on the reopened mapped Set. Run b5 alongside for comparison.
- **Tests 1, 2 and 9 as a short smoke.** They passed, and the change touches only the refused-edit path, but they use the same code.
- **The other tests only if time allows.** Nothing else changed.

The hashes below have changed because everything was rebuilt.

The last state you know is released 2.0-b5 plus the architecture review in `docs/genomlysning-v2.md`. Since then, Oxford Inflator has been rebuilt as a pilot of the review's "one owner, one path" principle. The plan, decisions and my own Live results are in [docs/pilot-oxford.md](../../docs/pilot-oxford.md). This run decides whether the pilot is accepted and the pattern moves on to Spectre.

Only Oxford's behavior changes. Spectre and Decapitator share the edited code, but per-device settings keep their b5 behavior. They need a regression check, not a full run.

## Devices

| Build | Location | SHA-256 |
|---|---|---|
| Pilot | `dist/v2/`, built from `19eaa10`. Do not rebuild: every build changes the hash. | Oxford `80879928bf0be83d12b238a7f70bdc618ae4cd4a8be51805d0f8404d01c8db1f` · Spectre `e899f1051704b8fabf441d52fac12cf764f1df480f74be60f03b3a2060926482` · Decapitator `01824139ca0d3f6eb03ead2140012c0c41fc4a4aac2c92aa0d8d0c8782cd1493` |
| b5, released | `dist/v2.0-b5/`, identical to the `.amxd` files in the released zips | Oxford `d51aac44f907e8a6661996cec37f6fa1afdb28b9345df18c1d953abb128a5045` · Spectre `d82142663b1b87b5085f4f584a79a2ba2155f9ee61e83ab7bfe31c449e09f0fa` · Decapitator `71de8629c9df9aa4e83ecd867b691bb153954cf667ff5f58791c5d3996d87a66` |

The panel still says 2.0-b5. The version has not been bumped. Both builds use the same filenames, so keep each in its own folder and test Set. The Oxford builds can share a Live session. As before, never load two Decapitator builds in one session, because Max registers the native `m4ldecapitator~` class once per process.

All automated checks pass: `tests/package.py dist/v2`, `tests/max-host/adapter.cjs`, `tests/editor-state.cjs`, `tests/oxford.cjs`, `tests/spectre.cjs` and `tests/decapitator.cjs`.

Use your usual setup: Live 12.4.16, the 440 Hz sine at −24.4 dBFS peak, the independent peak meter and the Live API observer for `value`, `is_enabled` and `automation_state`. For Undo and automation, run the pilot, b5 and the Oxford VST3 inserted directly in Live side by side.

## What changed in Oxford

| Commit | Change | Effect for the user |
|---|---|---|
| `b88edab` | The plug-in state bank is no longer saved during vendor-editor edits or when the editor closes. A bank in an older Set is still read and kept for Sets saved while the plug-in is missing. The wrapper's controls stay active while the vendor editor is open. | Fixes the b5 Undo failure: the "Change in Oxford Inflator Wrapper V2" entries are gone, and Redo survives. Undo with the editor open now reaches the plug-in. |
| `4e55b68` | A vendor-editor edit is written to Live's parameter directly through the Live API, at the moment the plug-in reports it. The deferred queue, the `set` on the wrapper control and the extra mirror write are gone. Echoes of values the wrapper itself sent are recognized and not written back. Live returns each write through the `live.*` control 3–11 ms later. The wrapper recognizes its own returns so that a delayed one cannot move the plug-in back during a drag. | Opening the editor no longer takes over automation. Dragging in the editor takes over automation, as with the direct VST3. |
| `30028cb` | Oxford no longer tracks whether the vendor window is open (`untrackedEditor` in `device.json`). No geometry polling, no dark "Click to close plug-in window" overlay, no deactivated controls. **Open plug-in** closes and reopens the window, so it comes to the front even when it is hidden behind Live. | Wrapper controls work with the editor open. Gain Match is usable with the editor open, which b5 blocked. Clicking the wrapper no longer closes the vendor window. |
| `e8bd12a` | The compact/expanded panel state uses the Visible parameter mode with Undo off (`parameter_invisible` 3, `parameter_visible_undoable` 0), like Decapitator's `trimOrigin`. Oxford's minimum is now Live 12.4 / Max 9.1.4. | Collapse and Expand no longer add Undo entries. The view is still saved with the Set. |
| `ebcf519` | A new instance no longer saves a bank. | Inserting Oxford is one Undo step. |
| `19eaa10` | An editor edit that Live refuses, for example because a Macro owns the parameter, is returned to the plug-in on the next UI turn instead of inside the plug-in's report. | The plug-in returns to the Macro value, as in b5. |

**Accepted by the owner:** Sonnox's A/B slot and preset name are not VST3 parameters and are not kept. Only the eight parameter values are restored.

**Expected, not failures:**
- The Undo menu says "Undo Change", or "Undo Change "Curve"" with the audio engine off, instead of b5's "Change Effect".
- The vendor window is a normal Max window and does not float above Live.
- With the audio engine off, Undo changes Live's value at once, but the plug-in follows only when the engine is turned on again. `live.*` controls do not output while the engine is off. This path is unchanged from b5. Compare it with the direct VST3 and report whether the direct plug-in follows immediately.

## Spectre and Decapitator

The shared code changes for these two devices are refactors behind per-device flags (`editorEditsSaveBank = true`, `editorDeactivatesControls = true`). Their expected behavior is identical to b5, including the known Undo and automation limitations. Check briefly:

- The vendor editor opens, the overlay appears and clicking it closes the editor.
- One vendor-editor edit reaches Live.
- Undo behaves as in your b5 retest. Neither better nor worse is expected.

## Tests for the Oxford pilot

This is the full list from the first run. For this retest, "Second retest" above says which tests are required. My own Live results are in the pilot document, but please reproduce them independently. The acceptance criteria are the table under "Godkännande" in [docs/pilot-oxford.md](../../docs/pilot-oxford.md#godkännande).

### 1. Undo after a vendor-editor drag · required

Fresh Set, transport stopped, no Macro or automation. Make one long, slow drag of Effect from 0 to about 71% by hand. I could only produce two plug-in reports per drag, so a long drag with many reports is the open question. Then press Undo until Effect is back at 0, and Redo until it is back at the edited value.

Pass: the starting value is reached and Redo reaches the end value, with no "Change in …" entries. One step per drag is the target. More steps are acceptable if all can be undone and redone. Record the count and labels for the pilot, b5 and direct VST3.

Repeat once with the vendor editor still open during Undo and Redo, and confirm that the plug-in follows each step.

### 2. Automation · required

Use your earlier envelope: Effect 2–80%. Start playback with `automation_state = 1`.

1. Open the vendor editor without touching it. Pass: `automation_state` stays 1 and the value keeps following the envelope.
2. Drag Effect in the vendor editor. Pass: the automation is taken over (`automation_state` 2), exactly as with the direct VST3.
3. Click Re-Enable Automation. Pass: the envelope resumes and the plug-in follows it.

Also run step 1 with the editor closed and an envelope on Input Gain, to confirm that ordinary playback never writes to Live.

### 3. Rack Macro · required

Your b5 procedure: Oxford Effect mapped to Macro 1 at 4 of 127, automation off, transport stopped. Make a click and a drag in the vendor editor.

Pass, as in b5: after every release the vendor control returns to the Macro value, the Macro, the wrapper and Live's value are unchanged, and the output peak is the same before and after. Brief excursions during a drag also happen in b5 and are not a failure. A value that stays after release is.

### 4. Save with the vendor editor open, then reopen · required

Edit Curve and Effect in the vendor editor, save with the editor still open, close the Set and reopen it from disk. Pass: the same values in Live, the wrapper and the vendor editor, and the same peak level.

### 5. Audio engine off · required

Set both Core Audio devices to *No Device*. Make an edit in the vendor editor, save, reopen and check that the edit returns. Then make another edit and press Undo. Record when the plug-in follows, and compare with the direct VST3 (see "Expected, not failures").

### 6. New instance · required

Insert the pilot Oxford on an empty track. Pass: one Undo step removes the device, and no "Change in …" entry follows the insert.

### 7. Panel view · required

Collapse and Expand. Pass: no new Undo entry, the view is restored after save and reopen, and "Compact view" is not in the automation chooser. If a Push is available, report whether "Compact view" appears in its parameter banks.

### 8. Vendor window and wrapper controls · required

- No dark overlay appears when the vendor editor opens.
- With the editor open, a wrapper fader reaches the plug-in. Undo of that fader works.
- Click in Live so the vendor window goes behind it, then click **Open plug-in**. Pass: the window comes to the front at the same position.
- Close the vendor window with its own close button, then click **Open plug-in**. Pass: it reopens.

### 9. Gain Match · required

During playback with a level difference, for example Effect 71%:

- An edit in the vendor editor greys out the three Gain Match buttons immediately. They return after a fresh three-second window. I measured 3.2 s.
- Gain Match works with the vendor editor open.
- Check with your meter that the correction is right for LUFS, RMS and peak, as in your earlier Gain Match runs.

### 10. Missing plug-in and Retry · required

As in b5: hide the Oxford VST3, open the Set, check the English warning with the track name and the dry signal, restore the VST3 and click Retry. Pass: the settings return.

### 11. Latency and minimum version · short

Compare the reported latency with the direct VST3 for Band Split off and on. If Live 12.3 or older is available, check that Oxford is now rejected there. Spectre should still load.

## Optional trace device

`python3 tests/pilot/trace_oxford.py` builds `build/pilot-trace/Oxford Trace.amxd`. It behaves like the pilot and logs every plug-in report, every wrapper write to Live and every bank write to `/tmp/m4l-oxford-trace.log`. Use it to count writes per drag. The acceptance limit is zero bank writes per drag and at most one Live write per reported value. Do not keep it in Sets you measure CPU with.

## Out of scope

CPU, Windows, the transfer to Spectre, and Decapitator beyond the regression check.

## What to report

For each test: pass or fail, the measured values, and the pilot, b5 and direct VST3 side by side wherever all three were run. For test 1, include the Undo count, the labels and how many plug-in reports the drag produced, if you used the trace device. End with a verdict: either "pilot accepted" or "pilot not accepted", naming each failed criterion.
