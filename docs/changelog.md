# Changelog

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
- The wrapper restores Decapitator from its Live parameters. If AutoGain set the trim and was then turned off, the wrapper recreates that trim from the Drive and Punish it was based on. The device passes dry signal for the first tenth of a second of audio while it does so.
- Decapitator reports its latency to Live and stayed aligned with a dry parallel track at every measured sample rate and export.

### Known limitations

See [Known limitations in 2.0-b6](../README.md#known-limitations-in-20-b6).
