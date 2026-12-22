# Technical notes for M4L Wrappers V2

[Installation](../README.md#installation) · [Tips for best results](../README.md#tips-for-best-results) · [Changelog](changelog.md)

These notes cover Spectre and Oxford Inflator 2.0, Decapitator 2.0-b9 (beta), and the 2.0 releases of [Studer A800 Wrapper V2](studer.md) and [Black Box HG-2 Wrapper V2](https://stephanterning.gumroad.com/l/m4l-black-box-hg-2-wrapper). The Live comparisons were made on macOS. Windows verification is pending.

## Saving and reopening Sets

V2 restores the plug-in parameters exposed to Live. Active automation takes precedence. If the plug-in changes a setting without reporting it through an exposed parameter, the wrapper may have no value to restore. For example, HG-2 exposes the sound controls through the wrapper, while the A–D bank selection and meter mode remain in the original editor.

Studer A800 saves manual adjustments to its six calibration trims together. UADx calculates the automatic values. With Auto Cal off, the wrapper recalls the calibration in use when you switched it off, even if you have since changed tape. Eleven other plug-in controls support automation and Rack Macros. See [Studer recall and calibration](studer.md#controls-and-recall).

Keep Live’s audio engine on while editing the panel. With the engine off, an edit can reach the plug-in without updating the value Live saves. Stopping playback is fine. See the [V2 recall changes](changelog.md#20-b7).

## Rack Macros

Use the Rack Macro to adjust a mapped parameter. An edit in the original editor can change the sound while Live retains the Macro value. Reopening the Set restores that value. This behavior was also [observed with Decapitator loaded directly in Live](pilot-decapitator.md#L161-L165). V2 leaves the editor change in place until Live sends a new value.

A bank switch can change several controls at once. In the [HG-2 test](../tests/portable/hg2-live12-qa.md), bank B showed Pentode at 50% while Live retained the Macro setting of 72.44%. The test did not determine which value the processor used or repeat that bank switch with HG-2 loaded directly.

## Gain match and switching

Each Gain match action measures the current audio and writes a new Post Gain value. Automation can trigger repeated matches. With a Rack Macro, Redo can run the match again and clear the remaining Redo steps. For a repeatable gain curve, automate Post Gain. See the [Live tests](../tests/portable/b7-live-qa.md).

Switching Compensate or changing between dry and processed audio can produce a click. The 5 ms ramps apply to gain changes. They do not guarantee a seamless switch between signal paths.

## Latency and alignment

### Sample rate and export

For consistent results, use the same sample rate for production, mixing and export. If you need a different delivery rate, convert the finished file separately.

**Studer A800 2.0.** When exporting a 48 kHz Set at 96 kHz, the Studer path can start 32 samples (0.33 ms) late relative to the direct VST3. This can affect phase when mixing parallel paths. In one of eight Main exports, the offset lasted about 0.70 seconds. All four Main exports at 48 kHz aligned. We also reproduced the effect with a minimal Max host in a Set without V2 devices. The cause is still open. See the [Live 12 measurements](../tests/portable/v2-rate-export-live12.md).

### Delta Listen

Delta Listen subtracts the delayed input before Pre Gain from the normal output after Post Gain and compensation. With a transparent processor, Pre +6 dB, Post −4 dB and Compensate off, the output is 2 dB louder. Delta includes that change. With compensation on and Post at 0 dB, a transparent processor cancels. A plug-in can change phase even when the input and output levels match. The [Studer comparison](../tests/portable/studer-delta.md) shows how a kick can be almost as loud in Delta as in normal playback.

The host sends the same delay in samples to Live, Delta, the input meter and the Pre Gain multiplier used for compensation. The three [MSP delay lines](https://docs.cycling74.com/reference/delay~/) grow together when needed. The meters discard old readings on a latency change and wait for valid input history before starting a fresh window. Gain Match is unavailable during audition. The output meter follows what you hear.

Live device activation triggers a fresh latency query via [live.thisdevice](https://docs.cycling74.com/reference/live.thisdevice/). Spectre passes audio through immediately in its own Bypass. Direct VST3 still reports 60 samples in Good and 64 in Best. V2 uses the measured zero delay while bypassed and queries the current delay again when Bypass is released. See the [separate-track measurements](spectre-bypass-report.md).

### Earlier behavior in 2.0-b7

The b7 downloads compare the plug-in input and output, then apply output gain to the difference. Their internal references are limited to 4,095 samples. See the [original boundary tests](../tests/portable/gain.md#boundary-tests). Keep Spectre active when changing Quality via the Live API in b7. The [parallel test](../tests/portable/hg2-live12-qa.md) found an outdated delay after changing Quality while the device was off.

## Decapitator at 48 and 96 kHz

With Soundtoys 5.5.5.19885 on this Mac, Decapitator hosted by Max’s `vst~` produced a response matching a separate 44.1 kHz reference at both 48 and 96 kHz. The VST3 loaded directly in Live matched the session rate. A minimal Max device reproduced the difference at both rates with either loading method. The dry path aligned at all three rates. Use the direct VST3 at 48 or 96 kHz if matching its processing is important. See the [rate report](decapitator-max-rate-report.md) and [all five comparisons](../tests/portable/v2-parity-live12.md).

## Decapitator AutoGain

**Original VST3 in Live.** When Drive or Punish changes from Live, Decapitator can adjust Output Trim without reporting the new value to Live. Undoing a later trim edit can restore an older, louder setting. The [direct VST3 tests](soundtoys-decapitator-bug-report.md) reproduced this behavior without a wrapper.

**Wrapper recall.** If AutoGain set the trim and was then turned off, V2 can briefly pass dry audio while it reconstructs that trim using the earlier Drive and Punish settings. This recovery step is specific to the wrapper. See the [Decapitator implementation notes](pilot-decapitator.md).

**Editing Output in b8.** When the panel shows A or a dash, Live’s OutputTrim value can differ from the audible trim even after reopening a Set. A small adjustment can cause a large level change. Use Post Gain to adjust the final level, or set Output in the Soundtoys editor.

**Editing Output in 2.0-b9.** A dimmed **A** means AutoGain calculated the trim. Turning AutoGain off leaves a **—** until a value is confirmed. Both states block dragging and double-click reset. Set Output in the Soundtoys editor to obtain a numeric value. The dial then accepts manual input again, even with AutoGain on. A new automatic adjustment can lock it again. The wrapper's Post Gain and the AutoGain switch are always available during normal operation.

**Control from Live.** Active automation and existing Rack Macros can set OutputTrim while the dial is locked. To create a mapping from the dial, first obtain a numeric readout. Live can retain a previous accessibility control until you switch tracks. An edit through it can change Live’s number and add an Undo step. The wrapper keeps the audible trim unchanged. Direct MIDI and Live API changes without active automation or external ownership are subject to the same guard. See the [Live 12 test report](../tests/portable/decapitator-output-lock-live12.md).

**Simultaneous automation.** With AutoGain on, [b8 can ignore an OutputTrim envelope](../tests/portable/decapitator-b8-live12.md#två-samtidiga-automationskurvor) when Drive changes at the same time. Version 2.0-b9 passes active OutputTrim automation through. Direct VST3 also gave two different output levels with the same final values. Moving both curves together by 20 ms or changing the Live buffer changed the result by 3.70 dB in the [48 kHz test](soundtoys-decapitator-bug-report.md#8-simultaneous-drive-and-output-trim-automation). For predictable manual trim automation, turn AutoGain off before automating both controls.
