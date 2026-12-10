# 2.0-b5 Live retest · 10 December 2026

**Hold the commit.** The previous steady Rack Macro audio mismatch is fixed on the three tested controls. Spectre also recalled the sound heard at save time. Active automation and vendor-editor Undo did not meet the acceptance criteria in the [QA handover](b5-qa-handover.md).

## Setup

Live 12.4.16 on macOS, built-in output at 96 kHz, buffer 128 samples. The test track received a 440 Hz sine at −24.4 dBFS peak. A separate meter measured the output before muting, with 0.1 dB resolution and 400 ms measurement windows. Levels below are measured peaks. The physical-edit tests used the unmodified files in `dist/v2/`. All three SHA-256 hashes matched the handover and all six automated suites passed. Test probes lived in separate devices.

## Rack Macro and recall

Transport stopped, automation off, full parameter range mapped, Macro 1 at 4/127. Each edit was made in the original vendor window. A click and a vertical drag were tested. The meter can miss excursions shorter than its measurement window.

| Parameter | Live value held | Steady before | Highest observed during edit | Steady after |
|---|---:|---:|---:|---:|
| Oxford Effect | 3.1496% | −24.3 | −23.9 | −24.3 dBFS |
| Decapitator Drive, Punish and AutoGain on, Post Gain 0 dB | 0.31496 | −15.4 | −11.2 | −15.4 dBFS |
| Spectre Band 3 Gain, 632.5 Hz | +0.37795 dB | −24.1 | −23.0 | −24.1 dBFS |

Oxford's editor returned to 3.1%, Spectre's to +0.38 dB. The Decapitator wrapper and Live read back 0.31 and the measured audio returned to baseline. The Soundtoys knob stayed between 4 and 5 after release. A separate close-up comparison confirmed the pointer near zero before the drag and just below 5 afterwards, with the audio engine both enabled and disabled. This fails the editor readback criterion. The snap-back prevents a sustained change, but a drag still changes the processed signal, by a measured 4.2 dB on Decapitator. Users adjusting it during playback could hear that excursion.

With the Spectre editor still open after the edit, the set was saved under a new name, closed and reopened from disk. The vendor showed **+0.38 dB at 632.5 Hz** and the peak was **−24.1 dBFS** both before save and after recall. The earlier 5.3 dB discrepancy did not recur.

With both Core Audio devices set to No Device and Live showing CPU Off, Oxford passed a separate click-and-drag test. Its editor showed 3.1% before and after the edit, and Live still showed Macro 4 and Effect 3.149606%.

## Vendor edits and Live automation

Arrangement envelopes were assigned to the wrapper parameters in separate test sets. An independent Live API observer recorded parameter value, `is_enabled` and `automation_state`. During playback the values followed the programmed ramp with state 1 before the edit.

- **Oxford Effect failed.** With the vendor editor open, Live's Re-Enable Automation button restored the running envelope. A vertical drag in Oxford then changed the state from 1 to 2 and left Effect at 100%, beyond the 2–80% envelope. An earlier override also appeared around the time the editor was opened. Opening alone needs a separate reproduction.
- **Decapitator Drive failed.** The running envelope covered 0.3–4.0. Dragging Drive in Soundtoys switched the state from 1 to 2 and left Drive at 6.7.

- **Spectre Band 3 Gain failed.** The 0.3–6.0 dB envelope reached +6.0 dB in state 1. After dragging its node in the vendor editor, Live reported +9.82 dB in state 2. Live was intermittently unresponsive during this test and later required a forced restart. The QA observer and mouse helper were loaded. The source of the slowdown was not isolated.

The result proves that the envelope was overridden during playback. The point at which the state changes relative to the wrapper's deferred guard has not been instrumented. Compare the immediate vendor-to-Max control update with the later `flushEditorValues()` check before changing the guard itself.

## Unmapped parameters and Undo

| Vendor gesture | Observed in Live |
|---|---|
| Oxford Effect, 0 → 71.43% | Parameter and audio followed. One Undo returned to 62.5%. Redo restored 71.43%. |
| Decapitator Drive, 0 → 4.5, AutoGain on | Parameter and audio followed. The first Undo left Drive at 4.5. The next Undo was labelled OutputTrim. The first Redo also left Drive at 4.5. In a fresh set with transport stopped, the same drag needed **15 Undos** to reach 0 and **15 Redos** to reach 4.5. The menu interleaved Drive, OutputTrim and device changes. |
| Spectre Band 3 Gain, 0 → +6.96 dB | Parameter and audio followed. One Undo returned to +6.14 dB. The menu then showed Undo Change in “Spectre b5” and disabled “Nothing to Redo”. |

None of the three returned to the starting value in a single Undo after a single continuous drag. Spectre additionally lost the redo entry in this run.

## Other checks

- All three panels displayed 2.0-b5. The three-device set opened in Live 12.4.16 without a version or platform warning.
- Clicking the left side of each LUFS, RMS and Peak Gain Match target changed Post Gain and brought the downstream meter back to −24.4 dBFS in both Oxford and Decapitator.
- Live 13.0b30, audio engine off, fresh process (PID 81910). The first QA set contained all three b5 devices. The same process then loaded the comparison set pointing to the b4 Decapitator and reopened the b5 set. All three exchanges completed and all three b5 device titles were visible on the final load. The earlier code-signing termination did not reproduce. These observations cannot establish which native image Max reused internally.
- When a Spectre rack was initially opened with audio disabled, the Macro displayed its stored value while the panel showed zero. After enabling audio, nudging the Macro from 4 to 5 and back to 4 brought the device to the expected level. This is a separate startup observation, pending controlled repetition.
- The Live log contained repeated RemoteScriptError messages (“SendMessage” / “Bad parameter value”). Their origin has not been traced to a wrapper. A complete Max Console capture was unavailable.
- Live 12 was restarted and returned to the original Untitled template, audio engine off at 44.1 kHz. Both audio devices were restored to No Device and the buffer was restored to 512 samples. Live 13 beta exited normally.
- The earlier warning overlay and oversized Oxford state tests are in the [first b5 report](b5-live-qa.md). This run did not exercise an oversized native Decapitator state, Windows, older Live versions, CPU or latency.
