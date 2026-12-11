# Decapitator transfer QA in Ableton Live

11 December 2026. **Release decision: not accepted.** The candidate exceeded the 0.1 dB recall limit with AutoGain off, both with and without Punish. The same saved parameters and compensation source produced different audio after reopening.

## Setup

Live 12.4.16 (e33287a1c7), macOS, CoreAudio, Fireface UFX III. The primary rate was 96 kHz. The latency check changed it to 44.1 kHz and restored 96 kHz. Each Decapitator wrapper build ran in its own Live process, using copies of the installed 12.4.16 application. There was no rebuild, update, commit or push. All six SHA-256 values matched the handover. The package check and the adapter, editor-state, Oxford, Spectre and Decapitator automated suites passed.

## AutoGain recall, test 3

A 997 Hz sine at −26.021 dBFS ran continuously through the unmodified devices at 100% Mix. An independent downstream meter recorded peaks. Drive was changed through Live's parameter API. The Set was saved in Live, unloaded, then read from disk. These comparisons cover the restore mechanism. A separate run used an active Arrangement envelope and Live-saved Sets for all three hosts. Physical panel gestures remain unverified.

| State at save | Candidate, before → after (dBFS) | b5, before → after (dBFS) | Direct VST3, before → after (dBFS) |
|---|---:|---:|---:|
| AutoGain on, Drive 7.8 → 8.8 | −15.559 → −15.559 | −15.437 → −15.437 | −15.437 → −15.437 |
| AutoGain on, Arrangement Drive envelope 8.8 → 2 → 8.8 | −15.558945 → −15.559031 | −15.437584 → −15.437456 | −15.437504 → −15.437458 |
| AutoGain on at 7.8, off, Drive to 8.8 (historical +3.50 dB failure path) | **−13.959 → −15.559 (−1.600)** | −13.838 → −13.837 | −13.838 → −13.838 |
| Same sequence with Punish on | **−14.579 → −15.679 (−1.100)** | **−14.501 → −5.301 (+9.200)** | −14.501 → −14.501 |
| AutoGain on, Drive 8.8, final manual trim −7.25 dB (historical −6.80 dB failure path) | −8.759 → −8.759 | −8.638 → −8.638 | −8.640 → −8.637 |
| Audio engine off on reopen, then restored; same settings as row 2 | **−13.959 → −15.559 (−1.600)** | −13.838 → −13.837 | −13.838 → −13.838 |

Candidate and b5 received Cmd+S 19 ms and 18 ms, respectively, after the final manual trim write was logged. Those intervals end at the save command, not the disk write. For the direct control, the trim had already settled when saved. On the candidate, Live's saved compensation-source values were 1.77999997 (Punish off), 3.77999997 (Punish on) and −1 (manual). The exposed parameter values did not change across reopen. The direct VST3's displayed normalized OutputTrim changed from 1.0 to 0.416667 / 0.483333 / 0.475 in the first three cases despite its stable audio level.

A dedicated sample counter on the saved AutoGain-off case measured from the first nonzero audio sample to the first sample above the dry sine's ceiling (0.051 versus a 0.050 peak). Three fresh candidate loads took **570.59, 543.95 and 522.69 ms**. One b5 reference took 562.44 ms. These include device startup and the waveform crossing the threshold. During the ten three-instance Set switches, the no-Punish case sometimes restored correctly: one of eleven loads settled at −13.959 dBFS and the other ten at −15.559 dBFS.

## Opening b5 state with the candidate, test 8

Used a copy of the actual Live-saved b5 Set, preserving its parameters and all four 1,457-byte state blobs. Only the device file reference and QA track labels changed. It opened without a warning. Against the reopened b5 reference, the candidate measured −15.559 vs −15.437 dBFS with AutoGain on and **−15.559 vs −13.837 dBFS** when AutoGain had been switched off. The compatibility criterion failed.

## Dry-referenced latency, test 12

The probe compared simultaneous impulses on separate dry and processed tracks. The numbers before and after the slash are reported latency and measured displacement relative to dry, in samples. Negative displacement means the processed impulse arrived early.

| Live sample rate | Candidate | b5 | Direct VST3 loaded at 96 kHz |
|---|---:|---:|---:|
| 96 kHz | 62 / 0 | 110 / 0 | 110 / 0 |
| 44.1 kHz without reloading | 62 / 0 | 62 / 0 | 110 / −48 |

No Live 12.3 or older installation was found for the conditional version check.

Three serial instances on one track, with the same sine source and active playback, gave median per-track **Performance Impact** readings of **0.2504 candidate, 0.2076 b5 and 0.1598 direct**, across 12 samples per Set. These are Live's raw track-meter values, not system CPU percentages. Each Set ran in its assigned 12.4.16 process with the other QA processes open.

## Coverage by acceptance test

“Open” means the run did not establish the full criterion. A measured failure is identified separately from an unverified gesture.

| # | Test | Status | Live evidence |
|---|---|---|---|
| 1 | Slow Soundtoys Drive drag and Undo/Redo | Open | No verified slow vendor drag with intermediate samples. |
| 2 | Wrapper panel edits | Open | Candidate Punish, Thump and AutoGain each changed through Live's accessible control and returned with one named Undo. Candidate and b5 each traversed styles A → E → N → T → P through the accessible slider. Live grouped those four rapid increments into one Undo back to A. This is a different gesture from clicking four individual Style buttons. The required 20 four-way release comparisons remain open. |
| 3 | AutoGain recall | **Fail** | Cases 2, 3 and 5 exceeded 0.1 dB. The manual-trim case passed. The Arrangement automation case passed in all three hosts. The physical panel gesture and the missing-plug-in Retry subcase remain open. Numerical comparisons are above. |
| 4 | Automation | Open | The Drive envelope ran in state 1. Playback alone left Nothing to Undo on both wrappers. An edit through Live's accessible Drive control put each into takeover; Re-Enable Automation resumed the envelope. Observed takeover values: 3.625 candidate, 3.065 b5, 0.485 normalized direct. Opening the directly hosted editor left the envelope active. Vendor-window gestures and independent verification of zero parameter writes remain open. |
| 5 | Rack Macro | Open | Confirmed a real mapping at 4/127, Drive 0.314961, mapped parameter disabled for direct Live writes, candidate baseline −27.503 dBFS. The 30+30 AutoGain-off and 10+10 AutoGain-on release trials are outstanding. |
| 6 | Save with editor open | Open | No verified save/reopen with Drive and Tone edited through the Soundtoys window. |
| 7 | Audio engine off | Open | With both CoreAudio devices at No Device, candidate and b5 each saved and recalled Drive 7.8 and Tone +1.0 via Live's controls. Tone +2.0 reverted to +1.0 with one Undo Change “Tone” before restarting the engine. Direct Live sliders showed 8.7/+0.2 before saving and 8.8/0.0 after reopening; Undo of a subsequent Tone edit returned to 0.0. Vendor-originated edits and the editor's visual follow time remain open. |
| 8 | Insertion and b5 migration | **Fail** | One Undo Insert Device removed a fresh candidate. b5 needed Undo Change in “Decapitator Wrapper V2”, then Undo Insert Device. Loading legacy state failed the level comparison above. |
| 9 | Collapse/Expand | Open | The saved Set marks the compact-view parameter stored and non-undoable. A candidate Set with its compact parameter set to 1 on disk opened with a visibly compact panel. The analogous b5 fixture showed the expanded panel. Redo survival, view persistence under an actual click and exclusion from the Live automation chooser remain open. |
| 10 | Editor, controls, Gain Match | Open | The screen-control path did not establish that pointer actions reached the embedded Max UI or the floating Soundtoys editor. Gain Match timeout, focus, position and close/reopen remain open. |
| 11 | Missing plug-in, Retry, ten Set switches | Open | Ten switches per build between two Sets with three instances each completed. All three tracks produced wet audio after each load. No warning, crash or hang was observed. Live's two-track missing-plug-in dialog, dry output during failure and post-Retry state remain unverified. |
| 12 | CPU and latency | **Pass for installed Live** | Measured all three track CPU meters and both sample rates against dry. The conditional older-Live check was unavailable. |

## Oxford and Spectre

Inserting either candidate on an empty track produced **Undo Insert Device**. One Undo removed it in both cases. Their package and automated suites passed. Vendor-window Undo/Redo, bring-to-front and ten dry-referenced Macro releases per device still need a working pointer path. Prior QA results were excluded from this run's pass count.

Decapitator transfer not accepted
