# Spectre transfer handover for Live QA

11 December 2026 · Follows [the Oxford pilot handover](oxford-pilot-qa-handover.md) · Based on `4944bea`, local commits after `41d51a2`, nothing pushed

## What this run decides

You accepted the Oxford pilot (`19eaa10`) in [your second retest](oxford-pilot-second-retest.md). The same pattern has now been moved to Spectre so that Spectre Wrapper behaves like Oxford Inflator Wrapper. The plan, the baseline measurements and the decisions are in [docs/pilot-spectre.md](../../docs/pilot-spectre.md).

**None of the Spectre changes have been run in Live.** The owner could not approve screen control, so I only ran the baseline (step 0) in Live and implemented the rest against automated tests. This run is therefore the first time the new Spectre runs in Live. Please run every Spectre test.

Oxford's code also changed: its echo and Live-return tracking moved into shared code, and its **Open plug-in** message is now sent by the controller instead of being appended by the build. Its behavior should be identical to the accepted pilot, but it needs a short regression check.

## Owner decisions

- Everything needed to restore Spectre is in the wrapper's 39 parameters. The plug-in bank is no longer saved for a new instance, during editing or when the window closes. A bank in an older Set is still read and kept.
- The A/B slots and preset name in the Wavesfactory window are not kept, as with Oxford.
- Spectre's minimum is now Live 12.4 and Max 9.1.4. All three wrappers now require it.

## Devices

| Build | Location | SHA-256 |
|---|---|---|
| Candidate | `dist/v2/`, built from `4944bea`. Do not rebuild: every build changes the hash. | Spectre `c54b2256eaf718660d168ba85016045fa65b921e08698a1c81e7a631fb25d082` · Oxford `56ffafcfd1617444dfa79e9d31790c6feb5bc9717420a1d96771e630de19ef2c` · Decapitator `06c661620e1c2cadef9c0251670a34466d479b258d1730c95445897f477dd0f6` |
| b5, released | `dist/v2.0-b5/` | Spectre `d82142663b1b87b5085f4f584a79a2ba2155f9ee61e83ab7bfe31c449e09f0fa` · Oxford `d51aac44f907e8a6661996cec37f6fa1afdb28b9345df18c1d953abb128a5045` · Decapitator `71de8629c9df9aa4e83ecd867b691bb153954cf667ff5f58791c5d3996d87a66` |

The panel still says 2.0-b5. As before, never load two Decapitator builds in one Live session.

All automated checks pass: `tests/package.py dist/v2`, `tests/max-host/adapter.cjs`, `tests/editor-state.cjs`, `tests/oxford.cjs`, `tests/spectre.cjs` and `tests/decapitator.cjs`.

Live 12.4.17 is staged in `/Applications` and installs the next time Live starts. My baseline used 12.4.16. Record the version you test with.

## What changed in Spectre

| Commit | Change | Effect for the user |
|---|---|---|
| `15d6ec7` | Oxford's tracking of what the plug-in holds and which Live writes are still unanswered moved into `shared/editor-state.js`. | None for Oxford. Spectre uses the same code. |
| `91bde38` | No bank for a new instance or during editing. A Wavesfactory-window edit becomes one write to Live's parameter. A panel edit goes to the plug-in and is written once to Live. The delayed second write is gone. Live's returns of the wrapper's own writes reach neither the plug-in nor the panel. Panel choices snap to Live's steps before they reach the plug-in. The vendor window is no longer tracked (`untrackedEditor`). | Inserting Spectre is one Undo step. Edits in the window and the panel no longer add "Change in …" entries. The panel can no longer leave the plug-in on an older value than Live. No dark overlay, and **Open plug-in** brings the window to the front. Gain Match works with the window open. |
| `d6161d9` | `spectreView` uses the Visible parameter mode with Undo off, like `oxfordView`. | Collapse and Expand no longer add Undo entries. |
| `4944bea` | Spectre's parameters live only in `devices/spectre/parameters.json`. Both direct devices send "openPlugin" themselves. | None. The VST3 parameter list is unchanged. |

## Baseline from step 0 (b5 code, Live 12.4.16)

- **New instance.** Two Undo entries: "Change in "Spectre Trace"", then "Insert Device".
- **Wavesfactory window.** Each change reports 17 values: frequency, gain and Q of all five bands, plus Input, Output and Mix. Only the edited values differ from what the wrapper holds. A drag added a bank entry above "Change "Band 2 Frequency"".
- **Undo with the window open.** It reached the plug-in, because Spectre does not deactivate its 39 parameter controls.
- **Panel drag.** A band 3 XY drag needed three Undo steps: two bank entries, then one entry that undid both frequency and gain. The same drag left the plug-in and the panel at +1.3 dB while Live held 7.85 dB. A delayed Live return of an earlier write reached the plug-in after the second move. This is a b5 bug, and it depends on timing. A second drag did not show it.
- **Collapse.** Added "Change in "Spectre Trace"" and removed Redo.

## Tests for Spectre

Run each test on the candidate and on b5, and on the direct Spectre VST3 where it applies. Record Undo counts and labels.

### 1. Undo after a Wavesfactory-window drag · required

Use a fresh Set with the transport stopped and no Macro or automation. Make one long, slow hand drag of a band node, changing both frequency and gain. Then press Undo until the start values return, and Redo until the edited values return.

Pass: the start values are reached and Redo reaches the end values, with no "Change in …" entries. Report how many steps one drag takes. Two steps, one per parameter, is acceptable if every step can be undone and redone. Repeat once with the window open during Undo and Redo, and confirm that the window follows each step.

### 2. Panel drag · required

1. Make the same kind of long hand drag on a band node in the wrapper's own panel, in XY mode. Pass: as test 1.
2. Make at least 20 short, fast panel drags on different bands. After each release, compare Live's value (observer) with the panel, the Wavesfactory display and the rendered signal. Pass: all four agree after every release. This is the b5 failure from step 0.
3. Right-click a node to cycle its Color, toggle a band On and Off, and change a Processing menu. Pass: Live, the panel and the Wavesfactory window show the same value, and each change is one Undo step.

During a long drag, also watch whether the node jumps back. It should follow the mouse.

### 3. Automation · required

Use an envelope on Band 2 Gain and start playback with `automation_state = 1`.

1. Open the Wavesfactory window without touching it. Pass: automation keeps running.
2. Drag the band in the window. Pass: automation is taken over (state 2), as with the direct VST3. Re-Enable Automation resumes the envelope, and the plug-in follows.
3. Repeat step 2 with a panel drag.

Also confirm that ordinary playback of an envelope writes nothing to Live.

### 4. Rack Macro · required

Use your Oxford procedure: Band 2 Gain mapped to Macro 1 at 4/127 in a newly created rack, transport stopped, automation off. Make at least 30 drags in the Wavesfactory window and at least 30 drags in the panel.

Pass: after every release, the plug-in returns to the Macro value, Live and the Macro are unchanged, and the rendered signal matches the level before the drag. Brief excursions during a drag are not a failure.

### 5. Save with the window open, then reopen · required

Edit two bands in the window, save with the window still open, close the Set and reopen it from disk. Pass: the same values in Live, the panel and the window, and the same peak level.

### 6. Audio engine off · required

Set both Core Audio devices to *No Device*. Make an edit in the window and one in the panel, save, reopen and check that both return. Then make another edit and press Undo. Record when the plug-in follows. Oxford followed only when the engine came back. Compare with the direct VST3.

### 7. New instance · required

Insert the candidate on an empty track. Pass: one Undo step removes the device, and no "Change in …" entry precedes it.

### 8. Panel view · required

Collapse and Expand. Pass: no new Undo entry, Redo survives, the view is restored after save and reopen, and "Compact view" is not in the automation chooser.

### 9. Vendor window and wrapper controls · required

- No dark overlay appears when the window opens.
- With the window open, a panel edit and a wrapper fader both reach the plug-in, and Undo of each works.
- Click in Live so the window goes behind it, then click **Open plug-in**. Pass: the window comes to the front at the same position.
- Close the window with its own close button, then click **Open plug-in**. Pass: it reopens.

### 10. Gain Match · required

During playback with a level difference:
- An edit in the window greys out the three Gain Match buttons. They return after a fresh three-second window. Repeat with a panel edit.
- Gain Match works with the window open, and your meter confirms the LUFS, RMS and peak corrections.

### 11. Missing plug-in and Retry · required

As in b5: hide or inject a failed Spectre lookup, open a Set with saved values, check the English warning with the track name and the dry signal, restore the lookup and click Retry. Pass: the settings return.

### 12. Latency and minimum version · short

Compare the reported latency with the direct VST3 for Quality Normal, Good and Best, and with Bypass on. If Live 12.3 or older is available, check that all three wrappers are rejected there.

## Oxford regression · short

On the candidate Oxford:
- one Sonnox drag with Undo and Redo
- ten Rack Macro drags with the rendered level checked after each release
- **Open plug-in** bringing the window forward

Pass: as in your second retest.

## Decapitator regression · short

The shared code changed, but Decapitator's behavior should be identical to b5. Check that:
- the editor opens, the overlay appears and clicking it closes the editor
- one editor edit reaches Live
- Undo behaves as in your b5 retest

## Optional trace devices

`python3 tests/pilot/trace_spectre.py` builds `build/pilot-trace/Spectre Trace.amxd`. It behaves like the candidate and logs to `/tmp/m4l-spectre-trace.log`:
- every plug-in report
- every panel edit
- every Live return, with the values the wrapper is still waiting for
- every Live write and every bank write

The acceptance limit is zero bank writes per drag and at most one Live write per edited value. `trace_oxford.py` still works for Oxford.

## Out of scope

CPU, Windows, and Decapitator beyond the regression check.

## What to report

For each test, report:
- pass or fail
- the measured values
- the candidate, b5 and direct VST3 side by side where all three were run

End with a verdict: "Spectre transfer accepted" or "Spectre transfer not accepted", naming each failed criterion.
