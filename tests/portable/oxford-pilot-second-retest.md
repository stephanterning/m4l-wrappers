# Oxford pilot · second independent retest

10 December 2026. Candidate `19eaa10`, handover `41d51a2`, released comparison 2.0-b5. Ableton Live 12.4.16, 96 kHz. All six distribution hashes matched the handover and all six automated suites passed. The pilot and b5 distribution files were used as supplied.

## Test 3 · Rack Macro

**Pass.** A new Audio Effect Rack was created in Live and Effect mapped to Macro 1, full range, at 4/127. Transport was stopped, automation off. A 440 Hz sine at −24.400 dBFS fed Oxford followed by an independent 400 ms peak meter. The QA observer logged both the audio measurement timestamp and Live's values. Oxford itself carried no QA instrumentation.

Each drag started on the Effect fader in the blue Sonnox window and moved towards 70%. Its display was read after every release. The table counts only trials with a complete post-release audio window. Every settled peak window assessed within 450–1,330 ms of release agreed with the respective pre-drag level at the meter's 0.001 dB resolution. In every trial Live read 3.149606%, automation state 0, enabled 0, and Sonnox displayed 3.1%.

| Distribution | Mapping | Curve | Drags | Peak before and after |
|---|---|---:|---:|---:|
| Pilot | Newly mapped | 0 | 30/30 | −24.266 dBFS |
| Pilot | Same new mapping | +18.62245 | 30/30 | −24.221 dBFS |
| Pilot | Saved and reopened from disk | +18.62245 | 6/6 | −24.221 dBFS |
| Released b5 | Newly mapped | 0 | 6/6 | −24.266 dBFS |
| Released b5 | Same new mapping | +18.62245 | 6/6 | −24.221 dBFS |
| Released b5 | Reopened reference rack | +18.62245 | 6/6 | −24.221 dBFS |

A separate click in the reopened pilot editor also left Sonnox at 3.1% and the output at −24.221 dBFS. Brief level excursions were observed during drags on both distributions. The persistent divergence from the preceding retest did not recur. [Per-release readings](oxford-pilot-second-retest-peaks.csv)

## Short smoke checks

- **Test 1, pilot.** A native Sonnox drag from 0 to 70.4% produced one Undo Change “Effect”, returning the vendor display to 0%. One Redo Change “Effect” restored 70.4% with the editor open. The distribution build did not count parameter reports. On released b5 the first Undo was Change in “Oxford Inflator Wrapper V2”, the vendor display stayed at 70.4%, and Redo was unavailable.
- **Test 2, pilot.** Opening Sonnox during the 2–80% envelope kept the display moving (32.4%, then 37.9%). Dragging the native fader took over at 100%, automation state 2. With the window closed the separate Input Gain envelope covered −4 to +4 dB in state 1.

On the repeat with the pilot, the downstream observer recorded state 1 → 2 → 1. The native drag took over at 86.42%. The QA observer invoked Live’s re-enable action after five seconds. Sonnox then displayed 77.3% followed by 74.3%, and Live followed the envelope again. On b5 the observer also saw state 2 and a subsequent return to state 1, but after a drag to 100% the vendor display and audio held there during the remaining observation while Live resumed its envelope.

- **Direct VST3 comparison.** With the plug-in window open, one Undo Change “Effect” and one Redo Change “Effect” took the direct device from 71.2% to 0% and back. During automation a drag took over at 71.2%, and clicking Re-Enable Automation restored state 1 and a moving value. These direct edits used Live’s native plug-in parameter panel. The pilot and b5 drags used the Sonnox window.
- **Test 9, pilot.** During playback the operator observed all three Gain Match buttons grey out on a hand drag in Sonnox and become available again after approximately three seconds. The timing was observed visually. With the vendor editor left open, Effect at 45.04337% and Curve at 0, the independent peak was −22.652 dBFS. Each physical button (LUFS, RMS, peak) applied −1.75 dB of Post Gain and produced −24.402 dBFS against −24.400 dBFS input. Post Gain was reset to zero between buttons.

**Verdict: pilot accepted for the requested second retest.** Tests 1, 2, 3 and 9 passed on the candidate. The remaining cases retain their previous results. The original Live QA Set was reopened from disk with transport stopped.
