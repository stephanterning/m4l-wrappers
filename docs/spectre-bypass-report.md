# Spectre VST3 passes audio immediately in Bypass while Live reports 60 or 64 samples

Reproduction for Wavesfactory · 22 December 2026

Spectre 1.5.6 VST3, macOS 27.3, Ableton Live 12.4.17 Suite, 48 and 96 kHz, CoreAudio buffer 2,048 samples.

1. On a track with Spectre loaded directly as a VST3, send a repeating stereo test signal with a distinct impulse in each channel. Compare the input and output on the same track, before the mixer. Keep the Live device enabled.
2. With Band 3 Gain at +6 dB, Mix at 50% and De-Emphasis enabled, select Normal, Good, Best and then Normal again. In each mode switch Spectre’s **internal Bypass** on and off. Allow the audio to settle after each change.
3. Compare the device latency in Live with the actual audio delay. The test read `latency_in_samples` and used circular correlation on 8,192 samples per channel. Confirm the bypass waveform against the unshifted input as well.

| Quality | Active reported / measured | Bypassed reported / measured | Active again |
|---|---:|---:|---:|
| Normal | 0 / 0 | 0 / 0 | 0 / 0 |
| Good | 60 / 60 | 60 / 0 | 60 / 60 |
| Best | 64 / 64 | 64 / 0 | 64 / 64 |

The bypassed signal matched the unshifted input below −150 dBFS at both rates. Returning to active processing restored the measured delay. A parallel path compensated using the displayed latency can therefore be misaligned in Bypass.

Please check whether Bypass should retain the processing delay or notify the host when it changes. The [VST3 latency interface](https://steinbergmedia.github.io/vst3_doc/vstinterfaces/classSteinberg_1_1Vst_1_1IAudioProcessor.html) describes reporting a delay change. This test observes the value in Live and cannot establish whether the plug-in sent a notification.

The [measurements on separate tracks](../tests/portable/v2-parity-spectre.tsv) include a second path through Max for Live. Both paths passed the same audio. The Max for Live device already reports zero in this mode based on the measured delay. The direct track has no wrapper.
