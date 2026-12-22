# Decapitator VST3 in Max for Live matches a 44.1 kHz reference at 48 and 96 kHz

Reproduction for Cycling ’74 and Soundtoys · 22 December 2026

On macOS 27.3 with Live 12.4.17 Suite, Max 9.1.5 and Soundtoys Decapitator VST3 5.5.5.19885, a new stereo `vst~` instance sounds different from the same VST3 loaded directly by Live. At 96 kHz even the reported delay differs. This can be reproduced without any wrapper code, presets or parameter writes. The component responsible has not been identified.

## Minimal reproduction

1. Select 96 kHz in Live before creating the instances. We used a 2,048-sample CoreAudio buffer and a 64-sample Max signal vector.
2. In a blank Max Audio Effect, connect `plugin~` to `vst~ 2 2` and then to `plugout~` in stereo. Have `live.thisdevice` send `plug_vst3 Decapitator` to the left inlet of `vst~`. Keep factory settings with Drive 0 and Mix 100%.
3. Once audio is running, check `currentplug` and send [`get -10`](https://docs.cycling74.com/reference/vst~/) to the same inlet. Read the returned delay in samples. Put a fresh direct Decapitator VST3 on a separate track and check its reported delay in Live.
4. Feed both instances the same periodic signal. Capture after each processor, ahead of the track mixer. Mute downstream. Align each capture by its own reported delay. Compare the processed audio. Repeat in new Sets at 48 and 44.1 kHz. At 48 kHz the audio comparison is essential because both delays are 62 samples.
5. At 48 and 96 kHz repeat with `plug` and the absolute path to the same installed Decapitator VST3 bundle. In the test installation both methods returned 62 samples and the same response.

## Expected and observed

The processed signal should track the session rate as it does in direct Live hosting and in an independent Steinberg SDK host. We used [8,192 fixed stereo samples](../tests/portable/decapitator-b8-live12.md#oberoende-kontroll-av-ljudet) per period. The last two columns show the RMS level of the difference from a separately rendered reference, in dBFS. A more negative number indicates closer agreement.

| Live rate | Direct delay | Max delay | Bare Max vs SDK at Live rate | Bare Max vs SDK at 44.1 kHz |
|---|---:|---:|---:|---:|
| 48 kHz | 62 | 62 | −54.16 | below −150 |
| 96 kHz | 110 | 62 | −36.27 | below −150 |

Both direct captures matched the SDK at the session rate below −150 dBFS. At 44.1 kHz the original direct and wrapped outputs differed by −154.78 dBFS. At 96 kHz the active signal showed a one-sample cross-correlation offset after delay compensation. The dry Mix 0% control cancelled exactly. Neither a fixed delay nor altering the reported 62 samples would restore the processed response.

## Independent checks

- [Isolated captures](../tests/portable/v2-parity-isolated.tsv) include bare Max by name and path, direct Live and the production signal path. [All five VST3 comparisons](../tests/portable/v2-parity-live12.md) show that the other four products tracked their direct counterparts in the tested processing modes.
- Two diagnostic VST3s loaded by path in Max, one float32-only and one accepting float64 as well, both received the session rate in their final setup and process context. The float32 trace showed an initial 44,100 Hz / 1,024-sample maximum, followed by the session rate / 64-sample maximum, both before activation. These observations apply to the diagnostic plug-ins. They do not reveal the calls received by Decapitator.
- An independent SDK host ran Decapitator in stereo, real time, float32 with a 64-sample vector. We tested the session rate directly and with a preliminary 44,100 Hz / 1,024-sample [`setupProcessing`](https://steinbergmedia.github.io/vst3_doc/vstinterfaces/classSteinberg_1_1Vst_1_1IAudioProcessor.html). Additional runs restored component state, renegotiated the stereo buses or activated and deactivated the plug-in between setups. All six variants gave identical final audio at each rate and 110 samples at 96 kHz.

Could you compare the setup, state restoration and latency queries seen by Decapitator in the two hosts and verify which rate its filters and oversampling use when processing begins?
