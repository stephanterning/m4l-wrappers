# Changelog

## 2.0

22 December 2026 · Spectre, Oxford Inflator, Black Box HG-2 and Studer A800

These four wrappers leave beta with the shared V2 controls, full-chain Delta Listen and gain matching. Keep the existing device names and paths when upgrading from b8. The [Live 12 release checks](../tests/portable/v2-rc-live12.md) covered reopening Sets with automation and Rack Macros.

For Studer, export at the project sample rate to avoid a possible timing offset at the beginning of a 48 to 96 kHz export. See [Technical notes](technical-notes.md#sample-rate-and-export).

## 2.0-b9

22 December 2026 · Decapitator only · Beta

See [processing at 48 and 96 kHz](technical-notes.md#decapitator-at-48-and-96-khz) before comparing the wrapper with the direct VST3.

- **Decapitator** dims and locks Output when it shows **A** or **—**. A confirmed Output value from Soundtoys restores the dial. AutoGain, Post Gain, active automation and Rack Macros remain available. See the [Live 12 checks](../tests/portable/decapitator-output-lock-live12.md).
- **Decapitator** now applies active OutputTrim automation when Drive or Punish changes in the same update with AutoGain on. The correction also applies when reopening a Set. See the [Live 12 comparison](../tests/portable/decapitator-b8-live12.md).

## 2.0-b8

21 December 2026 · Spectre, Oxford Inflator, Decapitator, Black Box HG-2 and Studer A800

- **Delta Listen** now subtracts the input before Pre Gain from the output after Post Gain and compensation in all five wrappers. A gain change remains audible in Delta when the plug-in passes audio through.
- **Latency compensation** now grows the three reference delays together as needed. This removes the old 4,095-sample limit.
- **Spectre** uses zero latency in its internal Bypass and restores the current Quality delay on exit. All wrappers refresh latency when re-enabled in Live. See the [Live 12 Delta tests](../tests/portable/delta-live12.md).
- All five wrappers now share the same side panels and compact gain readouts.
- Expanded the drag areas on Decapitator and the click areas on Spectre’s inspector dials and menus.

The device filenames and Live parameter identities are unchanged. Keep a backup of your previous beta and Sets. If Δ is saved on, check your monitoring level when reopening the Set.

## 2.0-b7

### Studer A800 Wrapper V2

- Released the fifth V2 beta on [Gumroad](https://stephanterning.gumroad.com/l/m4l-studer-a800-wrapper) and [maxforlive.com](https://maxforlive.com/library/device.php?id=18047) for the native [UADx Studer A800 Tape Recorder VST3](https://www.uaudio.com/products/studer-a800-tape-recorder).
- Choose tape, speed and calibration in Primary. Open Secondary for the six calibration trims, EQ, noise and Auto Cal. Collapse shows a read-only overview.
- Live saves manual trims and supports automation and Rack Macros for 11 plug-in controls. See the [panel guide](studer.md) and [final Live 12 tests](../tests/portable/studer-final-live12.md).

### Black Box HG-2 Wrapper V2

- Released [Black Box HG-2 Wrapper V2 on Gumroad](https://stephanterning.gumroad.com/l/m4l-black-box-hg-2-wrapper) as the fourth V2 beta. See the [panel and installation guide](hg2.md).
- The panel shows **BYPASSED** and turns off the tube lights when Power is off or either Bypass parameter is active.
- Drag anywhere in the Density, Input or Mix field to change its value.

### Oxford Inflator, Spectre and Decapitator

#### Gain, metering and latency

- **Compensate output** follows the same 5 ms ramp as Pre Gain, delayed to match the plug-in. You can still adjust and automate Post Gain independently.
- **Gain Match** compares the same passage before and after processing. A latency change clears old readings and pauses LUFS, RMS and Peak matching until the meter has three seconds of fresh audio. All three buttons remain MIDI mappable.
- **Compensate, Delta Listen and the input meter** now use at most 4095 samples of delay in their existing 4096-sample buffers. This prevents the +48 dB spike seen in testing at 4096 samples. At that latency the references arrive one sample early, so rapid Pre Gain changes can still cause a brief level change. Live receives the full reported latency. [Boundary tests](../tests/portable/gain.md#boundary-tests)
- **Spectre** checks its latency again after loading and when playback starts. This fixed a timing error observed when opening Sets with several instances in Good mode. [Comparison with direct VST3](../tests/portable/b7-live-qa.md#uppföljning-av-spectre-vid-projektöppning)

#### Saving and reopening Sets

- Live restores mapped parameters and active automation. The VST3 editor still works in both directions. Settings the plug-in never reports through a mapped parameter may be lost when reopening a Set.
- The wrappers no longer import preset banks from earlier v2 betas. Keep a copy of the previous beta and its Sets if you need them.
- Keep the audio engine on when editing the panel. Playback can be stopped. The extra save step for edits with the engine off has been removed.
- If a plug-in is missing, the wrapper passes the original stereo signal at unity gain and lists the affected tracks. The Retry button has been removed. Restore the plug-in and **reopen the Set**.

## 2.0-b6

All three wrappers now need Live 12.4 or later. Oxford Inflator and Spectre previously ran from Live 12.2.

### Mapping

- The **Gain match** buttons (LUFS, RMS and Peak) can be mapped to MIDI, keys and Rack Macros in all three wrappers. A press is a Live parameter change and appears in Undo together with the Post Gain change it causes.
- Oxford Inflator's **Delta Listen** (Δ) can be mapped and automated, as in Decapitator and Spectre. Live saves and recalls its state.
- Oxford Inflator draws dark corners around the parameter selected in Live, so the selection is visible on the pale panel.

### Undo and Live recall

- Changes in the Oxford Inflator and Spectre plug-in windows go straight to Live's parameters and undo normally. In 2.0-b5 Undo could stop before the starting value and Redo became unavailable.
- Opening the Oxford Inflator or Spectre plug-in window no longer overrides running automation.
- Inserting a wrapper is a single Undo step, and collapsing or expanding the panel no longer adds one.
- With Decapitator's AutoGain on, moving Drive with a Rack Macro or MIDI controller gives one Undo step per movement instead of one per step.
- Changes on the wrapper panel are saved with the Set even while Live's audio engine is off.
- If a Rack Macro controls a parameter and you change it in the plug-in window, the plug-in keeps your change, as Live does with a plug-in loaded directly. In 2.0-b5 the wrapper returned it to the Macro value.
- The plug-in window button brings an open window to the front.

### Decapitator

- Decapitator now runs in Max's `vst~` like the other two wrappers, and uses the same device file on macOS and Windows. The macOS-only Steinberg SDK host is gone.
- The wrapper restores Decapitator from its Live parameters. If AutoGain set the trim and was then turned off, the wrapper recreates that trim from the Drive and Punish it was based on. The device passes dry audio during this recovery. The duration depends on audio startup and two scheduled steps.
- Decapitator reports its latency to Live and stayed aligned with a dry parallel track at every measured sample rate and export.

### Known limitations

See the [technical notes](technical-notes.md) for current behavior and test results.
