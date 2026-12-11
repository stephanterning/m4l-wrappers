# Decapitator transfer handover for Live QA

11 December 2026 · Follows [the Spectre transfer](spectre-transfer-qa-handover.md) · Based on `283ab90` plus documentation, local commits after `6ec1a4a`, nothing pushed

## Outcome

**Accepted by the owner on `283ab90`, 11 December 2026.** In [the final run](decapitator-transfer-final-283ab90.md) every test passed except test 5 with AutoGain on. There the wrapper returned to its level after 18 of 20 drags and the direct VST3 after 0 of 20. The wrapper's worst error was 0.7 dB larger than the direct VST3's. The owner judged this better than the direct VST3 in practice.

## Final run, after your test 5 diagnostic

[Your diagnostic](decapitator-test5-diagnostic-79a4493.md) showed that the direct VST3 cannot meet the original test 5 criterion either. Its levels in your series:
- Live held the mapped Drive at 0.31496.
- The level ranged from −27.90 to −15.41 dBFS across 30 window releases.
- Live's OutputTrim ranged from −15.9 to 0 dB.

**Owner decision on test 5.** As with test 7, the wrapper does not need to do better than the direct VST3. With AutoGain on and Drive mapped, a window drag passes when the wrapper's level error and OutputTrim change are no worse than the direct VST3's in the same series. With AutoGain off, the original criterion still applies.

`283ab90` removes the Drive step after a rejected drag. It was based on an untested assumption and did not measurably help. The other fixes stay.

**Run:**
1. Test 5 on `283ab90`: 20 window releases with AutoGain on and 10 with AutoGain off. Use the parity criterion above for AutoGain on.
2. The items still open from your fourth retest:
   - held drags
   - unmapped test 1 Undo and Redo
   - the Output knob in the window with AutoGain on
   - an engine-off Output-knob edit, then save and reopen
   - Open plug-in raising the editor at the same desktop position
3. A short regression of tests 1, 3 and 8 on the new build.

## Diagnostic run for test 5, after your report on `79a4493`

[Your fourth retest](decapitator-transfer-retest-79a4493.md) still failed test 5. The failure is mapped Drive, AutoGain on and a Soundtoys-window drag. Two fixes based on reasoning have not removed it, so this run collects evidence instead of judging a new candidate. Nothing in the candidate changed.

**1. Direct VST3 control.** Put the direct Decapitator VST3 in an Audio Effect Rack and map Drive to Macro 1 at 4/127. Turn AutoGain on, start from OutputTrim 0 dB, and feed the same 997 Hz sine. Make 30 window drags of varying length, including several held still before release. Read the level 2.2 s after each release. Record Live's Drive and OutputTrim, and whether the Soundtoys knobs return. This shows what Live itself does here. The owner's rule is that the wrapper does not need to do better than the direct VST3.

**2. Candidate log of a failing release.** Load `build/pilot-trace/Decapitator Trace.amxd` (SHA-256 `d0e932ba908b5063afe634ae3defe821c33f91291e33a1de5a9369ead86f1b04`). It behaves like the candidate and logs every plug-in report, wrapper send, Live write and Live return to `/tmp/m4l-decapitator-trace.log`. Use it in place of the candidate in the same rack, with the same Macro mapping. Repeat the test 5 series with AutoGain on until at least one release fails, or up to 40 releases. For each release, note the wall-clock time and the level, so a failing release can be found in the log. Also note the release where Live's OutputTrim first changes. Copy the log next to your report.

Report both parts. A pass or fail verdict on the candidate is not needed for this run.

## Fourth retest, after your report on `683a17d`

[Your third retest](decapitator-transfer-retest-683a17d.md) failed test 5 with AutoGain on and Drive mapped. Test 7 reproduced on b5 and Oxford.

**Owner decision on test 7.** The direct VST3 also loses edits made with the engine off, so the wrapper does not need to keep them. Panel edits lost with the engine off no longer fail test 7. Edits that the wrapper keeps where the direct VST3 does not are allowed.

**Live's OutputTrim moved to −0.5 dB on the first drag.** The wrapper assumed that the Drive report arrives in the same UI turn as its trim. When it came a turn later, the trim was written as a manual trim. With AutoGain on, `79a4493` now holds a trim report for three UI turns. If a Drive report arrives in that time, it decides as before, and a Drive that Live rejects keeps the trim out of Live. UI turns run with the engine off, so a manual Output edit in the Soundtoys window still reaches Live then.

**Release 18 stayed 12.5 dB low.** Live and the plug-in had Drive back at the Macro value. The plug-in still held roughly the automatic trim for the high Drive of the drag, so AutoGain had not re-derived it. My reading is that Soundtoys skipped the recompute because the window gesture was still active when the wrapper returned Drive. This is not measured. `79a4493` waits until no rejected Drive report has arrived for 300 ms. It then sends Drive 0.001 below the Macro value, and 30 ms later the Macro value, so AutoGain re-derives the trim. The step is sent only to the plug-in, never to Live.

I could not run this in Live, because Live was not running.

**Run first:**
1. Test 5 with AutoGain on: at least 30 Soundtoys-window releases of varying length, each read after 2.2 s. Include several releases where the mouse is held still for about a second before letting go. Live's OutputTrim must not change.
2. Test 5 with AutoGain off, 10 releases.
3. With Drive unmapped: test 1 Undo and Redo, and the Output-knob gesture in the window with AutoGain on.
4. One Output-knob edit in the Soundtoys window with the engine off, then save and reopen.

## Third retest, after your report on `d52eb6d`

[Your second retest](decapitator-transfer-retest-d52eb6d.md) passed the Undo fix and failed tests 5 and 7.

**Test 5, mapped Drive with AutoGain on.** Soundtoys reports the new trim just before Drive. The wrapper wrote that trim to Live at once. Live then rejected the Drive that the Macro holds, so Live had accepted a trim that belongs to a Drive that never took effect. When a Live return of that trim was not recognized as the wrapper's own, it reached Soundtoys as a manual trim. Your 7.0–7.3 dB is the gap between the trim for the dragged Drive and the trim for the Macro's Drive. I did not observe the unrecognized return itself.

`683a17d`: with AutoGain on, the reported trim waits for the Drive report. It reaches Live only if Live accepts that Drive. With a Macro on Drive, Live's OutputTrim stays unchanged. Drive returns to the Macro value, and AutoGain derives the trim again. A trim report without a Drive report, for example the Output knob in the Soundtoys window, reaches Live at the end of the UI turn.

**Test 7, engine off.** I have not changed anything here. Decapitator's panel knobs and switches are Live `live.dial`, `live.toggle` and `live.tab` objects placed over the drawn panel, in b5 and in the candidate. Your direct VST3 control also lost its engine-off edits after reopening. My reading is that Live does not keep these parameter changes while the engine is off. Please run the same panel Tone and Mix edits on b5, and on the Oxford panel, so that the owner can decide whether this is a regression.

**Run first:**
1. Your test 5 series with AutoGain on: at least 20 Soundtoys-window releases of varying length, each read after a 2.2 s wait. Also check that Live's OutputTrim does not change.
2. Test 5 with AutoGain off, 10 releases.
3. Test 1, your reproduction: Undo and Redo with AutoGain on, with Drive not mapped.
4. Test 7 controls: b5 panel Tone and Mix with the engine off, then save and reopen. Do the same with the candidate Oxford panel.
5. The Output knob in the Soundtoys window with AutoGain on: one Undo entry, and the level after Undo.

## Second retest, after your report on `17a5290`

[Your retest](decapitator-transfer-retest-17a5290.md) passed recall and b5 migration and failed test 1. Your lead was right. You had set Drive 7.8 through Live with AutoGain on. Soundtoys then applied an automatic trim of about −12.4 dB without reporting it, so Live's OutputTrim stayed at 0 dB. Undo of the window drag restored Drive 7.8 and that old 0 dB together. The wrapper sent the 0 dB to Soundtoys as a manual trim.

`d52eb6d`: with AutoGain on, the wrapper holds a trim value from Live until the end of the UI turn. If Drive or Punish changed in the same turn, AutoGain derives the trim and the held value does not reach the plug-in. A trim from Live on its own still reaches it as a manual trim. That covers automation, a Macro and Undo of a panel trim edit.

My check with the trace device in Live 12.4.17 at 96 kHz, transport running and AutoGain on:
1. A panel Drive drag to 9.45 made the trim automatic, while Live's OutputTrim stayed at −7.56 dB.
2. A Drive drag in the Soundtoys window wrote OutputTrim −1.7 dB and Drive 1.1 to Live. Edit showed "Undo Change "OutputTrim"".
3. **Undo** delivered all values in one UI turn. They were the intermediate values from the drag (Drive 6.6, OutputTrim −10.5), then Drive 9.45 and OutputTrim −7.56. Drive reached the plug-in, briefly 6.6 and then 9.45. No OutputTrim reached it.
4. **Redo** behaved the same way and ended at Drive 1.1, again with no trim sent.

I did not measure the level, so your acoustic check decides. Two observations:
- The intermediate Drive value reaches the plug-in for about 1 ms during Undo and Redo.
- After Undo, Edit showed a new top entry, "Undo Change "Output compensation source"". This is `trimOrigin`, which the wrapper updates when Drive changes. Redo was still available, and after Redo the top entry was "Undo Change "OutputTrim"" again. The earlier code wrote `trimOrigin` during Undo too. Report whether pressing Undo again behaves acceptably.

**Run first:**
1. Your test 1 reproduction: Undo, then Redo, with the window open. Pass: the pre-drag and edited levels are restored within 0.1 dB.
2. The same with Punish on during the drag.
3. A slow and a fast window drag, each with three Undo and three Redo steps.
4. A known limit to measure, not a criterion: set Drive through Live with AutoGain on, drag OutputTrim in the panel, then Undo. Live returns its older OutputTrim, which then reaches Soundtoys as a manual trim. Report the level. Then repeat it on the direct VST3 with a host trim write.

Then complete the open items from your retest table, as before.

## Retest after your first run

You did not accept `ad6846b` ([your report](decapitator-transfer-independent-qa.md)). Both failures and one other finding are addressed below.

**AutoGain recall, tests 3 and 8.** Your levels after reopening matched AutoGain on at the new Drive. On load, the wrapper sent AutoGain off and Live's Drive within the same audio block, so Soundtoys recomputed the trim for the new Drive before it turned AutoGain off. `17a5290` sends AutoGain off on its own, then the remaining values 100 ms later. Audio stays dry until then. I have not run this fix in Live.

**The 0.12 dB offset and 62 samples at 96 kHz.** I reproduced this in Live 12.4.17 (Max 9.1.5) started at 96 kHz:
- `dspstate~` in the device reports 96000.
- Decapitator in `vst~` still reports 62 samples. That is what it reports at 44.1 and 48 kHz.
- It stays at 62 after the following:
  - `disable`
  - a fresh `plug_vst3` while audio runs
  - a recompile of the device's DSP chain
  - a change to 48 kHz and back to 96 kHz

Timing is correct, as you measured, since the reported latency matches the real delay. The owner accepts the resulting 0.12 dB difference from the direct VST3 and keeps `vst~`. Do not fail a test on that offset alone. Do record the reported latency at each rate.

**What to rerun.** All of test 3, test 8 and test 11 (Retry), plus the open parts of your first run: tests 1, 2, 5, 6 and 10, and the Oxford and Spectre regression. Tests 4, 7, 9 and 12 need only a short repeat on the new build.

For test 8, b5 and the candidate are not expected to match in absolute level. Pass when the candidate's level difference between the AutoGain-off and the AutoGain-on Sets equals b5's within 0.1 dB. In your first run b5 measured +1.600 dB, so the candidate should be −13.959 dBFS against its own −15.559.

## What this run decides

You accepted the Spectre transfer. Decapitator now follows the same pattern, so that Decapitator Wrapper V2 behaves like Oxford Inflator Wrapper and Spectre Wrapper. The plan, the measurements and the decisions are in [docs/pilot-decapitator.md](../../docs/pilot-decapitator.md). [The host comparison handover](decapitator-host-comparison-handover.md) is superseded by this one.

This is the largest change since b5:
- Decapitator no longer runs in its own macOS plug-in host (`m4ldecapitator~`). It runs in Max's `vst~` on every platform, like Oxford and Spectre.
- It no longer saves the Soundtoys bank. AutoGain's trim is rebuilt from Live's parameters and `trimOrigin`.
- The vendor window is no longer tracked. There is no dark overlay.

The shared code also lost the bank capture, the editor value queue and the window tracking. Oxford and Spectre no longer used them, but they need a short regression check.

## Owner decisions

- The owner chose `vst~` after the host comparison. Both hosts were aligned with the dry reference in every measured case. The 48-sample error in older documents was the direct VST3, which keeps the latency it had when it was loaded.
- Everything needed to restore Decapitator is in the wrapper's 11 parameters plus `trimOrigin`. A bank in an older Set is still read and kept.
- Soundtoys' A/B slots and preset name are not kept, as with Oxford and Spectre.

## Devices

| Build | Location | SHA-256 |
|---|---|---|
| Candidate | `dist/v2/`, built from `283ab90`. Do not rebuild: every build changes the hash. | Decapitator `5f3a70db7c16415f61e30ed6c7ad9ac84b37747bdddc54a0e2c6b22d7c753c3d` · Oxford `8781bbfb5f9c00f2945e9e159bb4c1cfacd05e6d0be094cacd6094fad4e89e4b` · Spectre `7e3807e9bf4c6dd12ee8022c75f99789c640e23068708da74f27ed9982129979` |
| b5, released | `dist/v2.0-b5/` | Decapitator `71de8629c9df9aa4e83ecd867b691bb153954cf667ff5f58791c5d3996d87a66` · Oxford `d51aac44f907e8a6661996cec37f6fa1afdb28b9345df18c1d953abb128a5045` · Spectre `d82142663b1b87b5085f4f584a79a2ba2155f9ee61e83ab7bfe31c449e09f0fa` |

The panel still says 2.0-b5. Never load two Decapitator builds in one Live session.

All automated checks pass: `tests/package.py dist/v2`, `tests/max-host/adapter.cjs`, `tests/editor-state.cjs`, `tests/oxford.cjs`, `tests/spectre.cjs` and `tests/decapitator.cjs`.

Live is at 96 kHz. The installed Live is now 12.4.17, which applied itself when Live was started on 11 December. Record the version and sample rate you test with.

## What changed in Decapitator

| Commit | Change | Effect for the user |
|---|---|---|
| `8d53735` | `vst~` on every platform. The SDK host, its lookup instance and the build flag are gone. | One host for macOS and Windows. Latency is reported the same way as before. |
| `996a092` | No bank for a new instance, during editing or when the window closes. A Soundtoys-window edit becomes one write to Live. A Drive drag with AutoGain on writes OutputTrim and Drive. A panel edit goes to the plug-in and is written once to Live. Live's returns of the wrapper's own writes reach neither the plug-in nor the panel. AutoGain's trim is rebuilt on load (see below). | Inserting Decapitator should be one Undo step. No dark overlay, and **Open plug-in** brings the window to the front. The wrapper's controls work with the window open. |
| `7b65ed5` | `decapView` uses the Visible parameter mode with Undo off. | Collapse and Expand no longer add Undo entries. |
| `ad6846b` | Shared bank capture, editor queue and window tracking removed. | None intended. |

### How AutoGain is restored

On load the wrapper sends Live's values to the plug-in:
- AutoGain first.
- OutputTrim last, and only if the last trim was set by hand (`trimOrigin` −1).
- If AutoGain was turned off after it set the trim (`trimOrigin` 1 or higher), the wrapper first turns AutoGain on with the Drive and Punish that `trimOrigin` records. Soundtoys computes the trim only while it processes audio, so the wrapper waits for the device's first processed audio, then 100 ms more. It then turns AutoGain off on its own and sends Live's other values 100 ms later. The device passes dry signal meanwhile.

My checks in Live 12.4.16, with Impulse Source and the wrapper's own meters, after save and reopen:
- AutoGain on, Drive changed, AutoGain off, Drive changed again: same level as before saving. Without waiting for audio it came back 3.5 dB too loud.
- AutoGain on with a manual trim of −7.56 dB and Drive 1.57: same level.

## Baseline from b5

- **Soundtoys window drag.** In your b5 retest one drag took 15 Undo steps.
- **Window.** A dark overlay covered the device while the window was open. Clicking it closed the window.
- **AutoGain.** The SDK host saved the bank after each edit, and the bank carried the trim.

## Tests for Decapitator

Run each test on the candidate and on b5, and on the direct Decapitator VST3 where it applies. Record Undo counts and labels.

### 1. Undo after a Soundtoys-window drag · required

Use a fresh Set with the transport stopped and no Macro or automation.

1. With AutoGain off, make one long, slow hand drag of Drive. Press Undo until the start value returns, then Redo until the edited value returns.
2. Turn AutoGain on and repeat. Soundtoys reports OutputTrim and Drive for this drag, and the wrapper writes both to Live. Report how many steps the drag takes and whether every step restores a matching trim and Drive.
3. Repeat step 2 on the direct VST3. Note whether Live's OutputTrim follows the drag there.

Pass: the start values and level return, Redo reaches the end values, and there are no "Change in …" entries. One or two steps per drag is acceptable if every step can be undone and redone. Repeat once with the window open during Undo and Redo, and confirm that the window follows.

### 2. Panel drag · required

1. Make a long hand drag of Drive in the wrapper's panel, with AutoGain off and on. Pass: as test 1.
2. Make at least 20 short, fast panel drags of Drive, Tone and Mix. After each release, compare Live's value (observer) with the panel, the Soundtoys display and the rendered signal. Pass: all four agree after every release.
3. Click each Style button and toggle Punish, Thump and AutoGain. Pass: Live, the panel and the Soundtoys window show the same value, and each change is one Undo step.

### 3. AutoGain recall · required

For each case, record the output level before saving, then save, close, reopen from disk and record it again. Use a steady test signal, and also play the direct VST3 with the same settings where it can show the same state.

1. AutoGain on, Drive changed from the panel and from automation. Live's OutputTrim does not follow these changes, and the panel shows "Auto".
2. AutoGain on, Drive changed, then AutoGain off, then Drive changed again. This was the +3.50 dB case in the review.
3. As case 2 with Punish on during the AutoGain step.
4. AutoGain on and a manual OutputTrim set last. Save about 20 ms after the change, for example with a Macro edit just before Cmd+S. This was the −6.80 dB case in the review.
5. Case 2 again, but reopen with the audio engine off. Turn the engine on, then check the level.
6. Case 2 again, then hide the plug-in and use Retry as in test 11.

Pass: the reopened level equals the level before saving within 0.1 dB, and Live's values are unchanged. Report how long the dry passage lasts on reopen in case 2.

### 4. Automation · required

Use an envelope on Drive and start playback with `automation_state = 1`.

1. Open the Soundtoys window without touching it. Pass: automation keeps running.
2. Drag Drive in the window. Pass: automation is taken over (state 2), as with the direct VST3. Re-Enable Automation resumes the envelope, and the plug-in follows.
3. Repeat step 2 with a panel drag.

Also confirm that ordinary playback of an envelope writes nothing to Live.

### 5. Rack Macro · required

Use your Oxford procedure with Drive mapped to Macro 1 at 4/127. Make at least 30 drags in the Soundtoys window and at least 30 in the panel, with AutoGain off. Then make ten of each with AutoGain on.

Pass: after every release, the plug-in returns to the Macro value, Live and the Macro are unchanged, and the rendered level matches the level before the drag. Brief excursions during a drag are not a failure.

### 6. Save with the window open, then reopen · required

Edit Drive and Tone in the window, save with the window still open, close the Set and reopen it. Pass: the same values in Live, the panel and the window, and the same level.

### 7. Audio engine off · required

Set both Core Audio devices to *No Device*. Make an edit in the window and one in the panel, save, reopen and check that both return. Then make another edit and press Undo. Record when the plug-in follows, and compare with the direct VST3.

### 8. New instance and older Sets · required

1. Insert the candidate on an empty track. Pass: one Undo step removes the device, and no "Change in …" entry precedes it.
2. Open a Set saved with b5 where Decapitator has AutoGain on, and one where AutoGain was turned off after an automatic trim. b5 saved the bank through the SDK host. Pass: the candidate opens without a warning and with the same level as b5.

### 9. Panel view · required

Collapse and Expand. Pass: no new Undo entry, Redo survives, the view returns after save and reopen, and "Compact view" is not in the automation chooser.

### 10. Vendor window and wrapper controls · required

- No dark overlay appears when the window opens.
- With the window open, a panel edit and a wrapper fader both reach the plug-in, and Undo of each works.
- Click in Live so the window goes behind it, then click **Open plug-in**. Pass: the window comes to the front at the same position.
- Close the window with its own close button, then click **Open plug-in**. Pass: it reopens.
- Gain Match works with the window open. An edit in the window greys out the Gain Match buttons until a fresh three-second window.

### 11. Missing plug-in, Retry and set switch · required

1. As in b5: hide or inject a failed Decapitator lookup, open a Set with saved values on two named tracks, check the English warning with both track names and the dry signal, restore the lookup and click Retry. Pass: the settings return.
2. Switch ten times between two Sets with three Decapitator instances each. Pass: no hang, crash, warning or dry audio.

### 12. CPU, latency and minimum version · required

- Compare CPU per track with the direct VST3 using Live's CPU meter, with three instances of each.
- Compare the reported latency with the direct VST3 at the rate you test with and after one sample rate change. The direct VST3 keeps the latency it had when it was loaded, so compare against a dry reference, not against the direct VST3 alone.
- If Live 12.3 or older is available, check that the wrapper is rejected there.

## Oxford and Spectre regression · short

On the candidate Oxford and Spectre:
- one vendor-window drag with Undo and Redo
- ten Rack Macro drags with the rendered level checked after each release
- **Open plug-in** bringing the window forward
- inserting each device is one Undo step

Pass: as in your Spectre run and your second Oxford retest.

## Optional trace device

`python3 tests/pilot/trace_decapitator.py` builds `build/pilot-trace/Decapitator Trace.amxd`. It behaves like the candidate and logs to `/tmp/m4l-decapitator-trace.log`:
- every plug-in report and panel edit
- every Live return and Live write
- AutoGain mode changes, the first processed audio and the delayed send on load
- every change of the trim source

The acceptance limit is zero bank writes and at most one Live write per edited value.

## Out of scope

Windows.

## What to report

For each test, report:
- pass or fail
- the measured values
- the candidate, b5 and direct VST3 side by side where all three were run

End with a verdict: "Decapitator transfer accepted" or "Decapitator transfer not accepted", naming each failed criterion.
