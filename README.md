# M4L Wrappers

Control VST3 plug-ins from Ableton Live’s Device View. Adjust the plug-in, match the output level to the input, or use **Δ** to hear what the processing changes.

**Version 2.0** is available for Wavesfactory Spectre, Sonnox Oxford Inflator, Black Box Analog Design HG-2 and UADx Studer A800 Tape Recorder. Soundtoys Decapitator remains in **beta at 2.0-b9**. Download each device on Gumroad or find its listing on maxforlive.com.

[What changed](docs/changelog.md#20) · [Installation](#installation) · [Tips for best results](#tips-for-best-results) · [Technical notes](docs/technical-notes.md)

Requires **Ableton Live 12.4 or later with Max for Live** (Max 9.1.4 or later) and a separately installed, licensed copy of the corresponding **VST3** plug-in. All five wrappers were tested on macOS with Live 12.4.17. Windows verification is pending.

## Spectre Wrapper

Drag any of the five colour-coded points to adjust frequency and gain together. Select a band to set its Q, saturation type and channel. Use **Global** for Input, Output, Mix, Quality, Mode and De-emphasis. New instances start with Good quality and De-emphasis enabled.

[Download v2.0 on Gumroad](https://stephanterning.gumroad.com/l/m4l-spectre-wrapper) · [Community listing on maxforlive.com](https://maxforlive.com/library/device/17391/spectre-wrapper) · [Buy Spectre VST3 at Wavesfactory](https://www.wavesfactory.com/audio-plugins/spectre/)

![Spectre Wrapper v2.0-b7 with band 2 selected at 374 Hz, +6.0 dB and Q 1.89, using Solid saturation in stereo](docs/images/spectre.png)

## Oxford Inflator Wrapper

Adjust Input, Effect, Curve and Output with the four faders. Switch Clip 0 dB, Band Split and Effect In on or off directly from the panel.

[Download v2.0 on Gumroad](https://stephanterning.gumroad.com/l/m4l-oxfird-inflator-wrapper) · [Community listing on maxforlive.com](https://maxforlive.com/library/device/17392/oxford-inflator-wrapper) · [Buy Oxford Inflator VST3 at Sonnox](https://sonnox.com/products/oxford-inflator)

![Oxford Inflator Wrapper v2.0-b7 with Effect at 100%, Curve at 0, Output at −3.0 dB and Band Split and Effect In enabled](docs/images/oxford-inflator.png)

## Decapitator Wrapper

Choose one of five saturation styles, turn up Drive or engage Punish. Shape the sound with Low Cut, Thump, Tone, High Cut and Steep, then blend in the dry signal with Mix. Decapitator’s own AutoGain works independently of the wrapper’s **Compensate** switch.

[Download v2.0-b9 beta on Gumroad](https://stephanterning.gumroad.com/l/m4l-decapitator-wrapper) · [Community listing on maxforlive.com](https://maxforlive.com/library/device.php?id=17424) · [Buy Decapitator VST3 at Soundtoys](https://www.soundtoys.com/product/decapitator/)

![Decapitator Wrapper v2.0-b7 with style N, Punish and AutoGain on, and Post Gain at −6.1 dB matching input and output at −23.0 LUFS](docs/images/decapitator.png)

## Black Box HG-2 Wrapper V2

Drive the Pentode and Triode stages, add Air and blend in the processed signal with Mix. Use **In/Out** to switch the parallel saturation circuit on or off. The tubes go dark and the panel shows **BYPASSED** when Power is off or Bypass is active in HG-2.

[Download v2.0 on Gumroad](https://stephanterning.gumroad.com/l/m4l-black-box-hg-2-wrapper) · [Community listing on maxforlive.com](https://maxforlive.com/library/device.php?id=18026) · [Buy HG-2 VST3 at Plugin Alliance](https://www.plugin-alliance.com/products/hg-2) · [Parameter mapping and tests](docs/hg2.md)

![Black Box HG-2 Wrapper V2 v2.0-b7 with Pentode at 74%, Triode at 69%, Mix at 85% and matched input and output at −14.7 LUFS](docs/images/hg2.png)

## Studer A800 Wrapper V2

Choose a tape formula, set the speed and calibration, then drive the input. The reel follows Live’s transport. Open **Secondary** for bias, EQ, noise and Auto Cal, or use **Collapse** for a compact overview. This wrapper requires the native **UADx** plug-in. The UAD-2 DSP edition is incompatible.

[Download v2.0 on Gumroad](https://stephanterning.gumroad.com/l/m4l-studer-a800-wrapper) · [Community listing on maxforlive.com](https://maxforlive.com/library/device.php?id=18047) · [Buy Studer A800 VST3 at Universal Audio](https://www.uaudio.com/products/studer-a800-tape-recorder) · [Panel guide and tests](docs/studer.md)

![Studer A800 Wrapper V2 v2.0-b7 in Repro mode with the red GP9 reel, 15 IPS and matched input and output at −20.7 LUFS](docs/images/studer.png)

## Installation

1. Install the licensed VST3 in the standard plug-in folder. On macOS, one such folder is `/Library/Audio/Plug-Ins/VST3`. A custom folder added only to Live can make a plug-in visible in Live’s browser while Max’s `vst~` cannot find it.
2. Download the latest ZIP for your wrapper from Gumroad. Each archive contains one device, such as `Spectre Wrapper V2.amxd`.
3. Unzip it and drag the `.amxd` onto an audio track. Click **Open plug-in** to access the full VST3 editor.

**Upgrading from b8?** Close your Set and replace the device at the same path. The filenames and Live parameter IDs are unchanged.

**Upgrading from b7?** Keep the same device filename. If a Set opens with Δ on, check the listening level. Earlier betas applied output gain to the difference between the plug-in input and output.

Back up your Sets and keep the previous device before replacing it. V2 can sit alongside v1. Keep v1 devices at their existing paths for older Sets. There is no migration of earlier beta preset banks or guarantee of compatibility with older beta Sets.

**Missing plug-in?** The wrapper lists the affected tracks and passes the original stereo input through at unity gain. Restore the VST3 installation, then **reopen the Live Set**.

## Comparing levels

- **Pre Gain** changes how hard you drive the plug-in. **Compensate** offsets that gain after processing. The **Compensation** readout shows the offset in dB. **Post Gain** stays independently adjustable and automatable.
- **Gain match** adjusts Post Gain once using the selected measurement. Choose short-term LUFS for perceived loudness, RMS for average signal level or Peak for the highest sample level. After a latency change, the buttons wait for three seconds of fresh audio.
- **Delta Listen (Δ)** lets you hear the output after Post Gain and compensation minus the time-aligned input before Pre Gain. This includes any level changes you make with the wrapper, even when the plug-in passes audio through. Gain match pauses while Δ is on. Live recalls the switch when you reopen a Set.

For example, set Pre Gain to +6 dB and Post Gain to +2 dB. With Compensate on, the output stage applies −4 dB. With it off, the output stage applies +2 dB. The plug-in itself can still change the level, so use Gain match to compare the result at a similar loudness.

## Mapping, automation and recall

Expand the wrapper and use Live’s MIDI Map Mode or **Map** on an Audio Effect Rack. The three Gain match buttons and Delta Listen are mappable.

- **Spectre** · Select a band before mapping its dials, On switch, Saturation (**Band N Color**) or Channel (**Band N Processing**). The mapping stays with that band when you select another one.
- **Decapitator** · The five Style buttons share one parameter (A, E, N, T, P). Steep appears as **High Cut Slope** in Live.
- **Black Box HG-2** · The panel’s In/Out switch appears as **Saturation In** in Live. **HG-2 Power** controls processing in the plug-in. The wrapper monitors both Bypass parameters without exposing them for automation.
- **Studer A800** · Automate 11 plug-in controls or map them to Rack Macros. The six calibration trims are editable in Secondary and UADx. Live saves manual trim edits together, without individual automation lanes or Macro mappings.

Live saves the plug-in parameters exposed by the wrapper, whether or not you assign them to a MIDI controller or Macro. Active automation takes precedence.

## Tips for best results

- **Exporting with Studer.** Use the same sample rate for production and export. See [sample rate and export](docs/technical-notes.md#sample-rate-and-export).
- **Saving your Set.** Keep Live’s audio engine on while editing the panel. Playback can be stopped. Settings outside the wrapper’s exposed parameters may not return when you reopen the Set.
- **Gain match.** Use a momentary MIDI button for a one-time match. For repeatable level changes, automate **Post Gain** directly.
- **Switching.** Toggling Compensate or switching between dry and processed audio can cause a click. Switch during a quiet passage when possible.
- **Decapitator AutoGain.** **A** means AutoGain set Output. **—** means its last setting is still unconfirmed after AutoGain was switched off. Use **Open plug-in** to set Output in Soundtoys or **Post Gain** to adjust the final level. In [2.0-b9](docs/technical-notes.md#decapitator-autogain) the dial is read-only in both states.

See the [technical notes](docs/technical-notes.md) for details on recall, Rack Macros, gain matching, latency and comparisons with the original VST3 plug-ins.

## Build from source

Run this command from the repository root with Python 3.9 or later. It builds all five V2 wrappers in `dist/v2/`. The `V2` in each filename identifies the shared wrapper framework generation and stays the same across releases.

```sh
python3 build.py
```

On Windows, use `py -3 build.py`. To build one device, pass `decapitator`, `spectre`, `oxford-inflator`, `hg2` or `studer`. Use `--output DIR` to select a different output directory.

## Development and verification

All wrappers use one [Max patch](shared/wrapper.maxpat) for both side panels and their connections. [The builder](shared/wrapper.py) inserts each plug-in’s center panel and shifts the right side to fit. Keep `devices/<name>/device.maxpat` limited to the center panel, its controls and their connections. Use local presentation coordinates starting at (0, 0) and set the width on the `face` object. The builder packages the result as a standalone device. Set the default version in `WRAPPER_VERSION` in `build.py`. Use `VERSION_OVERRIDES` for individual devices on a different release schedule.

[Studer A800](docs/studer.md) uses the optional secondary panel. Set `primaryWidth` in the device configuration to the width of the primary controls and use the combined width for `face`. The shared wrapper moves the output panel and restores the last view. Each Studer track loads one audio instance. For Auto Cal changes from Live, all tracks share a temporary, audio-disabled VST3 reader. It unloads after ten seconds of inactivity.

Studer has 11 plug-in controls with Live automation and Rack Macro mapping. The six calibration trims remain editable in Secondary and in UADx. Live saves manual trim edits together, and UADx recalculates the automatic values. See the [Live 12 calibration and Undo checks](tests/portable/studer-trim-release-live12.md).

Implement shared behavior once for every wrapper. Change view handling in [wrapper.js](shared/wrapper.js) and the compact gain readouts and Expand button in [compact.js](shared/compact.js). Metering, gain matching, editor updates and missing-plug-in warnings also live in `shared/`. The Max host adapter and audio code live in `host/`. Keep only plug-in-specific controls, mappings and behavior in `devices/`. The side-panel tests discover each device automatically and check its packaged layout, wiring and view changes.

Each device uses Max’s `vst~` to load the VST3 by name and checks the plug-in class ID and parameter names before processing. Embedded `gen~` patches handle the 5 ms gain ramps and three-second stereo meters. Compensate delays the inverse of the Pre Gain ramp to match plug-in latency. The input meter and Delta Listen share the same delayed stereo input. See the [Live 12 Delta tests](tests/portable/delta-live12.md). Max for Live can run these patches. Editing and saving the Gen patches in Max requires a [full Max license](https://docs.cycling74.com/userguide/m4l/live_limitations/).

Run the archive, adapter and controller checks with Python and Node.js after building. These checks also run in GitHub Actions.

```sh
python3 tests/package.py dist/v2
python3 tests/hit_areas.py dist/v2
node tests/side-panels.cjs
node tests/max-host/adapter.cjs
node tests/decapitator.cjs
node tests/oxford.cjs
node tests/editor-state.cjs
node tests/hg2.cjs
node tests/studer.cjs
node tests/spectre.cjs "dist/v2/Spectre Wrapper V2.amxd"
```

When editing a panel, update the painted bounds in `tests/hit_areas.py`. Max can resize transparent controls on load. Run `python3 tests/hit_areas.py dist/v2 --max "/path/to/Max.app/Contents/MacOS/Max"` to check the loaded rectangles in a temporary patch without audio. In Live, start drags at the center and edges of each dial and on both the label and value of each numeric field.

Preserve Live parameter identifiers when updating a wrapper. Check recall with two differently configured instances, including automation, Macro mappings and edits in the VST3 window. For supported upgrades, reopen Sets saved with the previous version after replacing the device at the same path. Test missing-plug-in recovery and compare CPU time and sample alignment against the VST3 loaded directly in Live, including modes that change latency.

- [2.0 and 2.0-b9 release checks](tests/portable/v2-rc-live12.md) cover b8 upgrades, automation, recall, Delta and offline export. See also the [Studer export follow-up](tests/portable/v2-rate-export-live12.md).
- [Direct VST3 comparisons in Live 12](tests/portable/v2-parity-live12.md) cover all five wrappers at 44.1, 48 and 96 kHz. See the [Decapitator notes](docs/technical-notes.md#decapitator-at-48-and-96-khz) before using it at 48 or 96 kHz.
- [b8 Delta Listen and latency tests](tests/portable/delta-live12.md) cover all five wrappers at 48 and 96 kHz, with separate measurements of the shared audio stages.
- [Studer A800 panel guide](docs/studer.md) and [final Live 12 QA report](tests/portable/studer-final-live12.md) cover the three views, Auto Cal, manual trims and recall across eight tracks.
- [HG-2 panel and test notes](docs/hg2.md) and the [Live 12 QA report](tests/portable/hg2-live12-qa.md) cover recall, editor sync, CPU time, latency and audio comparisons.
- [b7 Live tests and measurements](tests/portable/b7-live-qa.md) cover recall, automation, Undo, Rack Macros and Spectre’s latency at startup for Oxford Inflator, Spectre and Decapitator.
- [Silent gain and alignment tests](tests/portable/gain.md) exercise the shared audio stages in Live. The gain test can also run in standalone Max.
- [Decapitator transfer tests](tests/portable/decapitator-transfer-final-283ab90.md) and [earlier host comparisons](tests/portable/verification.md#v2-development-on-macos) document the move to the current Max host.
