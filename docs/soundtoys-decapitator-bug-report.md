# Decapitator VST3: AutoGain changes Output Trim without telling the host

**Product:** Soundtoys Decapitator 5.5.5, VST3
**Reporter:** Stephan Terning
**Date:** 11 December 2026

## Summary

When AutoGain is on, Decapitator recomputes Output Trim internally whenever Drive or Punish changes. The VST3 host is told about the new trim only in one case: a Drive drag in Decapitator's own editor. In every other case the host keeps showing, saving and replaying an Output Trim value that no longer matches what the plug-in applies. In Ableton Live this produces level jumps of up to 12.4 dB after Undo, after writing Output Trim, and after an editor drag on a Drive parameter mapped to a Rack Macro.

Two further issues, which may be related:
- A single editor drag creates about 99 Undo steps in Live.
- The reported latency does not follow a sample-rate change.

## Environment

- Soundtoys Decapitator 5.5.5, VST3.
- macOS (Darwin 27.2.0), RME Fireface UFX III.
- Ableton Live 12.4.16 Suite and 12.4.17 Suite, running at 96 kHz unless stated.
- Decapitator hosted directly in Live as a VST3. Some observations were also made with Decapitator hosted in Cycling '74 Max 9.1.5 (`vst~`) inside Max for Live. These are marked "Max host".
- Test signal: a steady 997 Hz sine at −26.02 dBFS, 100% Mix, with an independent peak meter after the plug-in.

## 1. The AutoGain trim is not reported when Drive or Punish change from the host

### Steps

1. Insert Decapitator on an audio track in Live and feed it the sine.
2. Turn AutoGain on. Note that Live shows Output Trim 0.0 dB.
3. Change Drive from Live, for example to 7.8, using Live's device parameter or automation.
4. Read Output Trim in Live, then listen.
5. In Live, set Output Trim to the value Live shows, 0.0 dB.

### Expected

After step 3, the host is notified of the new Output Trim, for example with `IComponentHandler::performEdit` and `getParamNormalized` returning the trim actually applied. Step 5 changes nothing.

### Actual

- After step 3, Live still shows Output Trim 0.0 dB. The audio shows that Decapitator applies an automatic trim of about −12.4 dB.
- Step 5 raises the output by **12.40 dB**. In our measurement the level went from −15.54 to −3.14 dBFS. The host's write replaces the automatic trim.
- Changing Drive from Live, 7.8 → 3.0 → 7.8, restores the level exactly (−15.54 → −22.68 → −15.54 dBFS). The trim is recomputed correctly. It is only not reported.
- After saving and reopening the Live Set, Live shows a different Output Trim than before saving, with the same audio level. In three cases the normalized value changed from 1.0 (0.0 dB) to 0.4167 (−14.0 dB), 0.4833 (−12.4 dB) and 0.4750 (−12.6 dB). The saved plug-in state appears to contain the real trim, while the parameter value the host had seen was stale.

In the Max host, the same happened when Punish changed and when AutoGain was switched on or off in the editor. Reading Output Trim back with a parameter query after such a change also returned the old value.

### Impact

Any host feature that stores or replays Output Trim restores a value that AutoGain has already replaced. This affects Undo, Redo, automation recording and Macro or modulation snapshots. The audible error equals the difference between the stale value and the automatic trim, which was up to 12.4 dB in our tests.

## 2. Inconsistent reporting of the AutoGain trim

With AutoGain on, we observed in the Max host:

| Change | Output Trim reported to the host? |
|---|---|
| Drive dragged in Decapitator's editor | Yes. A new Output Trim is reported before each new Drive value, for example −3.7 dB at Drive 2.3 and −7.5 dB at Drive 4.7. |
| Drive changed by the host | No |
| Punish or AutoGain toggled in the editor | No |
| Drive set by the host while an editor Drive gesture is still in progress | Sometimes. One case reported a second trim (−0.5 dB) right after the host's Drive value. |

A host cannot tell from this whether a reported Output Trim is a user's manual trim or an AutoGain result, and it cannot know the trim when nothing is reported.

## 3. Drive held by a Rack Macro, then dragged in the editor

### Steps

1. Put Decapitator in an Audio Effect Rack in Live. Map Drive to Macro 1 and set Macro 1 to 4/127, which gives Drive 0.31496 normalized.
2. Turn AutoGain on, set Output Trim to 0.0 dB, and feed the sine.
3. Drag Drive in Decapitator's editor 30 times with different distances, releasing each time. Read the level 2.2 s after each release.

### Expected

Live keeps Drive at the Macro value. The audio returns to the level for that Drive after each release, as it does with AutoGain off.

### Actual

- Live kept Drive at 0.31496 after every release.
- **The level ranged from −27.90 to −15.41 dBFS** across the 30 releases, a 12.5 dB spread.
- Live's Output Trim moved between −15.9 and 0.0 dB.
- The editor's Drive and Output knobs did not return to their starting positions.
- With AutoGain off, the same procedure returned to the Macro level every time.

The trim computed for the dragged Drive stays in effect after the host has returned Drive to the Macro value.

## 4. One editor drag creates about 99 Undo steps

Dragging Drive from 8.8 to 3.0 in Decapitator's editor, with AutoGain on, created alternating "Output Trim" and "Drive" entries in Live's Undo history. A Tone edit added one more, which made 100 steps in total and filled Live's Undo history. The original Drive 8.8 could not be reached by Undo.

This suggests the editor's parameter changes are not grouped between one `beginEdit` and one `endEdit` per gesture.

## 5. Reported latency does not follow a sample-rate change

Decapitator's processing latency depends on the sample rate:

| Sample rate | Delay |
|---|---|
| 44.1 and 48 kHz | 62 samples |
| 88.2 and 96 kHz | 110 samples |
| 176.4 and 192 kHz | 205 samples |

When hosted directly in Live, the reported latency stays at the value from when the plug-in was loaded. Measured against a dry track:

| Loaded at | Then running at | Reported | Result |
|---|---|---|---|
| 96 kHz | 48 kHz | 110 | 48 samples early |
| 96 kHz | 176.4 or 192 kHz | 110 | 95 samples late |
| 44.1 kHz | export at 96 kHz | 62 | 48 samples late |

The earlier host test concerned changing the rate of an existing instance. The [22 December fresh-instance comparison](decapitator-max-rate-report.md) also found a separate problem with Decapitator loaded by Max’s `vst~` into a Set already running at 48 or 96 kHz. The current measurements cannot establish which latency notifications the plug-in sent.

## 6. AutoGain depends on audio processing and on parameter order within a block

Observed in the Max host:
- The automatic trim is computed only while the plug-in processes audio. Parameters set before processing starts, for example while a project is loading, leave the trim unset until audio flows.
- AutoGain set to off and a new Drive value delivered in the same processing block: the trim was recomputed for the new Drive, as if AutoGain were still on. The level after reloading was 1.60 dB off, and 1.10 dB with Punish on. Sending AutoGain off in an earlier block avoided this.

A host that restores a project sends all parameters at once. The resulting sound then depends on the order in which Decapitator applies them.

## 7. Editor knob does not follow a host Undo with the audio engine off

With Live's audio engine off, Tone was moved in the editor and then undone in Live. Live showed the restored value (+5.2 dB). The editor's Tone knob still pointed toward Dark 4.8 s later.

## 8. Simultaneous Drive and Output Trim automation

Follow-up on 22 December 2026 with Decapitator VST3 5.5.5.19885, macOS 27.3 and Live 12.4.17 Suite. Reproduced on direct VST3 tracks with no V2 wrappers in the Set.

1. Start playback at beat 0 at 120 BPM, 48 kHz, 2,048-sample buffer. Use the factory settings with AutoGain on. Feed a 997 Hz sine at amplitude 0.025 on the left and 1,209 Hz at the same amplitude on the right. Mute downstream of the meter.
2. Automate Drive from 2 to 8 and Output Trim from −3 to −9 dB between beats 4 and 8. Hold through beat 16 and return between beats 16 and 20. On a control track automate Drive alone.
3. Compare left peak levels during beats 10–15. Move both ramps together by +0.04 beats (20 ms), keeping the two controls exactly synchronized with each other, and repeat. Also try the original timing with a 512-sample buffer.

| Direct VST3 at 48 kHz | Drive only | Both envelopes | Difference |
|---|---:|---:|---:|
| 2,048 samples | −20.203 dBFS | −20.203 dBFS | 0.00 dB |
| 2,048 samples, both curves 20 ms later | −20.203 dBFS | −16.503 dBFS | +3.70 dB |
| 512 samples | −20.203 dBFS | −16.503 dBFS | +3.70 dB |

Live showed Drive 8 and Output Trim −9 dB with both envelopes active in every case. The first two results also occurred in a separate Set containing only the direct test paths. Disabling AutoGain gave the manually specified trim in the tested runs. See the [Live measurements](../tests/portable/v2-parity-automation.tsv).

### Independent VST3 reproduction

In a Steinberg SDK host, process stereo float32 in real time, 64 samples per block. Prime AutoGain, Drive 2 and Output Trim −3 dB in separate processing intervals. For the test block, send two parameter queues through `ProcessData.inputParameterChanges`, each with one point at sample offset 0. Drive is ID 2, value 0.8. OutputTrim is ID 11, value 0.625. Reverse only the order of the queues and repeat. Independently swap the order of the two controller updates.

With AutoGain on, Drive then OutputTrim gave −9.0 dB trim. OutputTrim then Drive gave −12.7 dB. The controller update order had no effect. With AutoGain off both queue orders gave −9.0 dB. This reproduced at 44.1, 48 and 96 kHz with no Live or Max code involved. The [SDK measurements](../tests/portable/v2-parity-queues.tsv) use a 997 Hz sine at amplitude 0.0125 on both channels and measure RMS over the final 200 of 900 blocks. D denotes Drive and T denotes OutputTrim.

Queue order alone is sufficient to explain a 3.70 dB difference. We did not observe Live’s internal event stream. Please verify how Decapitator resolves simultaneous edits and whether the same time-stamped changes can yield a consistent result across buffer sizes.

## Suggested fixes

1. Report every Output Trim change that AutoGain makes, through `performEdit` within `beginEdit` and `endEdit`. Make `getParamNormalized` return the trim actually applied. Alternatively, expose the automatic trim as a separate read-only parameter, and keep Output Trim as the user's manual offset.
2. Group each editor gesture into one `beginEdit` and `endEdit` pair per parameter.
3. Call `restartComponent(kLatencyChanged)` when the latency changes after a sample-rate change.
4. Apply AutoGain from the final parameter state of a block, independent of parameter order, and compute the trim even when parameters are set before processing starts.
5. Refresh the editor when the host sets a parameter, also with processing stopped.

Measurement logs and the Live Sets used are available on request.
