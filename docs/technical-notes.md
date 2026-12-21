# Technical notes for M4L Wrappers V2

[Installation](../README.md#installation) · [Tips for best results](../README.md#tips-for-best-results) · [Changelog](changelog.md)

These notes cover all five published 2.0-b7 wrappers, including [Studer A800 Wrapper V2](studer.md) and [Black Box HG-2 Wrapper V2](https://stephanterning.gumroad.com/l/m4l-black-box-hg-2-wrapper). The Live comparisons were made on macOS. Windows verification is pending.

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

The wrapper reports the full plug-in latency to Live. Its internal delay for Compensate, Delta Listen and the input meter is limited to 4,095 samples. At 4,096 samples those references arrive one sample early. Above the limit, rapid Pre Gain changes can briefly affect output level. The [boundary tests](../tests/portable/gain.md#boundary-tests) use simulated delays. All four plug-ins were well below this limit in the [96 kHz comparisons](../tests/portable/hg2-live12.tsv).

### Spectre Quality

Keep the wrapper active when changing Quality via the Live API. In a 96 kHz test, changing Quality while the wrapper was disabled left the previous latency in effect when it was enabled again. Compared with direct Spectre, the wrapper was 60 samples early in Normal and 64 samples late in Best. With both devices active, the reported latencies matched across the same changes. See the [parallel test and its measurement limits](../tests/portable/hg2-live12-qa.md).

## Decapitator AutoGain

**Original VST3 in Live.** When Drive or Punish changes from Live, Decapitator can adjust Output Trim without reporting the new value to Live. Undoing a later trim edit can restore an older, louder setting. The [direct VST3 tests](soundtoys-decapitator-bug-report.md) reproduced this behavior without a wrapper.

**Wrapper recall.** If AutoGain set the trim and was then turned off, V2 can briefly pass dry audio while it reconstructs that trim using the earlier Drive and Punish settings. This recovery step is specific to the wrapper. See the [Decapitator implementation notes](pilot-decapitator.md).
