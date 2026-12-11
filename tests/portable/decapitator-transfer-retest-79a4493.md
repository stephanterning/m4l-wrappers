# Decapitator fourth retest — 79a4493

11 December 2026. Handover at `7a37595`. Live 12.4.17 Suite (19ef3b958b), Fireface UFX III, 96 kHz. All six prebuilt devices matched the handover SHA-256 values before testing. All six read-only package and automated test suites passed. The Live rack referenced the verified candidate in `dist/v2/`. Comparisons with b5 and the direct VST3 are labeled historical. The fourth retest used the candidate alone. No rebuild, commit or push.

## Test 5 — Macro-mapped Drive

A 997 Hz sine fed the rack. Macro 1 at 4/127 held Drive at 0.31496063. The independent downstream peak meter and parameter sampler ran about every 100 ms. For the standard drags the result is the first sample at or after 2.2 s from return of the native drag command. The log retained all intervening samples. The next drag began after the measurement.

**AutoGain on — Fail.** Baseline −27.5025 dBFS, OutputTrim 0.0 dB. Of 30 ordinary releases, 28 returned within 0.001 dB. On release 15 the signal was −31.3023 dBFS (3.7998 dB low). On release 20 it was −18.8192 dBFS (8.6833 dB high). Both deviations were present for multiple consecutive meter readings on either side of +2.2 s. The next gesture restored the baseline in both cases. Drive read 0.31496063 after every release. OutputTrim changed to −0.5 dB on release 6 and stayed there. Neither visible parameter distinguished the two incorrect audio results from their neighbors.

**AutoGain off — Pass.** Baseline −27.5026 dBFS. All ten releases measured between −27.50274 and −27.50250 dBFS. OutputTrim remained −0.5 dB and Drive remained at the Macro value.

| Ordinary release | AutoGain-on drag (px) | Peak (dBFS) | Live OutputTrim (dB) | AutoGain-off drag (px) | Peak (dBFS) | Live OutputTrim (dB) |
|---:|---:|---:|---:|---:|---:|---:|
| 1 | 135 | -27.5026 | 0 | 70 | -27.5026 | -0.5 |
| 2 | 224 | -27.5025 | 0 | 300 | -27.5026 | -0.5 |
| 3 | 80 | -27.5026 | 0 | 120 | -27.5026 | -0.5 |
| 4 | 330 | -27.5025 | 0 | 255 | -27.5027 | -0.5 |
| 5 | 160 | -27.5024 | 0 | 90 | -27.5027 | -0.5 |
| 6 | 52 | -27.5025 | -0.5 | 350 | -27.5026 | -0.5 |
| 7 | 280 | -27.5026 | -0.5 | 150 | -27.5026 | -0.5 |
| 8 | 110 | -27.5026 | -0.5 | 210 | -27.5026 | -0.5 |
| 9 | 360 | -27.5026 | -0.5 | 63 | -27.5026 | -0.5 |
| 10 | 70 | -27.5025 | -0.5 | 280 | -27.5025 | -0.5 |
| 11 | 185 | -27.5026 | -0.5 | — | — | — |
| 12 | 305 | -27.5023 | -0.5 | — | — | — |
| 13 | 120 | -27.5025 | -0.5 | — | — | — |
| 14 | 246 | -27.5024 | -0.5 | — | — | — |
| 15 | 94 | -31.3023 | -0.5 | — | — | — |
| 16 | 260 | -27.5026 | -0.5 | — | — | — |
| 17 | 143 | -27.5026 | -0.5 | — | — | — |
| 18 | 315 | -27.5026 | -0.5 | — | — | — |
| 19 | 66 | -27.5026 | -0.5 | — | — | — |
| 20 | 196 | -18.8192 | -0.5 | — | — | — |
| 21 | 349 | -27.5025 | -0.5 | — | — | — |
| 22 | 128 | -27.5024 | -0.5 | — | — | — |
| 23 | 235 | -27.5023 | -0.5 | — | — | — |
| 24 | 88 | -27.5025 | -0.5 | — | — | — |
| 25 | 310 | -27.5026 | -0.5 | — | — | — |
| 26 | 152 | -27.5027 | -0.5 | — | — | — |
| 27 | 290 | -27.5026 | -0.5 | — | — | — |
| 28 | 103 | -27.5025 | -0.5 | — | — | — |
| 29 | 333 | -27.5025 | -0.5 | — | — | — |
| 30 | 199 | -27.5027 | -0.5 | — | — | — |

## Launch incident

The operator’s macOS crash report identifies the temporary “Live Fourth QA” process (PID 83922) at 20:12:34 Stockholm time. Its main thread aborted in HIServices application registration during NSApplication initialization. This preceded QA Set loading and all reported gestures. The installed Live process subsequently loaded the candidate rack and recorded the measurements above.

## Coverage at this checkpoint

| Check | Result | Evidence |
|---|---|---|
| 1 · Unmapped native Drive and Output, Undo/Redo | Pending | The current candidate baseline is −16.1875 dBFS at Drive 7.8, Tone +1 and AutoGain on. The operator was asked to bring the native editor forward. |
| 5 · Mapped Drive, AutoGain on | Fail | 28/30 ordinary releases returned to the starting level. The public trim changed. Additional stationary holds are pending. |
| 5 · Mapped Drive, AutoGain off | Pass | 10/10 releases returned to baseline. |
| 7 · Engine-off Output edit and disk recall | Pending | The owner's decision accepts engine-off panel edit loss. The separate native Output gesture and disk readback are still outstanding on this build. |
| 10 · Raise at same desktop position | Pending on this build | The owner previously verified the position on 683a17d. |
| 2, 3, 4, 6, 8, 9, 11, 12 and Oxford/Spectre | Prior passes outside this retest | See the [third retest](decapitator-transfer-retest-683a17d.md) for measurements and platform coverage. |

| Comparison | Candidate 79a4493 | Released b5, prior | Direct VST3, prior |
|---|---|---|---|
| Mapped Drive, AutoGain on | 28/30 ordinary releases recovered, baseline −27.5025 dBFS | 12/12 recovered, −27.3947 to −27.3945 dBFS | No equivalent wrapper OutputTrim trial |
| Reported latency at 96 kHz | 62 samples | 110 samples | 110 samples when loaded at 96 kHz |

Failed criteria on the current candidate: post-release audio recovery and unchanged Live OutputTrim with mapped Drive and AutoGain on.

Decapitator transfer not accepted
