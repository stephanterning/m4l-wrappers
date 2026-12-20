# Changelog

## 2.0-b7

- Spectre checks its latency again after loading and when playback starts. This fixed a timing error when opening Sets with several instances in Good mode. [Parallel comparison with direct VST3](../tests/portable/b7-live-qa.md#uppföljning-av-spectre-vid-projektöppning)
- **Compensate output** now follows the exact Pre Gain ramp through the plug-in’s reported latency. Post Gain stays independently adjustable and automatable.
- The input meter now follows the same delay. Changing latency clears previous readings and disables LUFS, RMS and Peak Gain Match until a fresh window is available. The three buttons remain MIDI mappable.
- When a plug-in is missing, the device passes unmodified dry stereo and lists the affected tracks. Restore the installation and reopen the Set. Retry has been removed.
- The wrappers restore mapped values from Live. The VST3 editor and two-way parameter updates remain available. Legacy v2 beta preset import has been removed. There is no compatibility guarantee for Sets saved with previous betas.
- Keep the audio engine running when editing the panel. The separate write for edits with the engine off has been removed. Decapitator’s existing AutoGain behavior is unchanged.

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

See [current known limitations](../README.md#known-limitations-in-20-b7).
