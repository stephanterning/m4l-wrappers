# Intermittent delay compensation at the start of a 96 kHz export from a 48 kHz Live Set

Reproduction notes for Ableton and Cycling ’74 · 22 December 2026 · macOS 27.3 · Live 12.4.17 Suite · Max 9.1.5 · 2,048-sample CoreAudio buffer · UADx Studer A800 Tape Recorder VST3 1.5.21 [1913]

When a Max for Live effect changes latency from 86 to 118 samples at the beginning of offline export, one path can arrive 32 samples late for the first part of the rendered file. It then aligns without any change to the Set. We reproduced this in a Set with no V2 wrappers. A simple Max delay and six minimal Max hosts were affected in the same export. The exact point at which the compensation update is delayed is unknown.

## Reproduction without wrapper code

1. Open a 48 kHz Set at 120 BPM with delay compensation enabled. Create ten stereo audio tracks. Put an identical test source before a parallel Audio Effect Rack on each track. Pan one chain hard left and the other hard right. Send the same mono signal to both inputs. Use a pulse train plus a quiet high-frequency tone. The [test generator](../tests/max-host/rate-export.py) produces the source and the three delay controls below. Run `python3 tests/max-host/rate-export.py build/rate-controls` from the repository root. The generated devices are standalone Max patches.
2. On tracks 1, 2, 4, 8, 9 and 10, put the direct UADx Studer A800 Tape Recorder on the left and the same VST3 in a minimal Max Audio Effect on the right. Match the settings and turn off Noise. On track 3 compare two direct instances. The Max signal path is simply `plugin~` → `vst~ 2 2` → `plugout~` in stereo.
3. In the minimal host, load the VST3 via `plug_vst3` on `live.thisdevice`. Query `get -10` after loading and immediately on each sample-rate report from outlet 2 of `dspstate~` connected to `plugin~`. For each changed nonnegative result, call `this.patcher.setattr("latency", samples)` from V8. The test host rechecked after 2 seconds at load and 50 ms after a rate event. We observed 86 at 48 kHz and 118 at 96 kHz.
4. On tracks 5, 6 and 7 leave the left chain empty. Use Rate Dynamic, Rate Fixed and Rate Stale respectively on the right. Dynamic follows the actual sample rate in `gen~` and publishes 86 or 118 via `dspstate~`. Fixed always delays and reports 118. Stale changes its delay but always reports 86 as a positive control. Wait for initialization and confirm alignment on every track at 48 kHz first.
5. Export All Individual Tracks starting at 1.1.1, length 2.0.1 (4.125 seconds), stereo WAV, 24-bit triangular dither, normalization and return/main effects off. Repeat at 96 kHz several times with the same project open at 48 kHz. Inspect the first 4,096 samples separately from the end. A whole-file correlation peak can miss the discrepancy.

## Expected and observed

Only the deliberately stale control should lag at 96 kHz. In the [recorded measurements](../tests/portable/v2-rate-export-live12.tsv), see run NoV03, the third of four exports to 96 kHz with this setup.

| Path on the right | Offset at start | Offset at end | First window difference, dBFS | First window with right read 32 samples later, dBFS |
|---|---:|---:|---:|---:|
| Minimal Max host, Bare0 | +32 | 0 | −45.21 | −140.55 |
| Independent Max delay, Dynamic4 | +32 | 0 | −44.72 | −140.53 |
| Fixed delay, Fixed5 | 0 | 0 | −141.55 | −44.70 |
| Deliberately stale delay, Stale6 | +32 | +32 | −44.72 | −140.53 |
| Second direct VST3, Twin2 | 0 | 0 | −141.43 | −45.20 |

All six minimal hosts realigned at zero-based sample 44,938, exactly 22 × 2,048 − 118. The other three 96 kHz exports behaved as expected. In separate Sets containing only synthetic delays, we did not reproduce the transient in nine exports to 96 kHz.

Two further diagnostic runs included instrumented Max hosts. A signal marker enabled after reading back 118 from the patcher's latency attribute was present from the first saved sample even in the affected files. The marker verifies the patcher's value and cannot establish when Live applied it. The discrepancy was also observed in a single-track Main export with a production wrapper. Across affected Studer renders the transition fell at 7, 9, 13, 22 or 33 times 2,048 samples minus 118. The Max signal vector was 64 in earlier real-time tests and was not measured independently during export.

Could you check when Live rebuilds delay compensation for a Max device whose latency changes during offline sample-rate initialization, and whether a host notification is available before the first rendered block? We can provide the [test matrix and comparisons](../tests/portable/v2-rate-export-live12.md).
