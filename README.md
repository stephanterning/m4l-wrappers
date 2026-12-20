# M4L Wrappers

Control VST3 plug-ins from Ableton Live’s Device View. Adjust the plug-in, match the output level to the input, or use **Δ** to hear what the processing changes.

The published V2 wrappers cover Wavesfactory Spectre, Sonnox Oxford Inflator and Soundtoys Decapitator. A fourth wrapper, [Black Box HG-2 Wrapper V2](docs/hg2.md), is in local development.

**Current beta · v2.0-b7** · [What changed](docs/changelog.md#20-b7) · [Installation](#installation) · [Known limitations](#known-limitations)

Requires **Ableton Live 12.4 or later with Max for Live** (Max 9.1.4 or later) and a separately installed, licensed copy of the corresponding **VST3** plug-in. The three published wrappers were tested on macOS with Live 12.4.17. Windows verification is pending for this beta.

## Spectre Wrapper

Drag any of the five colour-coded points to adjust frequency and gain together. Select a band to set its Q, saturation type and channel. Use **Global** for Input, Output, Mix, Quality, Mode and De-emphasis. New instances start with Good quality and De-emphasis enabled.

[Download b7 on Gumroad](https://stephanterning.gumroad.com/l/m4l-spectre-wrapper) · [Community listing on maxforlive.com](https://maxforlive.com/library/device/17391/spectre-wrapper)

![Spectre Wrapper v2.0-b7 with band 2 selected at 374 Hz, +6.0 dB and Q 1.89, using Solid saturation in stereo](docs/images/spectre.png)

## Oxford Inflator Wrapper

Adjust Input, Effect, Curve and Output with the four faders. Switch Clip 0 dB, Band Split and Effect In on or off directly from the panel.

[Download b7 on Gumroad](https://stephanterning.gumroad.com/l/m4l-oxfird-inflator-wrapper) · [Community listing on maxforlive.com](https://maxforlive.com/library/device/17392/oxford-inflator-wrapper)

![Oxford Inflator Wrapper v2.0-b7 with Effect at 100%, Curve at 0, Output at −3.0 dB and Band Split and Effect In enabled](docs/images/oxford-inflator.png)

## Decapitator Wrapper

Choose one of five saturation styles, turn up Drive or engage Punish. Shape the sound with Low Cut, Thump, Tone, High Cut and Steep, then blend in the dry signal with Mix. Decapitator’s own AutoGain works independently of the wrapper’s **Compensate** switch.

[Download b7 on Gumroad](https://stephanterning.gumroad.com/l/m4l-decapitator-wrapper) · [Community listing on maxforlive.com](https://maxforlive.com/library/device.php?id=17424)

![Decapitator Wrapper v2.0-b7 with style N, Punish and AutoGain on, and Post Gain at −6.1 dB matching input and output at −23.0 LUFS](docs/images/decapitator.png)

## Black Box HG-2 Wrapper V2 · local development

Build with `python3 build.py hg2` and drag `dist/v2/Black Box HG-2 Wrapper V2.amxd` into Live. This device requires **Black Box Analog Design HG-2** (VST3). The installation steps below apply to the three published wrappers.

**In/Out** switches only the parallel saturation circuit. Use Live’s device activator to bypass the entire wrapper, including its gain stages. The original editor retains the linked Power and Bypass controls. The center panel follows the original control layout and omits the VU/PPM display. The standard side panels show input and output levels with LUFS, RMS and Peak matching. [Parameter mapping and tests](docs/hg2.md)

## Installation

1. Install the licensed VST3 in the standard plug-in folder. On macOS, one such folder is `/Library/Audio/Plug-Ins/VST3`. A custom folder added only to Live can make a plug-in visible in Live’s browser while Max’s `vst~` cannot find it.
2. Download the **v2.0-b7** ZIP for your wrapper from Gumroad. Each archive contains one device, such as `Spectre Wrapper V2.amxd`.
3. Unzip it and drag the `.amxd` onto an audio track. Click **Open plug-in** to access the full VST3 editor.

**Upgrading from an earlier version?** Keep the original devices at their existing paths for older Sets. V2 can sit alongside v1. Back up your Sets and keep the previous V2 beta before replacing it. There is no migration of earlier beta preset banks or guarantee of compatibility with older beta Sets.

**Missing plug-in?** The wrapper lists the affected tracks and passes the original stereo input through at unity gain. Restore the VST3 installation, then **reopen the Live Set**.

## Comparing levels

- **Pre Gain** changes how hard you drive the plug-in. **Compensate** offsets that gain after processing. The **Compensation** readout shows the offset in dB. **Post Gain** stays independently adjustable and automatable.
- **Gain match** adjusts Post Gain once using the selected measurement. Choose short-term LUFS for perceived loudness, RMS for average signal level or Peak for the highest sample level. After a latency change, the buttons wait for three seconds of fresh audio.
- **Delta Listen (Δ)** lets you hear the difference between the plug-in’s input and output. It starts off and Live recalls its state.

For example, set Pre Gain to +6 dB and Post Gain to +2 dB. With Compensate on, the output stage applies −4 dB. With it off, the output stage applies +2 dB. The plug-in itself can still change the level, so use Gain match to compare the result at a similar loudness.

## Mapping, automation and recall

Expand the wrapper and use Live’s MIDI Map Mode or **Map** on an Audio Effect Rack. The three Gain match buttons and Delta Listen are mappable. Use a momentary MIDI button for Gain match.

- **Spectre** · Select a band before mapping its dials, On switch, Saturation (**Band N Color**) or Channel (**Band N Processing**). The mapping stays with that band when you select another one.
- **Decapitator** · The five Style buttons share one parameter (A, E, N, T, P). Steep appears as **High Cut Slope** in Live.
- **Black Box HG-2** · The panel’s In/Out switch appears as **Saturation In** in Live. **HG-2 Power** controls processing in the plug-in. The wrapper monitors both Bypass parameters without exposing them for automation.

Live saves the plug-in parameters exposed by the wrapper, whether or not you assign them to a MIDI controller or Macro. Active automation takes precedence. Settings the plug-in never reports through an exposed parameter may be lost when you reopen the Set. **Keep the audio engine on while editing the panel.** Playback can be stopped.

## Known limitations

- **Rack Macros.** Adjust a mapped control with its Macro or unmap it first. An edit in the VST3 window can change the sound without creating an Undo step. Reopening the Set restores the Macro value. In Spectre, this can affect just one axis of a two-axis drag.
- **Gain match.** Automating a match button can repeatedly change Post Gain. With a Rack Macro, redoing a press can run the match again and clear the remaining Redo steps.
- **Switching.** Toggling compensation or switching between dry and processed audio may click.
- **Latency.** Compensate, Delta Listen and the input meter align up to 4095 samples. Above that limit, their references arrive early and changing Pre Gain may cause a brief level change. Live still receives the full reported latency. [Boundary tests](tests/portable/gain.md#boundary-tests)
- **Spectre Quality.** Keep the device active when changing Quality via the Live API. In testing, changing it with the device off could leave the previous latency in effect.
- **Decapitator AutoGain.** When Drive or Punish changes from Live, Soundtoys can adjust Output Trim without reporting the new value. Undoing a subsequent trim edit can restore an older, louder setting. This also occurs with Decapitator loaded directly in Live. The wrapper can briefly pass dry audio while [reconstructing a previously automatic trim](docs/pilot-decapitator.md#2a-varför-wrappern-återskapar-tidigare-inställningar).

## Build from source

Run this command from the repository root with Python 3.9 or later. It builds the three beta devices and the HG-2 development device in `dist/v2/`. The `V2` in each filename identifies the shared wrapper framework generation and stays the same across releases.

```sh
python3 build.py
```

On Windows, use `py -3 build.py`. To build one device, pass `decapitator`, `spectre`, `oxford-inflator` or `hg2`. Use `--output DIR` to select a different output directory.

## Development and verification

All wrappers use one [Max patch](shared/wrapper.maxpat) for both side panels and their connections. [The builder](shared/wrapper.py) inserts each plug-in’s center panel and shifts the right side to fit. Keep `devices/<name>/device.maxpat` limited to the center panel, its controls and their connections. Use local presentation coordinates starting at (0, 0) and set the width on the `face` object. The builder packages the result as a standalone device.

Implement shared behavior once for every wrapper. Change view handling in [wrapper.js](shared/wrapper.js) and the compact gain readouts and Expand button in [compact.js](shared/compact.js). Metering, gain matching, editor updates and missing-plug-in warnings also live in `shared/`. The Max host adapter and audio code live in `host/`. Keep only plug-in-specific controls, mappings and behavior in `devices/`. The side-panel tests discover each device automatically and check its packaged layout, wiring and view changes.

Each device uses Max’s `vst~` to load the VST3 by name and checks the plug-in class ID and parameter names before processing. Embedded `gen~` patches handle the 5 ms gain ramps and three-second stereo meters. Compensate delays the inverse of the Pre Gain ramp to match plug-in latency. The input meter and Delta Listen use the same delay. Max for Live can run these patches. Editing and saving the Gen patches in Max requires a [full Max license](https://docs.cycling74.com/userguide/m4l/live_limitations/).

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
node tests/spectre.cjs "dist/v2/Spectre Wrapper V2.amxd"
```

When editing a panel, update the painted bounds in `tests/hit_areas.py`. Max can resize transparent controls on load. Run `python3 tests/hit_areas.py dist/v2 --max "/path/to/Max.app/Contents/MacOS/Max"` to check the loaded rectangles in a temporary patch without audio. In Live, start drags at the center and edges of each dial and on both the label and value of each numeric field.

Preserve Live parameter identifiers when updating a wrapper. Check recall with two differently configured instances, including automation, Macro mappings and edits in the VST3 window. For supported upgrades, reopen Sets saved with the previous version after replacing the device at the same path. Test missing-plug-in recovery and compare CPU time and sample alignment against the VST3 loaded directly in Live, including modes that change latency.

- [HG-2 development tests](docs/hg2.md) cover the panel controls, Power and Bypass behavior, CPU time and reported latency against the direct VST3.
- [b7 Live tests and measurements](tests/portable/b7-live-qa.md) cover recall, automation, Undo, Rack Macros and Spectre’s latency at startup for the published wrappers.
- [Silent gain and alignment tests](tests/portable/gain.md) exercise the shared audio stages in Live. The gain test can also run in standalone Max.
- [Decapitator transfer tests](tests/portable/decapitator-transfer-final-283ab90.md) and [earlier host comparisons](tests/portable/verification.md#v2-development-on-macos) document the move to the current Max host.
