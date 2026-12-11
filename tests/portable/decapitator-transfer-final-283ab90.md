# Decapitator transfer · final Live QA

11 December 2026. Candidate `283ab90`, handover `688c0d7`. Ableton Live Suite 12.4.17 (19ef3b958b), Fireface UFX III, 96 kHz throughout. The candidate and direct VST3 ran in separate Live processes. The source was a 997 Hz sine at 0.05 peak amplitude (−26.0206 dBFS dry). The meter downstream of the device measured 100 ms peak windows. Levels below are peak dBFS.

**Only test 5 failed.** In the matched AutoGain-on series, the worst settled level error was 12.1002 dB on the candidate and 11.4012 dB on the direct VST3. The candidate exceeded the control by 0.6990 dB. Its OutputTrim change passed the separate comparison.

## Test 1 · Unmapped native edits and Undo/Redo — pass

The Soundtoys editor remained open. Each edit took one Undo to restore the prior level and one Redo to reproduce the edited level. The largest discrepancy was 0.00020 dB against the 0.1 dB limit.

| Gesture | Before | Edited | Undo | Redo |
|---|---:|---:|---:|---:|
| Drive 5.0 → 7.4, AutoGain off | −24.24744 | −17.17184 | −24.24745 | −17.17183 |
| Drive 7.8 → 3.0, AutoGain on | −16.18748 | −23.41439 | −16.18757 | −23.41459 |
| Output alone, AutoGain on, Drive held at 3.0 | −23.41459 | −28.91457 | −23.41456 | −28.91471 |

Live's exposed OutputTrim moved from 0 to −4.8 dB during the AutoGain-on Drive edit and from −4.8 to −10.3 dB during the Output-only edit. The Drive edit's Undo label referred to OutputTrim. Audio and Drive both returned.

A prior direct-VST3 control recorded 99 available undo entries for one Drive gesture after a separate Tone edit. The candidate restored each measured endpoint in a single step.

## Test 3 · AutoGain recall from disk — pass

Each row compares the level immediately before saving with the level after reopening the Set from disk. All 16 exposed parameter values matched on each candidate track. The largest candidate level change was 0.00008 dB against a 0.1 dB limit. This short regression repeated the manual-trim endpoint. Rapid-save timing was covered in the earlier full run.

| Case | Candidate, this run | b5, prior full run | Direct VST3, prior full run |
|---|---:|---:|---:|
| AutoGain on, Drive 7.8 → 8.8 | −15.55903 → −15.55903 | −15.437 → −15.437 | −15.437 → −15.437 |
| Frozen trim, then Drive 8.8 (old +3.50 dB case) | −13.95898 → −13.95896 | −13.838 → −13.837 | −13.838 → −13.838 |
| Frozen trim with Punish | −14.57911 → −14.57911 | −14.501 → −5.300 | −14.501 → −14.501 |
| Manual trim set last (old −6.80 dB case) | −8.75891 → −8.75899 | −8.638 → −8.438 | −8.638 → −8.637 |

## Test 5 · Mapped Drive

Macro 1 stayed at 4/127, giving a public Drive of 0.31496 throughout. With AutoGain on, I replayed the same sequence of 20 upward native Drive gestures, leaving the controls where each host put them between releases. I measured error as the largest absolute departure from that host's pre-drag level. The release time is the return of the drag command. Readings are the first meter sample at or after +2.2 seconds.

| AutoGain-on measurement | Candidate | Direct VST3, matched series |
|---|---:|---:|
| Pre-drag level (dBFS) | -27.50244 | -26.89470 |
| Lowest to highest settled level (dBFS) | -39.60260 to -27.50231 | -21.43377 to -15.49354 |
| Worst error from own baseline (dB) | 12.1002 | 11.4012 |
| Peak-to-peak range of settled levels (dB) | 12.1003 | 5.9402 |
| Largest public OutputTrim change from 0 dB | 0.50 dB | 15.90 dB |

**AutoGain on — fail.** Candidate release 12 settled 12.1002 dB below baseline and release 19 settled 2.7000 dB below. The other 18 returned within 0.001 dB. Public OutputTrim first moved to −0.5 dB on release 7. The earlier 30-release direct diagnostic used both directions and produced a 12.4902 dB peak-to-peak range across releases. The matched series above measures the owner's level-error and trim criteria under the same ordered gestures.

The direct control started with its native Drive synchronized by moving Macro 1 to 5/127 and back to 4/127. Tone was centered and exposed OutputTrim set to 0 dB. Its native Drive reached the top of its range during the upward sequence. From release 3 onward the direct trim stayed at −15.9 dB and the level near −16.0788 dBFS. The candidate returned to the mapped Drive after the gestures.

**AutoGain off — pass.** All ten releases returned within 0.001 dB of −27.50253 dBFS. Public OutputTrim stayed at its −0.5 dB starting value.

**Additional held gestures.** Four distinct audio excursions were recorded between 21:58:33 and 21:59:05 CET during the operator-assisted hold trial. All four settled between −27.5026 and −27.5023 dBFS, with Drive 0.31496 and trim −0.5 dB. The meter captured the settled intervals. Physical mouse-up timestamps and exact hold durations were unavailable for these four, so they are additional to the 20 timed releases.

| Release | Upward px | Candidate dBFS | Candidate trim dB | Candidate delay ms | Direct dBFS | Direct trim dB | Direct delay ms |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 135 | -27.50259 | 0.0 | 2236 | -21.43377 | -5.9 | 2219 |
| 2 | 224 | -27.50251 | 0.0 | 2211 | -15.49354 | -14.8 | 2237 |
| 3 | 80 | -27.50242 | 0.0 | 2218 | -16.07877 | -15.9 | 2248 |
| 4 | 330 | -27.50250 | 0.0 | 2239 | -16.07876 | -15.9 | 2238 |
| 5 | 160 | -27.50245 | 0.0 | 2206 | -16.07876 | -15.9 | 2241 |
| 6 | 52 | -27.50234 | 0.0 | 2234 | -16.07875 | -15.9 | 2248 |
| 7 | 280 | -27.50231 | -0.5 | 2200 | -16.07876 | -15.9 | 2215 |
| 8 | 110 | -27.50245 | -0.5 | 2217 | -16.07876 | -15.9 | 2215 |
| 9 | 360 | -27.50248 | -0.5 | 2233 | -16.07876 | -15.9 | 2209 |
| 10 | 70 | -27.50251 | -0.5 | 2216 | -16.07876 | -15.9 | 2200 |
| 11 | 185 | -27.50242 | -0.5 | 2208 | -16.07876 | -15.9 | 2204 |
| 12 | 305 | -39.60260 | -0.5 | 2209 | -16.07876 | -15.9 | 2203 |
| 13 | 120 | -27.50260 | -0.5 | 2207 | -16.07877 | -15.9 | 2203 |
| 14 | 246 | -27.50258 | -0.5 | 2225 | -16.07876 | -15.9 | 2215 |
| 15 | 94 | -27.50249 | -0.5 | 2226 | -16.07876 | -15.9 | 2222 |
| 16 | 260 | -27.50244 | -0.5 | 2211 | -16.07875 | -15.9 | 2220 |
| 17 | 143 | -27.50255 | -0.5 | 2200 | -16.07876 | -15.9 | 2219 |
| 18 | 315 | -27.50250 | -0.5 | 2219 | -16.07876 | -15.9 | 2226 |
| 19 | 66 | -30.20239 | -0.5 | 2239 | -16.07876 | -15.9 | 2215 |
| 20 | 196 | -27.50249 | -0.5 | 2210 | -16.07876 | -15.9 | 2224 |

| Release, AutoGain off | Upward px | Candidate dBFS | Trim dB | Delay ms |
|---:|---:|---:|---:|---:|
| 1 | 70 | -27.50259 | -0.5 | 2236 |
| 2 | 300 | -27.50253 | -0.5 | 2201 |
| 3 | 120 | -27.50248 | -0.5 | 2248 |
| 4 | 255 | -27.50264 | -0.5 | 2212 |
| 5 | 90 | -27.50256 | -0.5 | 2206 |
| 6 | 350 | -27.50249 | -0.5 | 2224 |
| 7 | 150 | -27.50234 | -0.5 | 2238 |
| 8 | 210 | -27.50263 | -0.5 | 2213 |
| 9 | 63 | -27.50265 | -0.5 | 2214 |
| 10 | 280 | -27.50264 | -0.5 | 2206 |

## Test 7 · Engine-off Output edit and disk recall — pass

With both CoreAudio devices set to No Device, a native Output edit changed the saved value from −10.3 to −6.5 dB. The Set was saved, closed and reopened while the engine was still off. Both the saved ALS parameter and the first reopened read showed −6.5 dB. After restoring the Fireface at 96 kHz, Drive was 3.0 and output was −25.11459 dBFS. The owner accepts loss of engine-off panel edits, previously reproduced on b5, Oxford and the direct VST3.

## Test 8 · Insertion and b5 migration — pass

| Migrated level | Candidate, this run | b5, prior control |
|---|---:|---:|
| AutoGain on | −15.55903 | −15.437 |
| AutoGain off | −13.95895 | −13.837 |
| Off minus on | +1.60008 dB | +1.600 dB |

The candidate opened the legacy Set with its b5 state. In a separate empty track, inserting the single-device chain produced *Undo Insert Device*. One Undo removed the device and left *Nothing to Undo* and *Redo Insert Device*. The accepted absolute level offset remains about 0.12 dB.

## Test 10 · Raise the native editor — pass

The operator confirmed that clicking Open plug-in brought the editor back at the same desktop position. Drive appeared close to zero, consistent with the measured Macro value of 4/127 and mapped Drive of 0.31496 on a 0–10 scale. The earlier Gain Match and close/reopen checks remain in the third retest.

## Prior coverage

| Test | Result carried forward | Measured evidence |
|---|---|---|
| 2 · Panel edits | Pass | 20 fast edits within 0.0004 dB. Five styles and three switches each took one Undo and one Redo. |
| 4 · Automation | Pass | Drive override at 5.6, −24.1342 dBFS. Re-enable restored playback from −23.7677 to −16.8110 dBFS. |
| 6 · Open-editor save | Pass | Candidate −24.8891 → −24.8891, b5 −23.1115 → −23.1120, direct −23.0813 → −23.0815 dBFS. |
| 9 · Panel view | Pass | Compact view survived disk reopen. Collapsing the panel preserved Redo. |
| 11 · Retry | Pass | Two dry tracks at −26.0206 dBFS recovered to −15.5590 and −13.9590. Ten three-instance Set switches passed. |
| 12 · CPU and latency | Pass on installed Live | At 96 kHz the candidate, b5 and direct reported 62, 110 and 110 samples respectively. All three measured zero offset against dry with compensation. |

Oxford and Spectre retain their earlier regression results. The final handover requested no new cross-wrapper, older Live or Windows run. See the [third retest](decapitator-transfer-retest-683a17d.md), [fourth retest](decapitator-transfer-retest-79a4493.md), [full recall comparison](decapitator-transfer-retest-17a5290.md) and [direct VST3 diagnostic](decapitator-test5-diagnostic-79a4493.md).

## Artifact identity

All six prebuilt devices matched the handover SHA-256 digests before testing.

| Device | dist/v2 | dist/v2.0-b5 |
|---|---|---|
| Decapitator | `5f3a70db7c16415f61e30ed6c7ad9ac84b37747bdddc54a0e2c6b22d7c753c3d` | `71de8629c9df9aa4e83ecd867b691bb153954cf667ff5f58791c5d3996d87a66` |
| Oxford | `8781bbfb5f9c00f2945e9e159bb4c1cfacd05e6d0be094cacd6094fad4e89e4b` | `d51aac44f907e8a6661996cec37f6fa1afdb28b9345df18c1d953abb128a5045` |
| Spectre | `7e3807e9bf4c6dd12ee8022c75f99789c640e23068708da74f27ed9982129979` | `d82142663b1b87b5085f4f584a79a2ba2155f9ee61e83ab7bfe31c449e09f0fa` |

## Decision

Test 5 failed with AutoGain on and Drive mapped: worst post-release level error 12.1002 dB versus 11.4012 dB direct. All other final-run criteria passed.

Decapitator transfer not accepted
