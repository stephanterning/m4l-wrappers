# Decapitator transfer QA · second retest

11 December 2026. Candidate d52eb6d, handover c957070. Live 12.4.17 (19ef3b958b), 96 kHz. All six prebuilt device SHA-256 values matched the handover before testing. The six automated checks passed. Candidate, b5 and direct VST3 ran in separate Live processes. Levels below are downstream peaks in dBFS. The known direct VST3 offset is accepted.

**Release decision.** The AutoGain Undo fix passed. Two independent criteria failed on this candidate. With Drive mapped, a native drag could leave the output 7.30 dB too low. With the engine off, visible panel edits were lost on disk reload.

## Run first

| Open Soundtoys window | Before drag | Edited | Undo | Redo |
|---|---:|---:|---:|---:|
| Candidate, Drive 7.8 to 3.0, AutoGain on | −16.1875 | −23.4144 | −16.1876 | −23.4145 |
| Candidate, same with Punish on | −14.3378 | −10.5387 | −14.3379 | −10.5387 |
| Candidate, human slow drag, Drive 7.8 to 2.9 | −16.1876 | −23.5200 | −16.1876 | −23.5201 |
| b5, Drive 7.8 to 3.0 | −15.7632 | −22.8922 | −22.8947 | −22.8947 |

**Test 1, reported regression passes.** The previous 12.400 dB Undo error did not recur. Both endpoints met the 0.1 dB limit. The human drag lasted 4.76 s and passed through 3.0. Its three Undo levels were −16.1876, −23.4144 and −10.5385. Three Redo levels were −23.4142, −16.1876 and −23.5201. Fast drag, three Undo levels −16.1875, −16.5717 and −16.1875. Three Redo levels −16.5717, −16.1875 and −23.4144. On b5, the first Undo changed trim to 0 while Drive remained at 3.0.

**AutoGain off.** A native Drive edit from 3.2 to 6.3 gave one Change “Drive” entry. Before, after, Undo and Redo measured −8.4054, −6.7759, −8.4054 and −6.7760 dBFS.

**b5 control, two Undo and two Redo steps.** The baseline was −15.7632. The edited state at Drive 3.0 and trim −4.8 measured −22.8884. Undo 1 restored trim 0, and Undo 2 restored Drive 7.8. Both measured −22.8950. The two Redos measured −22.8950 and −22.8951. A direct VST3 native-window Undo remained unverified because Live exposed only its main window to the controller.

**Second Undo with “Output compensation source” visible.** A panel Drive drag from 9.3748 to 7.1701 preceded the native edit to 3.2 (−23.0010). The first Undo restored 7.1701 and −16.6261 versus −16.6263 before the native edit. The second undid the preceding panel gesture, returning to 9.3748 and −15.8129. Live then showed Nothing to Undo. Two Redos restored −16.6261 and −23.0010. The source entry did useful work in this sequence.

**Known manual-trim limit, informational.** Candidate, Drive 7.8, exposed trim 0, automatic level −16.1875. A panel trim change to −13.6063 produced −17.3873. Undo restored public trim 0 and produced −3.7875 (+12.4000 relative to the starting level). Direct VST3, explicit host writes, −15.5419 automatic, −10.3422 after manual trim, −3.1422 after writing 0 (+12.3997). The two controls used different Tone and manual trim settings. Compare the increase within each host.

## Coverage

| Test | Result | Observation |
|---|---|---|
| 1 · Vendor Undo | Pass for reported regression | See acoustic trials and control above. |
| 2 · Panel edits | Pass for acoustic, visual knob and Undo checks | All 20 panel gestures gave the expected wet signal within 0.0004 dB of an independently set Live reference. Panel and native knob positions were captured for each. All five Styles and Punish, Thump and AutoGain reversed and reapplied with one Undo and one Redo. See below for visual coverage. |
| 3 · AutoGain disk recall | Pass for outstanding panel case | Drive 9.374804, Auto shown, public trim 0. Before save −15.8129, after reopening −15.8131. Remaining recall cases passed in the previous retest. |
| 4 · Automation | Pass, candidate | Panel took over at Drive 8.4987, state 2. Re-enable resumed state 1, Drive 6.5015. Opening Soundtoys preserved state 1, Drive 6.7636. Native drag gave state 2, Drive 5.6, −24.1342. Second Re-Enable restored state 1, with Drive advancing from 2.4686 to 7.0760, and the wet signal from −23.7677 to −16.8110. |
| 5 · Rack Macro | **Fail** | See reproducible post-release audio error below. |
| 6 · Save with editor open | Pass for candidate and b5 | Candidate Drive 3.2, Tone +4.7, trim −5.1, −24.8891 before and after reopening. b5 Drive 3.0, Tone +4.7, trim −4.8, −23.1115 before and −23.1120 after. The direct host-control comparison is in the table below. Its native gesture remains open. |
| 7 · Engine-off editing | **Fail** | Panel Tone and Mix did not survive disk reload. Native Drive persisted. See the reproduction below. |
| 8 · Insertion and migration | Pass | One Undo removed the fresh insertion. The legacy AutoGain-on and off cases measured −15.5590 and −13.9590. The difference of +1.6001 dB matches the previous b5 control (+1.600 dB). |
| 9 · Panel view | Pass | Collapse preserved redo of OutputTrim. The saved Set reopened visibly compact, Expand worked, and Compact view was absent from Live’s automation chooser. |
| 10 · Window and Gain Match | Partial | Open plug-in brought the existing window forward. Open-window panel and wrapper edits, Undo, and three gain-match actions measured below. Exact position, native close button and cooldown timing remain unverified. |
| 11 · Retry | Pass for outstanding cases | Both builds named both tracks in the English warning and passed dry at −26.0206 dBFS / 0 samples. After independent Retry clicks, candidate Left/Right measured −15.5590/−13.9590 at 62 samples. b5 measured −15.4375/−13.8375 at 110 samples. Each recalled Drive 8.8 and the respective AutoGain on/off setting. Ten set switches were covered on 17a5290. |
| 12 · CPU and latency | Previously passed on installed Live | Candidate reported 62 samples at 96 kHz. Prior dry-referenced timing passed. |
| Oxford and Spectre | Pass | Oxford Rack, mapped Effect 3.149606%, ten native releases all −25.8860. Native Curve 0 → 39.2857 → 0 → 39.2857, levels −25.8860 → −25.7903 → −25.8860 → −25.7903. Spectre Rack, mapped Band 2 Gain 0.377953 dB, all ten native releases −25.9940 (initial −25.9935, a small simultaneous change in unmapped frequency). Native Band 3 gesture 632.50 Hz/0 dB → 782.24 Hz/+9.3078 → original → edited, downstream −25.9940 → −17.3166 → −25.9940 → −17.3166. Open plug-in brought each still-open editor to the foreground after focus returned to Live. Fresh single-device insertions each produced Undo Insert Device, and one Undo removed each device. |

## Test 2 · Twenty fast panel releases

Independent QA Sets started at Drive 3.2, Tone +4.7 and Mix 100%. Each drag was made in the panel. The panel and Soundtoys positions were captured separately at each endpoint. Neither knob scale gives an exact numeric readout at every position. The values below come from Live and the independent meter.

| Release | Control | Live value | Wet peak (dBFS) |
|---:|---|---:|---:|
| 1 | Drive | 4.2236 | -23.1249 |
| 2 | Tone | 1.8654 | -23.5761 |
| 3 | Mix | 87.4016 | -25.2375 |
| 4 | Drive | 1.7827 | -27.3501 |
| 5 | Tone | 8.2906 | -25.7659 |
| 6 | Mix | 83.4646 | -25.2689 |
| 7 | Drive | 4.9323 | -21.8654 |
| 8 | Tone | 0.3535 | -22.6926 |
| 9 | Mix | 80.3150 | -25.3763 |
| 10 | Drive | 1.1528 | -28.3674 |
| 11 | Tone | 9.9913 | -25.8962 |
| 12 | Mix | 77.1654 | -25.3946 |
| 13 | Drive | 5.6409 | -20.4965 |
| 14 | Tone | -1.5362 | -23.1612 |
| 15 | Mix | 73.2283 | -25.5356 |
| 16 | Drive | 0.3654 | -29.6845 |
| 17 | Tone | 11.6921 | -25.9524 |
| 18 | Mix | 69.2913 | -25.5608 |
| 19 | Drive | 6.3496 | -19.3184 |
| 20 | Tone | -3.0480 | -23.8145 |

**Independent audio comparison.** A separate candidate instance loaded the same saved starting state. Applying all 20 endpoint values through Live gave a maximum absolute error below 0.0004 dB against the panel-gesture render. The long Drive drag, Undo and Redo with AutoGain on measured −16.7246 → −18.5670 → −16.7245 → −18.5669. With AutoGain off, −19.3185 → −10.8246 → −19.3185 → −10.8246. Each accepted gesture gave one Drive Undo. All five Style selections and all three switches returned their starting exposed value on the first Undo and their edited value on the first Redo. Separate panel and vendor screenshots confirmed each Style (A, E, N, T, P) and each switch (Punish, Thump, AutoGain).

## Comparisons

| Measurement | Candidate | b5 | Direct VST3 |
|---|---:|---:|---:|
| Test 6, wet peak before save → after disk reopen, dBFS | −24.8891 → −24.8891 | −23.1115 → −23.1120 | −23.1118 → −23.1121 |
| Test 12, 96 kHz, reported latency / offset versus dry, samples¹ | 62 / 0 | 110 / 0 | 110 / 0 |
| Test 12, 44.1 kHz, direct loaded at 96 kHz, samples¹ | 62 / 0 | 62 / 0 | 110 / −48 |
| Test 12, three instances, median Live Performance Impact¹ | 0.2368 | 0.1746 | 0.1645 |

Test 6 used the Soundtoys editor for the two wrapper builds and Live’s exposed Drive and Tone controls for the direct VST3 with its editor enabled. Direct Drive 3.0 and Tone +4.7 survived reopen. Its normalized OutputTrim changed from 1.0 to 0.8 while its wet level stayed within 0.001 dB. Compare each host with its own starting level.

¹ Dry timing and CPU figures are from the [17a5290 retest](decapitator-transfer-retest-17a5290.md). The second retest independently confirmed 62 samples reported by the candidate at 96 kHz. The sample rate stayed at 96 kHz throughout this run.

## Test 7 · Engine-off editing

Both CoreAudio selectors showed No Device. In a fresh engine-off load starting at Drive 3.2, Tone +4.7 and Mix 100%, a panel Tone drag moved the indicator but left Nothing to Undo. A separate panel Mix drag also left Nothing to Undo. The directly observed on-disk values after saving and reopening were the old Tone +4.7 and Mix 100%. A Drive edit made in the Soundtoys window in the same Set persisted at 2.7. A second cold-load fixture saved native Drive 1.8, likewise retaining the old panel Tone. Another trial started with a working 96 kHz instance, turned off its engine, repeated the panel Tone and native Drive edits, and reopened the file. It saved the new native Drive 8.8 and the old Tone +4.7. Live again used Fireface UFX III at 96 kHz after testing. The downstream meter stops with the engine, so no offline audio level is reported. The pointer obscured the candidate’s native knob indicator in the first screenshot 0.57 s after Undo. Its follow time remains unresolved.

**Direct VST3 control.** With the engine off, Live’s sliders changed Drive from 3.0 to 7.7 and Tone from +4.7 to −5.2. Each produced a named Undo entry. After Cmd+S, loading an empty Set, and reopening from disk, both values reverted to 3.0 and +4.7. In a separate edit, the host slider showed its restored value at the first observation 1.19 s after Undo. Native knob timing remains open. Restoring Fireface at 96 kHz yielded −23.1121 dBFS.

## Test 10 · Open-window controls

With Soundtoys open behind the Live device, the panel Tone edit changed the wet level from −24.8891 to −25.8297. One Undo restored −24.8891 and one Redo restored −25.8297. A wrapper Pre Gain edit from 0 to +8.315 dB moved the output to −17.3200. Undo and Redo restored −25.8294 and −17.3200. Open plug-in brought the still-open Decapitator window forward. The device remained visible without a dark overlay. The Gain Match controls dimmed after a panel edit. The inspector could not observe the three controls during the first three seconds after a native edit, read the floating window’s desktop position, or operate its own close button reliably. Those criteria remain open.

| Gain Match with the editor open | Before (dBFS) | Post Gain applied (dB) | After (dBFS) |
|---|---:|---:|---:|
| LUFS | −16.0140 | −9.72 | −25.7340 |
| RMS | −16.0140 | −9.71 | −25.7240 |
| Peak | −16.0140 | −10.01 | −26.0240 |

## Test 5 reproduction

Use Candidate Rack, map Drive to Macro 1, fix the Macro at 4/127 (Drive 0.31496063). Use the independent downstream meter and a steady 997 Hz signal. Turn AutoGain on. Note the baseline, then drag Drive in the Soundtoys window several times, varying the drag length and releasing fully. Read the meter before the next gesture.

- AutoGain off, 30 panel and 30 vendor releases returned to −39.403 within 0.001 dB. The signal changed during vendor gestures.
- AutoGain on, 10 panel releases stayed at −27.503. Two of 10 vendor releases (2 and 7) measured −34.5025 against −27.5025 at the post-release check.
- In an independent series with a 2.2 s wait after each of 12 varying-length drags, release 3 measured **−34.8024**, 7.300 dB below baseline. The other 11 measured −27.5028 to −27.5024. All 12 reported the same mapped Drive, 0.31496063. The readout was still wrong well after the mouse was released. Five equal-length repeat drags all recovered, so vary the drag distance when reproducing.
- b5 control, 12 varying-length native releases at 2.2 s, −27.3947 to −27.3945. All 12 retained Drive 0.31496063. The candidate’s large sustained offset did not reproduce on b5 in this series.
- The evidence establishes an audible level error with mapped Drive and AutoGain on. It does not isolate which internal write caused it.

**Failed criteria.** Test 5, mapped Drive must return to the original rendered level after every release with AutoGain on. Test 7, panel edits made with the audio engine off must survive saving and reopening.

Decapitator transfer not accepted
