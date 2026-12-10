# Oxford pilot · independent Live retest

**Pilot not accepted. Test 3 failed on the unmodified distribution file.** The previous insertion failure, test 6, passed twice. The long vendor-editor drag also passed.

10 December 2026. Candidate `ebcf519`, handover `31a5c18`, released reference 2.0-b5. Ableton Live 12.4.16 on macOS, 96 kHz, 512 samples. The test chain fed a 440 Hz sine at −24.400 dBFS through Oxford into an independent peak meter. A separate observer read Live's parameter value, automation state and enabled state. Candidate Oxford SHA-256 was `b27770b27d8e0b7c4555d98b395e5c776eb72cafa2f398b3946a49559b409b07`. All six hashes and all six automated suites in the handover passed.

## Release blocker · Rack Macro loses control of the sound

1. Insert the candidate on the test track. Stop transport and leave automation off. Start with Curve at zero.
2. Select Oxford, group it into a new Audio Effect Rack and map Effect to Macro 1 over the full range. Set the macro to **4/127**. Verify that Live Effect reads **3.149606%**, Sonnox reads **3.1%** and the downstream peak reads **−24.266 dBFS**.
3. Open the blue Sonnox editor. Grab the Effect fader near 3% and drag it towards 70%. Repeat, releasing the mouse and reading the editor after each drag.
4. In this run the first 19 drags returned to 3.1%. On drag 20, Sonnox stayed at **69.98634%**. The downstream peak stayed at **−21.817 dBFS**, a sustained **+2.449 dB** difference. The observer continued to read **3.149606%, automation off, is_enabled = 0**. Switching back to Live confirmed Macro 1 was still 4. The status bar identified the loaded AMXD in the candidate directory.
5. The mismatch persisted for at least 15 seconds. Moving the macro 4 → 5 → 4 restored both the editor and the original **−24.266 dBFS** peak.

| Comparison | Result |
|---|---|
| Candidate, newly created mapping | Persistent mismatch on drag 20. |
| Candidate, reopened mapped Set | All 30 automated drags returned to 3.1%. The meter caught brief excursions on some drags. |
| Released b5, newly created mapping | All 24 equivalent drags returned to 3.1%. The downstream level returned to its original value. Brief excursions also occurred here. |
| Instrumented candidate, Curve +18.62 | One drag left the original editor at 70.2% and the meter at −21.086 instead of −24.221 dBFS. Live stayed at 3.149606%. |

In the instrumented reproduction, the rejected edit called the correction synchronously inside the vendor report. The host sent the macro value back and received an echo. A later host query also returned the macro value while the independent audio and vendor display showed the edited value. This narrows the timing to investigate. The precise cause remains open. A regression check needs to inspect the rendered signal after mouse release. Checking only Live's value or the host parameter query would have missed this failure.

## Acceptance checks

| Test | Result and measurements |
|---|---|
| 1 · Vendor drag, Undo and Redo | **Pass, pilot.** A hand drag in Sonnox went from 0 to 71.368782% over 18.66 s. The instrumented pilot counted 1,625 Effect reports, 1,608 Live writes and zero bank writes. One **Undo Change** reached 0%, and one **Redo Change** restored 71.4% in Sonnox. With the window closed, undoing and redoing the same gesture again also took one step each. On the plain file a separate 0 → 70.7% vendor drag likewise took one Undo and one Redo with the window open. |
| 2 · Automation | **Pass, pilot.** On the plain file, opening Sonnox during the 2–80% envelope kept it moving. A vendor drag took over at 81.66738% in state 2. Re-Enable Automation returned it to state 1, and both Live and Sonnox resumed moving. The instrumented run independently recorded 1 → 2 → 1. With the editor closed, the plain file followed a −4 to +4 dB Input Gain envelope in state 1. |
| 3 · Rack Macro | **Fail.** Reproduction above. |
| 4 · Save with the editor open | **Pass.** Saved the plain file with the vendor editor open after dragging both Effect and Curve. After a disk reopen, Live read 70.66327% and +18.62245, Sonnox displayed 70.7% and +18.6, and the peak was −21.070 dBFS both before save and after reopen. |
| 5 · Audio engine off | **Pass for the documented pilot behavior.** With both Core Audio devices set to No Device, a Sonnox edit to 70.7% survived save and disk reopen on the plain file. A subsequent drag to 45.9% gave **Undo Change “Effect”**. Sonnox stayed at 45.9% following Undo and returned to 70.7% as soon as the engine restarted. Direct comparison below. |
| 6 · New instance | **Pass twice.** Each insertion on an empty track showed **Undo Insert Device**. One Undo removed Oxford. Edit then showed **Undo Insert Audio Track** and **Redo Insert Device** both times. These runs used the uninstrumented distribution file with no other device on the track. |
| 7 · Panel view | **Pass.** Clicking the plain file's Collapse and Expand buttons changed its width and left **Undo Change “Output Trim”** at the top. Saving compact, expanding, and reopening from disk restored the compact view. The complete Live automation chooser on the instrumented build omitted Compact view, with the automated-only filter off. Push banks were not tested. |
| 8 · Editor and wrapper controls | **Pass.** With the vendor editor behind Live, the plain wrapper showed no dark overlay. A wrapper fader edit took Sonnox from 70.7% to 71.7%, and Undo returned it to 70.7%. Open plug-in brought the hidden window forward. The instrumented host repeatedly reported the same open rectangle (100, 100, 547, 470). Clicking the native close button and then Open plug-in reopened Sonnox. |
| 9 · Gain Match | **Pass.** On the instrumented pilot a real vendor drag disabled all three buttons within 2 ms of the report. They became available again 3.112 s later. With Sonnox open, LUFS, RMS and peak corrections were −3.18, −3.18 and −3.17 dB with Curve at +18.62. Independent output peaks were −24.413, −24.413 and −24.403 dBFS against −24.400 input. The internal matched LUFS and RMS errors were each below 0.003 dB. On the plain file, all three physical buttons also worked with the editor open. With Curve at zero and Effect at 68.6%, each set Post Gain to −2.54 dB, giving a measured −24.401 dBFS. |
| 10 · Missing plug-in and Retry | **Pass with injected lookup failure.** The diagnostic copy requested a nonexistent VST3 name while opening a Set with saved Effect and Curve. The real Max lookup failed. The English alert named Sonnox Oxford Inflator and the correct track, Audio. The device showed Retry and passed −24.400 dBFS dry. Restoring the lookup name and clicking the visible Retry button restored 70.66327%, +18.62245 and −21.070 dBFS. The installed system VST3 remained in place. |
| 11 · Latency and minimum version | **Latency passed.** The current plain Oxford and the direct VST3 both showed 0 samples at 96 kHz with Band Split off and on. No Live 12.3 or older installation was available to test rejection. |

## Reference runs and shared wrappers

- **Released b5.** A short 0 → 70.7% vendor drag produced **Undo Change in “Oxford Inflator Wrapper V2”**. The first Undo left the editor at 70.7%, and Redo was unavailable. During the Effect envelope a vendor drag held 60.11049% in state 2. The repeated Macro comparison is above.
- **Direct Sonnox VST3.** A 0 → 71.2% drag on Live's native VST3 parameter panel produced one **Undo Change “Effect”** and one **Redo Change “Effect”**. Opening the vendor window during playback left automation running. Changing the native parameter took over, and Re-Enable Automation resumed the envelope. With audio off, changing the native Effect control from 71.2% to 39.7% changed the saved 927-byte VST3 processor state. Undo restored the original state byte-for-byte before restarting audio (SHA-256 `58a3a5fc4ffcd65dc9f12385e96e68e9b284072a8ace3ce9ce03ef1421366db2`). Live's floating direct editor could not be independently targeted, so these direct edits used Live's parameter panel. Only the pilot received a human long-drag comparison with per-report tracing.
- **Spectre candidate.** The editor opened and the dark overlay appeared. A vendor drag of band 3 reached the wrapper at approximately +6.4 dB. The first Undo concerned device state and left the edit in place. Clicking the overlay closed the editor. This matched the known multi-step Undo behavior. The exact b5 history sequence was not reproduced.
- **Decapitator candidate.** The Soundtoys editor opened and the dark overlay appeared. A vendor drag reached Drive 2.20. The first Undo concerned OutputTrim and left Drive at 2.20, with Drive next in history. Clicking the overlay closed the editor. Only the candidate Decapitator was inserted during this run.

Test copies, generated envelopes, and the independent meter were confined to the QA project. Core Audio was restored to No Device input, MacBook Pro Speakers output, 96 kHz and 512 samples. The initial QA Set was reopened with transport stopped.

**Verdict: pilot not accepted. The remaining observed acceptance failure is test 3.**
