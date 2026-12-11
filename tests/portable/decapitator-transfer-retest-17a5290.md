# Decapitator transfer retest · 17a5290

11 December 2026. Independent measurements in Live 12.4.17 (19ef3b958b) on macOS, with Fireface UFX III at 96 kHz. All six prebuilt SHA-256 hashes matched the handover at cc7070a before testing. Candidate and released Decapitator ran in separate Live processes. No wrapper was rebuilt.

## Developer handover

**Release blocker: test 1, audible Undo with AutoGain on.** Start with transport stopped, no automation or Macro mapping, Drive 7.8, exposed OutputTrim 0 dB. Drag Drive to 3.0 in the Soundtoys window and Undo once while that window stays open. Live restores Drive 7.8 and OutputTrim 0 dB. The output changes from the original −16.1875 to −3.7875 dBFS. The independent 100 ms meter shows this incorrect level for at least 6.4 seconds on the first Undo and 2.2 seconds on the second, until Redo. This is a sustained level error.

The disk-recall fix did restore the frozen trim in the measured cases, including the two historical failures. A regression test for the remaining issue should record the wet signal at the start, after one continuous native-editor gesture, after Undo and after Redo. Assert the starting and edited levels separately. Checking only the two exposed parameters misses this failure. The runtime cause of the Undo error has not been traced.

## Test 3 · Levels before saving and after reopening from disk

A continuous 997 Hz sine at −26.021 dBFS fed each device at 100% Mix. An independent downstream peak meter measured the acoustic result. The initial parameter changes used Live's parameter interface. Levels below are dBFS. The acceptance limit is 0.1 dB within the same host.

| State at save | Candidate before → after | b5 before → after | Direct VST3 before → after |
|---|---:|---:|---:|
| AutoGain on, Drive 7.8 → 8.8 | −15.559 → −15.559 | −15.437 → −15.437 | −15.437 → −15.437 |
| AutoGain on at 7.8, off, Drive to 8.8 | −13.959 → −13.959 | −13.838 → −13.837 | −13.838 → −13.838 |
| Same sequence with Punish on | −14.579 → −14.579 | −14.501 → −5.300 | −14.501 → −14.501 |
| AutoGain on, Drive 8.8, manual output trim −7.25 dB last | −8.759 → −8.759 | −8.638 → −8.438 | −8.638 → −8.637 |

A separate Arrangement-envelope disk reopen measured −15.559 → −15.559 dBFS candidate, −15.438 → −15.437 dBFS b5, and approximately −15.438 → −15.438 dBFS direct. Candidate playback alone left Nothing to Undo. For case 5, both candidate CoreAudio devices showed No Device while the saved Set was reopened. Restoring Fireface UFX III at 96 kHz produced −13.959 dBFS in the frozen-trim case, matching its −13.959 dBFS pre-save reference. The other three tracks also returned to the levels in the table.

The candidate passed all four measured recall cases. Its largest absolute level change was less than 0.00005 dB, against a 0.1 dB limit. All 16 exposed controls stayed at their saved values within 0.0001 in Live’s native parameter units. In the direct VST3 manual-trim control, normalized OutputTrim changed from 0.697917 to 0.700000 on reopen while the audio level stayed within 0.001 dB. In the rapid-save case Cmd+S was dispatched 8 ms after the candidate trim write and 15 ms after the b5 write. The direct VST3 was saved after the trim settled. The b5 control missed recall by +9.200 dB with Punish and +0.200 dB with the rapid trim edit.

In a separate AutoGain-off load the sample counter measured 78,591 samples (818.66 ms) for the candidate and 50,293 samples (523.89 ms) for b5 from first nonzero audio to the first sample above the dry sine's ceiling.

## Test 8 · Opening a b5 Set

The candidate opened the legacy fixture with its b5 state blobs present, with no warning. For AutoGain on and off the candidate measured −15.559 and −13.959 dBFS. Reopened b5 measured −15.437 and −13.837 dBFS. The off-minus-on differences were **+1.600 dB candidate and +1.600 dB b5**. The migration criterion passed. In Live’s browser, inserting the candidate from a single-device chain onto an empty track produced **Undo Insert Device**. One Undo removed it and left **Redo Insert Device**. A separate inspection of the saved ALS files found the empty state marker `[0]` in all four fresh candidate instances, and again in the candidate UI Set saved with the editor open. All four legacy fixture instances contained the original 1,457-byte b5 state records. Both parts of test 8 passed. The accepted absolute offset is about −0.122 dB.

## Test 11 · Ten Set switches

Each host started in a three-instance Set and switched between two Sets ten times. All 33 settled track readings for each build were wet. There was no warning, crash or hang during these switches. On each of the eleven loads the candidate settled at −15.559, −13.959 and −14.579 dBFS respectively. In the first QA run the no-Punish case had restored the expected level only once in eleven loads.

The b5 control settled at −15.437, −13.837 and approximately −5.300 dBFS in both three-track Sets. Its third track was wet but retained the known incorrect recalled level with Punish.

For Retry, a scratch copy of the prebuilt archive ran in a separate, initially empty Live process. Only the first VST3 lookup requested a nonexistent name. Clicking Retry ran the normal lookup. One English alert listed both Candidate Left and Candidate Right. Both passed the −26.021 dBFS dry reference while lookup failed. On Candidate Right, Retry restored the saved AutoGain-off state at Drive 8.8 and −13.959 dBFS, within 0.001 dB of its pre-save level. All 16 exposed controls on Right matched their pre-Retry values, including Drive 8.8, AutoGain off, Mix 100% and OutputTrim 0 dB. Reported latency changed from 0 to 62 samples when processing resumed. Left still measured −26.021 dBFS and 0 samples at last observation. There is no confirmed Retry gesture for Left. The ordinary candidate and released archives in dist remained untouched.

## Test 12 · Reported latency

| Sample rate | Candidate reported / measured vs dry | b5 reported / measured vs dry | Direct VST3 reported / measured vs dry |
|---|---:|---:|---:|
| 96 kHz | 62 / 0 samples | 110 / 0 samples | 110 / 0 samples |
| 44.1 kHz, direct loaded at 96 kHz | 62 / 0 samples | 62 / 0 samples | 110 / −48 samples |

The retest temporarily changed Live to 44.1 kHz, then restored 96 kHz. The negative offset means the directly hosted impulse arrived early. The candidate’s compensation remained sample-aligned. For three serial instances playing the identical source, median per-track Live Performance Impact (12 readings) was 0.2368 candidate, 0.1746 b5 and 0.1645 direct. These are Live meter units.

## Oxford and Spectre

Separate one-device insertions each produced **Undo Insert Device**. One Undo removed each device and left **Redo Insert Device**. All six package and automated checks in the handover also passed.

Oxford Rack passed the ten-release criterion at Macro 1 = 4/127 and mapped Effect = 3.149606%. With Effect In enabled, 13 individually timed native-window gestures produced independently sampled excursions above −23.1 dBFS. Every one settled back to −25.886 dBFS. A separate batch with Effect In bypassed was excluded. In the same floating editor, a drag of the unmapped Curve fader, one Undo, and one Redo showed 0 → +40.8 → 0 → +40.8 in the Sonnox display. The downstream peaks for the four states were -25.8860, -25.7866, -25.8860, -25.7866 dBFS.

## Test 1 · Soundtoys Drive drag and Undo — FAIL

With playback stopped and AutoGain on, the tester dragged the Soundtoys Drive knob from 7.8 to 3.0. The independent observer recorded 49 distinct Drive values. Live offered one Undo entry, Change "OutputTrim". The editor remained open.

| Candidate | Drive | Live OutputTrim | Wet peak (dBFS) |
|---|---:|---:|---:|
| Before drag | 7.8 | 0.0 dB | −16.1875 |
| After release | 3.0 | −4.8 dB | −23.4146 |
| After one Undo | 7.8 | 0.0 dB | −3.7875 |
| After one Redo | 3.0 | −4.8 dB | −23.4145 |

Undo returned the displayed parameters and the editor's Drive position, but the sound was **12.400 dB louder** than before the gesture. Redo returned the edited level. This violates the test's explicit acoustic Undo criterion.

**Direct VST3 diagnostic control.** With AutoGain on, changing Drive from 7.8 to 3.0 and back through Live’s parameter interface restored the starting peak (−15.5421 → −22.6798 → −15.5421 dBFS). Writing a manual 0 dB trim at the restored Drive then raised the direct VST3 to −3.1421 dBFS, an increase of exactly **12.400 dB**. This independently reproduces the magnitude of the candidate error and provides a specific lead: check whether Undo sends the old exposed 0 dB trim as a manual edit after Drive has recomputed an automatic trim. This was an explicit host-parameter write on the direct VST3. Its native gesture/Undo control is still outstanding.

## Test 6 · Live save with the Soundtoys window open — candidate PASS

Drive was edited in the floating Soundtoys window to 3.0 and Tone to +4.7. With the window still open, Cmd+S updated the Set on disk. Live then loaded an empty Set and reopened the saved file. The panel and reopened vendor editor showed the corresponding positions. Live recalled Drive 3.0, Tone +4.7 and OutputTrim −4.8 dB. Peak level before save and after reopening was −25.199 dBFS in both cases.


## Test 5 · Mapped Drive

Macro 1 was 4/127 and Live's mapped Drive was 0.314961. With AutoGain off, the candidate's 30 floating-editor drags all returned to the baseline of −39.403 dBFS (release readings −39.4026 to −39.4023 dBFS). During a gesture the meter reached −31.381 dBFS. Drive stayed mapped. With 30 attempted panel gestures off and 10 on, the meter stayed within 0.001 dB of its initial −39.403 and −27.503 dBFS respectively. The input did not produce visible changes in a positive-control panel drag on an unmapped knob. Those panel attempts cannot establish a passing gesture test.

## Coverage by acceptance test

| Test | Candidate status | Evidence or remaining criterion |
|---|---|---|
| 1 · Vendor Undo | **Fail** | The same Undo/Redo pair reproduced the +12.400 dB error twice. Redo restored the edited level. The direct and b5 hand-drag controls remain open. |
| 2 · Panel edits | Open | Input to the panel did not produce confirmed Drive, Tone or Mix changes in the unmapped positive control. The 20 four-way comparisons and individual switch/style Undo checks are outstanding. |
| 3 · AutoGain recall | Partial pass | Numeric disk recall, rapid save, Arrangement automation, engine-off reopen and Retry of the saved AutoGain-off state passed. The panel-originated Drive edit before save remains open. |
| 4 · Automation | Partial | Candidate playback had active Drive automation and left Nothing to Undo. b5 takeover via Live's accessible control and Re-Enable Automation worked. Both edit origins still need verification on the candidate. |
| 5 · Rack | Partial | 30/30 candidate vendor releases passed with AutoGain off. The ten confirmed vendor releases with AutoGain on and positive-control panel series remain open. |
| 6 · Editor open during save | **Pass, candidate** | Drive 3.0, Tone +4.7 and −25.199 dBFS were restored. Fresh b5/direct controls were not completed for this test. |
| 7 · Engine-off editing | Open | The engine-off disk reload in test 3 passed. The separate editor/panel edits, Undo and visual follow timing are outstanding. |
| 8 · Insertion and b5 migration | **Pass** | One Undo removed the inserted device. Both candidate and b5 measured +1.600 dB off-minus-on. |
| 9 · Collapse/Expand | Open | The Live-saved candidate Set records Compact view as stored and non-undoable. Its value is absent from the exposed Live parameter list. A panel click, Redo survival, view recall and the actual automation chooser still need verification. |
| 10 · Window and Gain Match | Partial | Open plug-in opened the editor. Position, background-to-front behavior, both open-window control paths, Undo and Gain Match timeout remain open. |
| 11 · Retry and Set switches | Partial | English two-track alert, dry passthrough on both, frozen trim restored on Right, 10 switches and 33 wet readings. Left post-Retry and b5 Retry control pending. |
| 12 · CPU and latency | **Pass for installed Live** | Three-host CPU results and dry-referenced timing at 96 and 44.1 kHz are above. Live 12.3 or older was unavailable. |
| Oxford and Spectre | Partial | Single-step insert/Undo passed separately for each. Oxford passed native Curve Undo/Redo and the ten-release Macro check. Oxford bring-to-front and the remaining Spectre checks are open. |

The release-blocking criterion is test 1: Undo of an AutoGain-on Soundtoys Drive drag must restore the pre-drag level. Unverified items are identified separately. No commit or push was made.

Decapitator transfer not accepted
