# b4 and b5 comparison in Live 12.4.16

10 December 2026. **b4 matches b5** on the two behaviors in the [comparison handover](b4-comparison-handover.md). Both builds can override automation just by opening the Oxford or Spectre editor. Both fragment or lose vendor-editor Undo history. Direct VST3 controls establish which behaviors also occur in Live without a wrapper. Under the handover's decision rule, the two findings can be documented as existing limitations for b5. The separate Decapitator Macro display and transient findings remain recorded in the [previous retest](b5-live-retest.md).

## Test A · Running Arrangement automation

Each cell gives the effect of **opening the editor without touching a control**, the **value after releasing the drag**, and the result of **Re-Enable Automation**. A held value means Live reported `automation_state = 2` and the value stopped following the envelope. Running means state 1 with changing values. All tested controls reported `is_enabled = 1`.

| Parameter and envelope | Released b4 | Candidate b5 | VST3 directly in Live |
|---|---|---|---|
| Oxford Effect, 2–80% | Opening held 21.03%. Re-enabled before drag. Drag held 65.42%. Re-enable resumed the ramp. | Opening held 27.89%. Re-enabled before drag. Drag held 62.58%. Re-enable resumed the ramp. | Opening kept the ramp running. Drag held 100%. Re-enable resumed the ramp. |
| Decapitator Drive, 0.3–4.0 | Opening kept the ramp running. Drag held 6.0. Re-enable resumed the ramp. | Opening kept the ramp running. Drag held 5.8. Re-enable resumed the ramp. | Opening kept the ramp running. Drag held 7.9. Re-enable resumed the ramp. |
| Spectre Band 3 Gain, 0.3–6.0 dB | Opening held +1.68 dB. Drag while overridden held +9.51 dB. Re-enable with editor open returned to state 2. Closing the editor and re-enabling restored automation. | Opening held +1.86 dB. Drag while overridden held +9.61 dB. Re-enable with editor open returned to state 2. Closing the editor and re-enabling restored automation. | Opening kept the ramp running. Drag held +9.31 dB. Re-enable resumed the ramp with the editor open. |

Dragging a control deliberately overrides its envelope on **all three direct VST3s**. Opening the editor alone distinguishes the Oxford and Spectre wrappers from those controls. For wrapped Spectre, the editor had already overridden the envelope before the drag, so a separate drag-induced 1→2 transition could not be isolated with the editor open on these ramps.

## Test B · Unmapped vendor gesture, transport stopped

Counts are steps to the first return to the start value and to the first return to the edited value. Every trial started from a fresh set load. The vendor editor stayed open during Undo and Redo. Parameter readback was independent of the menu.

| Single drag | Released b4 | Candidate b5 | VST3 directly in Live |
|---|---|---|---|
| Oxford Effect, 0 → 71.43% | First Undo left 53.57%. Still 53.57% after 24 Undos. Redo unavailable. | First Undo left 35.71%. Still 35.71% after 24 Undos. Redo unavailable. | 1 Undo to 0%, 1 Redo to 71.43%. Verified using a saved, reopened 0% preset state. |
| Decapitator Drive, 0 → 4.5, AutoGain on | 21 Undo, 20 Redo. | 20 Undo, 18 Redo. Previous b5 retest measured 15 of each for the same endpoints. | 15 Undo to zero. Drive and OutputTrim alternated. The trial then undid one further trim entry at zero and replayed all 16 entries, returning Drive to 4.5. |
| Spectre Band 3 Gain, 0 → +6.96 dB | 8, 9 and 11 Undos to zero in three trials. Redo was lost during reversal. None recovered +6.96 dB. | 10, 13 and 11 Undos to zero in three trials. Redo was lost during reversal. None recovered +6.96 dB. | 1 Undo to zero, 1 Redo to +6.96 dB. Live names this parameter “Peak 02 Gain”. |

The two Spectre builds both produced an 11-step reversal with the same mouse motion. The counts varied even within a build. On some trials a later Undo created a short new Redo history for other entries. It did not recover the original drag.

### Menu labels in order

The compact sequences below transcribe the Edit menu. P means Change “Effect”, “Drive”, “Band 3 Gain” or “Peak 02 Gain” for the tested parameter. T means Change “OutputTrim”. W means Change in “<device name>”. C means a bare Change. Each letter is one selected menu entry. The Undo and Redo prefixes are given by the column.

| Path | Undo through first start value, or through the 24-step cutoff | Redo |
|---|---|---|
| Oxford b4 | P, then W × 23 | Unavailable |
| Oxford b5 | W × 24 | Unavailable |
| Oxford direct | P | P |
| Decapitator b4 | T P T P W W P W W T P T P W P W T P W T P | P T W P T W P W P T P T W W P W W P T P |
| Decapitator b5 | W T P W T P W T P T P T P W T P W W T P | P T W W P T W P T P T P T W P T W P |
| Decapitator direct | (P T) × 7, P. One further T was taken at zero. | (T P) × 8 from that extra step |
| Spectre b4, runs 1 / 2 / 3 | W P P W P C W P / P W C P P C W W P / P W P W P P W W P W P | Redo unavailable at first zero in all three. Subsequent history exploration permitted W / W / W P respectively. |
| Spectre b5, runs 1 / 2 / 3 | P P P W P P C W W P / P W W P W W P W P W P W P / W P W W P W W P P W P | Redo unavailable at first zero in all three. No further Undo in run 1. Subsequent history exploration permitted W / W P in runs 2 / 3. |
| Spectre direct | P | P |

## Test conditions

Live 12.4.16, Max 9.1.5, macOS, 96 kHz, 128 samples. The six distribution SHA-256 hashes matched the handover. Separate sets referenced absolute paths to the tested build. Live was fully quit before switching builds, including for the repeated Spectre trials. The direct references used Live's native VST3 device. They were tested in the b4 session. Each path used the same muted 440 Hz test signal at −24.4 dBFS peak, independent downstream meter and read-only parameter probe. The probe cached the selected parameter to keep the Live API workload low.

We kept the specified envelope ranges and extended each ramp leg to 32 beats so the moving vendor control could be targeted reliably. Release values depend on playback phase. The probe sampled at 140 ms, so the state results describe observed overrides and sustained recovery. Undo gestures used eight mouse-drag updates with identical travel per plugin across builds. The audio buffer was restored to 512 samples, input and output to No Device. Live ended on Untitled with the engine off at 44.1 kHz.

**Verdict: b4 matches b5.**
