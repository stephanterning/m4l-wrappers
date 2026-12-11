# Decapitator transfer QA · third retest

11 December 2026. Candidate `683a17d`, handover `e5c332b`. Live 12.4.17 (19ef3b958b), Fireface UFX III, 96 kHz. The sample rate stayed at 96 kHz. All six prebuilt SHA-256 hashes matched the handover before testing. All six automated suites passed. The audio comparisons used separate Live processes for the candidate, b5 and the direct VST3. The final candidate window-position fixture was opened after unloading the direct VST3. No Live Set or session contained both wrapper builds. Candidate Rack referenced the prebuilt archive in `dist/v2/` by absolute path. Its packaged controller contains the new editorTrim deferral and flush. No rebuild, commit or push.

**Release blocker.** With AutoGain on and Drive mapped, one of 24 Soundtoys releases left the candidate **12.4999 dB below baseline** at the 2.2-second check. The next gesture recovered. Live’s OutputTrim also changed on the first gesture. With AutoGain off, all ten releases returned to baseline.

## Run-first results

A 997 Hz sine fed the rack. An independent downstream meter logged peaks in dBFS and sampled Live parameters about every 100 ms. The dry reference was −26.0206 dBFS. Drive was mapped to Macro 1 at 4/127, giving Drive 0.31496063. Each reading below was taken after release plus 2.2 seconds. Brief excursions during drags were allowed.

| Native Drive, AutoGain on | Candidate | Released b5 control (second retest) |
|---|---:|---:|
| Releases at mapped level | 23/24 | 12/12 |
| Settled peaks for passing releases | −27.5027 to −27.5023 | −27.3947 to −27.3945 |
| Failed release | #18, −40.0024 vs −27.5025 before the series | None observed |
| Exposed Drive after every release | 0.31496063 | 0.31496063 |

Live’s OutputTrim was 0.0 dB for over three minutes with AutoGain on before the first gesture. It changed to −0.5 dB and stayed there at every post-release check. Releases 17, 18 and 19 reported identical Drive and OutputTrim but measured −27.5025, −40.0024 and −27.5025 dBFS. The meter logged 27 consecutive samples below −39 dBFS over 2.60 s. These observations identify the audible error without identifying the internal write that caused it.

| Release | Drag distance (px) | Wet at +2.2 s, AutoGain on (dBFS) |
|---:|---:|---:|
| 1 | 135 | -27.5027 |
| 2 | 224 | -27.5025 |
| 3 | 80 | -27.5026 |
| 4 | 330 | -27.5025 |
| 5 | 160 | -27.5024 |
| 6 | 52 | -27.5023 |
| 7 | 280 | -27.5026 |
| 8 | 110 | -27.5026 |
| 9 | 360 | -27.5024 |
| 10 | 70 | -27.5024 |
| 11 | 185 | -27.5026 |
| 12 | 305 | -27.5026 |
| 13 | 120 | -27.5025 |
| 14 | 246 | -27.5024 |
| 15 | 94 | -27.5024 |
| 16 | 260 | -27.5026 |
| 17 | 143 | -27.5025 |
| 18 | 315 | -40.0024 |
| 19 | 66 | -27.5025 |
| 20 | 196 | -27.5025 |
| 21 | 349 | -27.5025 |
| 22 | 128 | -27.5025 |
| 23 | 235 | -27.5024 |
| 24 | 88 | -27.5024 |

**AutoGain off.** Switched off after the on-series, freezing the current trim. Baseline −27.5024 dBFS. All ten releases settled between −27.5027 and −27.5024, with Drive 0.31496063 and OutputTrim −0.5 dB. The signal reached −5.5533 during a gesture, confirming a real edit.

| Unmapped Soundtoys-window edit with AutoGain on | Before | Edited | Undo | Redo |
|---|---:|---:|---:|---:|
| Candidate Drive 7.8 → 3.0, Tone +1, transport stopped | −16.18748 | −23.41440 | −16.18757 | −23.41462 |
| Candidate, separate human Drive gesture 4.4 → 2.8 | −20.90629 | −23.82716 | −20.90624 | −23.82719 |
| Direct VST3, human Drive 8.8 → 3.0, Tone initially 0 | −15.4375 | −22.6804 | −15.4496 at Drive 8.0, Undo history exhausted | −22.6803 at 3.0 before Tone redo |
| b5 Drive 7.8 → 3.0 (second retest) | −15.7632 | −22.8884 | −22.8950 after two steps | −22.8951 after two steps |
| Candidate Output −4.8 → −10.4 dB, Drive fixed at 3.0 | −23.41462 | −29.01473 | −23.41455 | −29.01459 |

All three candidate edits produced one Change “OutputTrim” Undo entry apiece. One Undo and one Redo restored the corresponding audio endpoints to within 0.001 dB. The Output-only gesture reached Live independently of Drive.

**Direct VST3 native gestures.** A human dragged Drive 8.8 → 3.0 and then Tone 0 → +5.2 in the separate Soundtoys window. Drive changed exposed OutputTrim from −14.0 to −4.8 dB (normalized 0.41667 → 0.80000). Undo of Tone restored −22.6806 dBFS. The first Drive Undo reached 3.1 and −22.3719. Live then alternated OutputTrim and Drive entries. From Nothing to Undo to Nothing to Redo there were exactly 100 available steps, 99 from the Drive gesture and one from Tone. At the bottom of the available history Drive was 8.0 and normalized trim 0.475, so the original 8.8 state could not be recovered by Undo; the level was within 0.013 dB of baseline. Redo restored the edited endpoint. The direct host serves as a comparison; the candidate's one-step requirement is assessed on the wrapper.

**Direct VST3 disk recall.** Cmd+S with Soundtoys open, then load Empty and reopen Direct UI from disk. Drive 3.0, Tone +5.2, normalized OutputTrim 0.80000. The meter read −23.0813 dBFS after the gestures and −23.0815 after reopening. This completes the native-gesture comparison previously covered only using Live's sliders.

## Test 7 · Engine-off controls

Both CoreAudio selectors showed No Device for the engine-off controls. Each mouse test included a save, an intervening empty Set and a reopen from disk. No audio level can be measured with the engine off.

| Control and input method | Before | During edit | Reopened from disk |
|---|---|---|---|
| Candidate Decapitator panel, mouse (second retest) | Tone +4.7, Mix 100% | Indicators moved, Nothing to Undo | +4.7, 100% |
| Released b5 Decapitator panel, mouse | Tone +4, Mix 97% | Both indicators moved, exposed values stayed +4/97, Nothing to Undo | +4, 97% |
| Candidate Oxford panel, mouse | Effect 15%, Curve 0 | Visible 54% and +15, exposed values stayed 15%/0, Nothing to Undo | 15%, 0 |
| Released b5 panel, accessibility increment/decrement positive control | Tone +1, Mix 100% | +4 and 97%, Undo Change “Mix” | +4, 97% |
| Direct VST3 host sliders (second retest) | Drive 3.0, Tone +4.7 | Drive 7.7 and Tone −5.2, named Undo entries | 3.0, +4.7 |

**Candidate native Undo timing (current build).** With both audio devices off, the native Drive indicator moved from about 3 to about 7. Undo restored Live’s Drive to 2.8. The native indicator remained near 7 at 0.516 s and 5.438 s after Undo. It returned to the starting position after restoring Fireface at 96 kHz.

**Direct VST3 native Undo timing (current run).** After reopening the native editor with the engine off, the operator moved Tone from +5.2 dB toward Dark. Live offered Undo Change “Tone”. After Undo, Live showed +5.2 dB again, while the Soundtoys knob still pointed toward Dark at 0.493 s and 4.800 s. Closing and reopening the window preceded the edit and Undo in this trial. Fireface output was restored at 96 kHz afterward.

**Criterion failed, behavior reproduced on b5 and Oxford.** Mouse edits on the drawn panels failed to persist under the same conditions. The b5 positive control persisted and candidate native Drive persisted in the second retest. The evidence does not justify a general rule that Live discards all engine-off edits. Classification as a release waiver remains an owner decision.

## Test 10 · Window and Gain Match

The operator confirmed that clicking in Live left the Soundtoys editor open. Clicking Open plug-in again raised the same editor at the same desktop position. In a separate check, the editor’s own close button closed it and Open plug-in reopened it. With transport running, all three Gain Match buttons were active before a native Drive edit. In timed captures all three were dim in the first capture (0.219–0.758 s) and through the capture at 3.094–3.262 s. All three were active again in the capture at 3.348–3.516 s. The three buttons returned together.

The second retest measured panel Tone with the editor open (−24.8891 → −25.8297 dBFS), wrapper Pre Gain (+8.315 dB moved the peak to −17.3200), and successful Undo/Redo of each. The three Gain Match actions produced −25.7340 LUFS-mode, −25.7240 RMS-mode and −26.0240 peak-mode downstream peaks from −16.0140 dBFS. No dark overlay was observed.

## Coverage by test

“Prior” refers to the [second retest](decapitator-transfer-retest-d52eb6d.md) and [first retest](decapitator-transfer-retest-17a5290.md). Carry-forward results identify the specific evidence used. The direct VST3 offset of about 0.12 dB is accepted.

| Test | Result | Measured evidence |
|---|---|---|
| 1 · Vendor Undo | Pass, candidate | Unmapped Drive and Output-only new trials above. Prior AutoGain-off undo/redo −8.4054 → −6.7759 → −8.4054 → −6.7760. |
| 2 · Panel edits | Pass, prior | 20 fast panel edits within 0.0004 dB of independently setting the same endpoints. Five Styles and three switches each took one Undo and one Redo. |
| 3 · AutoGain recall | Pass, prior | The old +3.50 dB case measured −13.959 → −13.959 on disk reopen. The rapid manual trim case (old −6.80 dB) measured −8.759 → −8.759. Panel-origin case −15.8129 → −15.8131, within 0.1 dB. |
| 4 · Automation | Pass, prior | Native override state 2 at Drive 5.6, −24.1342. Re-enable returned state 1 and −23.7677 → −16.8110 during playback. |
| 5 · Rack Macro | **Fail** | AutoGain on 23/24 levels recovered, public trim changed. AutoGain off 10/10 recovered. |
| 6 · Open-editor save | Pass | Native-window disk recall in all three hosts. Candidate and b5 from the second retest, direct newly measured. |
| 7 · Engine-off edits | **Fail** | Mouse panel changes lost on the candidate, b5 and Oxford. Control results above. |
| 8 · Insertion and migration | Pass, prior | One Undo removed insertion. Candidate migrated off/on difference +1.6001 dB, b5 +1.600 dB. |
| 9 · Panel view | Pass, prior | Compact survived disk reopen, Expand worked, Collapse preserved Redo, compact view absent from automation chooser. |
| 10 · Vendor window and Gain Match | Pass | The operator visually confirmed that the open editor kept its position when raised. Native close/reopen passed. All three Gain Match buttons were active again at 3.348–3.516 s. |
| 11 · Retry | Pass, prior | Two tracks initially dry at −26.0206 dBFS and zero samples. After Retry, candidate −15.5590/−13.9590 at 62 samples, b5 −15.4375/−13.8375 at 110 samples. Ten three-instance Set switches passed. |
| 12 · CPU and latency | Pass for installed Live, prior timing | Reported 62 samples on the candidate at 96 kHz. Dry-reference timing and three-host CPU below. Live 12.3 or older was unavailable. |
| Oxford and Spectre regression | Pass, prior | Ten mapped native releases each. Oxford −25.8860, Spectre −25.9940 dBFS. Native Undo/Redo, open editor and single-step insertion passed. Oxford engine-off comparison is separate above. |

| Comparison | Candidate | Released b5 | Direct VST3 |
|---|---:|---:|---:|
| Test 3, frozen trim from 7.8, Drive then 8.8, before → after disk reopen | −13.959 → −13.959 | −13.838 → −13.837 | −13.838 → −13.838 |
| Test 3, frozen trim with Punish, before → after | −14.579 → −14.579 | −14.501 → −5.300 | −14.501 → −14.501 |
| Test 3, manual trim set last, before → after | −8.759 → −8.759 | −8.638 → −8.438 | −8.638 → −8.637 |
| Test 6, native editor save, before → after | −24.8891 → −24.8891 | −23.1115 → −23.1120 | −23.0813 → −23.0815 |
| 96 kHz, reported / measured offset versus dry (samples) | 62 / 0 | 110 / 0 | 110 / 0 |
| 44.1 kHz, direct loaded at 96 kHz (prior) | 62 / 0 | 62 / 0 | 110 / −48 |
| Three serial instances, median track Performance Impact (prior) | 0.2368 | 0.1746 | 0.1645 |

**Failed criteria.** Test 5 failed both post-release level recovery and unchanged public OutputTrim with AutoGain on. Test 7 failed mouse panel-edit persistence, also reproduced on b5 and Oxford.

Decapitator transfer not accepted
