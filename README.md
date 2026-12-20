# M4L Wrappers

Control Soundtoys Decapitator, Wavesfactory Spectre and Sonnox Oxford Inflator from Ableton Live’s Device View. Each wrapper adds Pre Gain and Post Gain controls, input and output meters, and one-click gain matching by short-term LUFS, RMS or sample peak.

Each v1.4 download contains a single `.amxd`. Install the corresponding licensed VST3 plug-in and open the wrapper in Live with Max for Live. The devices support macOS (Apple Silicon and Intel), with beta support for Windows x64.

The v2 devices need Live 12.4 or later.

## Spectre Wrapper

Drag five colour-coded bands to shape saturation by frequency. Each band has its own saturation type and channel selection.

[Download on Gumroad](https://stephanterning.gumroad.com/l/m4l-spectre-wrapper) · [View on maxforlive.com](https://maxforlive.com/library/device/17391/spectre-wrapper)

![Spectre Wrapper v1.4 with five saturation curves and the controls for band 3](docs/images/spectre.png)

## Oxford Inflator Wrapper

Adjust Input, Effect, Curve and Output, and switch Clip 0 dB, Band Split and Effect In directly from the device panel.

[Download on Gumroad](https://stephanterning.gumroad.com/l/m4l-oxfird-inflator-wrapper) · [View on maxforlive.com](https://maxforlive.com/library/device/17392/oxford-inflator-wrapper)

![Oxford Inflator Wrapper v1.4 with its four faders between the input and output meters](docs/images/oxford-inflator.png)

## Decapitator Wrapper

Choose among five saturation styles, push Drive or engage Punish, then shape the sound with the filters and Tone control. Use Mix to blend the processed signal with the dry input.

[Download on Gumroad](https://stephanterning.gumroad.com/l/m4l-decapitator-wrapper) · [View on maxforlive.com](https://maxforlive.com/library/device.php?id=17424)

![Decapitator Wrapper v1.4 with style E selected, Punish engaged and automatic output trim](docs/images/decapitator.png)

## How the wrappers work

On macOS, install the VST3 in a standard folder such as `/Library/Audio/Plug-Ins/VST3`. Spectre in a folder selected only in Live can appear in Live’s browser while the wrapper passes dry audio. All three devices ask Max’s `vst~` to find the installed VST3 by name and process the audio in it. Each wrapper verifies the VST3 class ID and parameter names before it passes audio through the plug-in.

In **2.0-b7**, Live restores each mapped parameter from the Set, including active automation. You can still open the VST3 editor. A setting that the plug-in never reports through a mapped parameter may be lost on reopening. There is no separate preset bank or migration from older v2 betas. Keep a copy of the previous beta and its Sets if you need them.

If the VST3 cannot load, the wrapper lists affected tracks and passes the original stereo input at unity gain. Check the installation, then **reopen the Live Set**. Retry has been removed in b7.

Expand the device and enable **Map** on an Audio Effect Rack or use Live’s MIDI Map Mode. Select a control on the panel. In Decapitator, the five Style buttons share one parameter (A, E, N, T, P). The Steep switch appears as **High Cut Slope** in Live.

In Spectre, select a band before mapping its dials, On switch, Saturation (**Band N Color**) or Channel (**Band N Processing**). Each mapping stays with its original band when you switch pages. Choose **Global** for the Input, Output, Mix, Quality, Mode and De-emphasis controls. All three wrappers expose **Delta Listen** (Δ) as an Off/On parameter. It defaults to Off and Live recalls its saved or mapped state. The **Gain match** buttons can also be mapped.

The source build uses embedded Max `gen~` patches for the 5 ms gain ramps and the three-second stereo meters. With compensation enabled, the output divides by the actual Pre Gain factor delayed by the plug-in’s reported latency. Manual Post Gain stays independent. The input meter follows the same delay so LUFS, RMS and Peak compare the same passage. Changing latency clears the previous measurements. Max generates the audio code on the user’s machine. All three use the same device file on macOS and Windows. The published v1.4 downloads used a compiled gain and meter external.

A Max for Live license supports playback of devices with embedded Gen. Editing and saving the Gen patch in the Max editor requires a standalone Max license. [Cycling ’74 on Max for Live licensing](https://docs.cycling74.com/userguide/m4l/live_limitations/)

## Known limitations in 2.0-b7

- **Audio engine off.** Leave Live’s audio engine on for panel edits to be saved. Playback can be stopped.
- **Switching.** Switching compensation or switching between dry and processed audio may click.
- **Latency.** Compensate, Delta and the input meter align up to 4095 samples. Above that limit, their references arrive early and changing Pre Gain may cause a brief level change. Live still receives the full reported latency.
- **Gain match.** Use a momentary MIDI button. Automating these actions can repeatedly change Post Gain. With a Rack Macro, redoing the press can run the match again and clear the remaining Redo steps.
- **Rack Macros.** Edit a mapped control with its Macro or unmap it first. Moving it in the plug-in window can change the sound without creating an Undo step. Reopening the Set restores the Macro value. In Spectre, this can affect just one axis of a two-axis drag.
- **Spectre latency.** When changing Quality via the Live API, keep the device active. In testing, changing it with the device off could leave the previous latency in effect.
- **Decapitator AutoGain and Output Trim.** With AutoGain on, Soundtoys changes the trim without telling Live when Drive or Punish changes from Live. Live's Output Trim can then show an older value. Undoing a later Output Trim change restores that older value, which can be louder. Decapitator loaded directly in Live behaves the same way.

[2.0-b7 Live tests and measurements](tests/portable/b7-live-qa.md) · [Decapitator Live test results](tests/portable/decapitator-transfer-final-283ab90.md) · [Changes in 2.0-b7](docs/changelog.md)

## Build from source

Run this command from the repository root with Python 3.9 or later. It builds all three development devices in `dist/v2/`.

```sh
python3 build.py
```

The v2 development devices are named **Decapitator Wrapper V2**, **Oxford Inflator Wrapper V2** and **Spectre Wrapper V2**. Keep the original Wrapper files at their existing paths for older Sets. Insert a Wrapper V2 device to start a new v2 instance. Below Pre Gain, **Compensate output** adds the opposite of Pre Gain after the plugin. Below Post Gain, **Output compensation** shows this adjustment in dB, or zero when off. Post Gain remains independently automatable. With Pre at +6 dB and Post at +2 dB, the output stage applies −4 dB with compensation on and +2 dB with compensation off. Decapitator’s own AutoGain is a separate Soundtoys control. The wrapper restores Decapitator from its Live parameters. If AutoGain set the trim and was then turned off, the wrapper recreates that trim from the Drive and Punish it was based on. The device passes dry audio during this recovery. The [two scheduled steps](docs/pilot-decapitator.md#2a-varför-wrappern-återskapar-tidigare-inställningar) make the audible duration variable. Spectre starts with Good quality and De-Emphasis enabled. Decapitator reports the plug-in's latency to Live. In the host comparison in `docs/pilot-decapitator.md` it stayed aligned with a dry parallel track at every measured rate and export, from sample zero.

On Windows, use `py -3 build.py`. To build one device, pass `decapitator`, `spectre` or `oxford-inflator`. Use `--output DIR` to select a different output directory. Ableton Live, Max for Live and the licensed VST3 are needed to play and test the device.

## Development and verification

The Max host adapter and shared audio code live in `host/`. Each wrapper’s controls, panel and configuration live under `devices/`. The common meter UI, gain linking, gain matching and missing-plug-in warnings live in `shared/`.

When adding or updating a wrapper, preserve its Live parameter identifiers and per-instance plug-in state. Test recall with two differently configured instances. For supported upgrades, also reopen Sets saved with the previous version after replacing the device at the same path. Also check automation, missing-plug-in recovery, CPU time and sample alignment against the VST3 loaded directly in Live. Include modes that change latency.

Run the archive, adapter and controller checks from the repository root. These checks also run in GitHub Actions.

```sh
python3 tests/package.py dist/v2
node tests/max-host/adapter.cjs
node tests/decapitator.cjs
node tests/oxford.cjs
node tests/editor-state.cjs
node tests/spectre.cjs "dist/v2/Spectre Wrapper V2.amxd"
```

Run the [silent gain and alignment tests](tests/portable/gain.md) in Live. The gain test also runs with a local installation of Max. The verification notes include the gain-ramp, metering, audio, recall and CPU comparisons. [Portable audio verification](tests/portable/verification.md)

Earlier v2 builds ran Decapitator in a macOS-only Steinberg SDK host. Their measurements are in the [v2 verification](tests/portable/verification.md#v2-development-on-macos).
