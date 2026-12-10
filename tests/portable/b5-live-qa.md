# Pre-commit Live test of 2.0-b5

Tested on 10 December 2026 in Ableton Live 12.4.16 Suite on Apple Silicon, with bundled Max 9.1.5, a Fireface UFX III at 96 kHz and a 128-sample buffer. All three builds in `dist/v2/` opened together without version or missing-plug-in warnings. Each vendor editor opened. The six checks listed in the README also passed.

**Hold the commit that declares Rack Macro control fixed.** All three vendor editors could change the sound while the mapped Live parameter and the Macro continued to show their previous values. The test did not compare b4, so it establishes outstanding behavior in b5 rather than when it first appeared.

## Rack Macro and vendor editor

1. Put the wrapper in an Audio Effect Rack. Map the parameter below to Macro 1, keep its full range, and set Macro 1 to 4 out of 127. Leave automation off and the transport stopped, with Live's audio engine running.
2. Feed the wrapper a continuous stereo 440 Hz sine at −24.4 dBFS peak. Measure its output with an independent peak meter positioned before the muted output.
3. Open the vendor editor from the wrapper. Change only the mapped parameter there. Check the Macro, the value Live reports for the mapped parameter, the vendor control and the downstream peak.

| Wrapper and parameter | Value held by Live | Value in the vendor editor after the edit | Steady output peak before → after |
|---|---:|---|---:|
| Oxford Inflator, Effect | 3.15% | 74.6% | −24.3 → −21.7 dBFS |
| Decapitator, Drive | 0.315 | Dial moved to approximately 5 on its 0–10 scale | −17.5 → −13.4 dBFS |
| Spectre, Band 3 Gain | +0.378 dB | +6.96 dB, still at 632.5 Hz | −24.1 → −18.8 dBFS |

Decapitator had Punish and AutoGain on. The absolute levels are specific to those settings. For Spectre, the set was saved with the vendor editor at +6.96 dB, closed, and reopened from disk. The vendor editor then read **+0.38 dB** and the peak returned to **−24.1 dBFS**. That is a 5.3 dB change between the sound at save time and playback after reopening.

The guard in `shared/editor-state.js` skips the deferred Live API write for a disabled mapped parameter. That protects Live's value. By then the vendor has already applied the edit. The regression test for a fix should check the vendor value and audio while the Macro remains stationary, then repeat after save and reopen. A passing assertion on `DeviceParameter.value` alone misses the audible failure.

## Other b5 changes

| Change | Result and scope |
|---|---|
| Gain Match click targets | Passed in the unmodified Oxford and Decapitator builds. Clicks about four device pixels inside the drawn left edge of LUFS, RMS and Peak changed Post Gain on both devices. An independent meter confirmed the gain change. For example, Decapitator LUFS changed Post Gain from −4.00 to +1.94 dB and peak from −30.3 to −24.4 dBFS. The Peak tests also passed with Live's window reduced in size, after input near the bottom of the full-size window gave inconsistent results. |
| Minimum versions | The built archives declare Live 12.0 / Max 9.0.0 for Oxford and Spectre, and Live 12.4 / Max 9.1.4 for Decapitator. All loaded in 12.4.16. The exact minimum versions and rejection below them were not run. |
| Platform flags | The actual archives declare all platforms for Oxford and Spectre, and macOS for the native Decapitator build. Windows was not run. |
| Warning overlay | Two isolated Oxford test copies first looked up a nonexistent VST3 name. Both views displayed the English warning with the correct track name. The dry output remained at −24.4 dBFS and clicking Retry loaded the installed Oxford plug-in in both views. The expanded overlay measured 656 px in both patching and presentation. In compact mode its presentation width was 224 px and its patching width remained 656 px. The compact warning and Retry were visible and usable in Live. The same presentation-only resize is present in the other two controllers, which were checked in source. |
| Saved plug-in state size | Tested in Live on the Oxford `vst~` path. A test copy padded a real vendor export with an optional preset chunk before the production size check. A 24,567-byte preset produced a 32,764-character stored symbol. At 24,568 bytes Live displayed the English size warning. A full-string comparison confirmed that the previous snapshot was unchanged. Mock adapter tests also passed. The native Decapitator external contains the guard, but an oversized state from Soundtoys itself was not exercised. |

The Gain Match, Macro and Spectre recall results used the unmodified distribution devices. Fault injection was confined to separate temporary Oxford copies. No vendor installation was moved. CPU, latency and upgrade from an older wrapper were outside this run.

## Separate Live 13 beta observation

Live 13.0b30 terminated while opening the same three-device set that opened in 12.4.16. macOS reported `CODESIGNING / Invalid Page` in the Max external loader. The mapped-file fault offset, 180224, matches the arm64 slice offset of `m4ldecapitator~`. The control set with only Decapitator removed opened in the beta. The cached external and the copy extracted from the distribution had the same SHA-256, and both passed strict signature verification for both architectures on disk. This narrows the investigation to loading the native external. It does not establish a damaged distribution file or a failure in stable Live. An earlier, separately assembled beta test set also crashed, with a different stack. A sandboxed attempt to start a second Live 12 process aborted during AppKit startup, before any device loaded.

## Distribution files tested

| File | SHA-256 |
|---|---|
| Decapitator Wrapper V2.amxd | `d60d495362c4cccb8b9fca3b6871898f4ac1240c7a8e3a5519f8f1f752332aa9` |
| Oxford Inflator Wrapper V2.amxd | `42be6092c8d483c8dbad473014072057b1a5b8922b87bc1eca2d45cb21754acd` |
| Spectre Wrapper V2.amxd | `0ebb53927309c0505db8d82c9aafdfae9a8267aaa5828874e741e341edeb0c2d` |
