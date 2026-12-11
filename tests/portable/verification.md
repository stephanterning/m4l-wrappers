# Portable audio verification

The reference devices were the three published v1.4 downloads. The unpacked reference files matched the devices inside their distribution archives. All comparisons used local copies of Live Sets, plug-in installations and test signals.

## Gain, sound and saved Sets

- The two embedded gain stages were compared sample by sample with v1.4 at 44.1 kHz. The test included both channels, unity, positive and negative gain changes, falling back to dry audio, changing trim while dry, and resuming the processed path. The largest absolute sample difference was 7.11 × 10⁻¹⁵. A reference built with a 5 ms `line~` ramp produced a maximum difference of 0.00713 during the same transitions. The embedded Gen version advances on the first wet sample and pauses the output ramp while dry, as v1.4 does. With Pre Gain at +12 dB and Post Gain at −6 dB, both channels returned at their previous gains on the first sample after a DSP restart.
- Oxford Inflator 4.04.0 between the portable gain stages produced 0.13615477002105617 and 0.13615477136493795 from steady inputs of 0.1 and 0.100000001. Both outputs and a third higher-level sample matched the archived explicit 64-bit VST3 reference exactly. The 32-bit reference produced the same output for the first two inputs.
- Live reopened two different v1.4 instances of each product with their saved values. The upgrade test loaded the published devices, closed the Set, replaced the three devices at exactly the same paths and reopened the same Set. Its file checksum stayed identical. Six arrangement envelopes still addressed the original controls. Oxford Effect restored to 23% and 74%, Spectre Mix to 26% and 69%, and Decapitator Drive to 2.3 and 7.4. The automation test read back Oxford Curve at 12 and 24, Spectre Band 1 Gain at 2 and 4 dB and Decapitator Tone at 1 and 2 dB. The test allows 0.000001 for floating-point Live API automation readback.
- For the audio comparison, each side of a parallel rack used a copy of the same saved instance and received the same stereo signal. We captured one output channel per instance, 8,192 samples in each of four windows, using a different channel for the second instance. Oxford and Spectre matched v1.4 on every captured sample, including Oxford Band Split and Spectre Quality changes. This comparison used single-precision recordings. The Oxford precision test above read the double-precision DSP output directly.
- Peak, RMS and LUFS Gain Match were each triggered in two running Oxford devices fed the same continuous stereo tones, one using v1.4 and one using the portable meter. Each press changed Post Gain to −6.48 dB, reset the display and disabled all three buttons. The final input/output differences were below 0.003 dB. A single measurement packet carries its epoch, validity, settled state and six readings together. In particular, a downward trim can leave an old, louder sample in the first three-second peak window. That window keeps Gain Match disabled until the ramp has left it.
- A two-track Oxford fixture simulated an unavailable VST3 by asking Max to load a nonexistent name. One English startup alert listed both tracks. With stored non-unity trims, both channels passed the nonzero test tones through exactly, controls were disabled, and a failed Retry raised no second alert. Once the lookup returned the installed Oxford, Retry recovered both distinct saved banks byte for byte. The simulation left the vendor installation intact; discovery after physically reinstalling a VST3 still depends on Max and Live.
- Decapitator reported 62 samples on both parallel paths. The two restored, steady v1.4 instances matched their portable counterparts within 7 × 10⁻¹⁰ full scale. When toggling Punish between windows, the largest residual was 9.4 × 10⁻⁶ (about −101 dBFS). A control using **two copies of the published v1.4 wrapper** also produced a residual, up to 6.9 × 10⁻⁶. The separate comparison of two direct VST3 instances below distinguishes this observation from plugin randomness.

In a separate parallel comparison the other rack chain hosted the VST3 directly in Live. Oxford and Spectre nulled at the captured sample precision with matched settings. Spectre’s Normal, Good and Best paths aligned without a sample shift. Across two runs, the largest Decapitator residual including Punish switches was 1.65 × 10⁻⁵ full scale (about −96 dBFS). Live reported 62 samples for both paths.

## Audio-thread timings in Live

A serial track in Live 13.0b26 on an Apple M3 Max played the same periodic stereo signal through each path in turn. A timing device before the effect and another after it measured thread CPU time. The figures are microseconds per 64-sample block at 44.1 kHz, including the track path between the probes. Each cell is the median of four window medians with counterbalanced device order. The empty track path took approximately 16–18 µs. These are processing times, not Live’s total CPU percentage.

| Mode | Direct VST3 | Published v1.4 | Portable | Live latency for all three paths |
| --- | ---: | ---: | ---: | ---: |
| Oxford, Band Split off | 38.4 | 69.8 | 70.9 | 0 samples |
| Oxford, Band Split on | 38.4 | 68.5 | 63.9 | 0 samples |
| Spectre, Normal | 41.2 | 49.4 | 53.4 | 0 samples |
| Spectre, Good | 93.4 | 97.5 | 102.1 | 60 samples |
| Spectre, Best | 152.5 | 157.6 | 160.3 | 64 samples |
| Decapitator, AutoGain off | 123.4 | 132.9 | 134.5 | 62 samples |
| Decapitator, AutoGain on | 123.1 | 130.8 | 136.1 | 62 samples |

The Oxford and Spectre timing builds used the validated K-weighting and shared window; the final meter also clears its window when the audio engine restarts. DSP stayed on throughout these timing windows. The Decapitator timing run used the restart-aware meter. The final four-instance Max comparison also includes the fix that keeps readiness flags synchronized with the measurement. Window-to-window variation was greatest for Oxford. For example, the published Oxford with Band Split off ranged from 60.8 to 75.7 µs; the portable version ranged from 67.5 to 84.4 µs.

## Meter accuracy

At 44.1 and 88.2 kHz the largest steady-state difference from an analytical reference was 0.00000011 dB. At 48 kHz/1,024 samples and 96 kHz/2,048 samples, readings from Max’s NonRealTime driver were within 0.0001 dB. These offline runs verified numerical accuracy. Forwarding events while rendering faster than real time is unsuitable for measuring the display cadence. The real-time probe also tested silence, attenuation of 220 dB, a negative impulse aging out of the three-second window, a transport stop and a DSP restart. A 15 ms delayed readback confirmed that a loud sample from the gain ramp cannot enable a stale Peak match.

All six values use the same 30 complete 100 ms intervals. The release accumulated 10 ms slices and returned the latest complete slice at the end of a reporting vector. With vectors longer than 10 ms, the two meters can therefore sample a changing signal at slightly different instants. When returning to the wet signal, the portable meter waits for the 5 ms gain ramp and the full window. A button can become available one 100 ms update later than v1.4.

## Repeating the checks

Build the devices and run `python3 tests/package.py dist/v2` to check the parameter identities captured from v1.4 and the embedded signal graph. The stereo gain probe verifies the stepped and ramped output of the production stages. [Stereo gain probe](gain.md)

With an installed Max executable, the acoustic probe checks the six readings against analytical frequency responses, sums of squares and sample amplitudes. It exercises warm-up, a single negative pulse and its expiry, gain settlement, pause, reset and an audio-engine restart. Run `python3 tests/max-host/meter-probe.py /path/to/Max`. Add `--upsample 2` to repeat the test at twice the active sample rate, or `--readback-delay 15` to exercise delayed reporting after a gain change.

The four-instance Oxford timing experiment compares the released external, a single shared Gen meter and two stock loudness objects under matched conditions. [CPU measurements and method](performance.md)

## v2 development on macOS

Measured on 25 November 2026 with the installed Soundtoys Decapitator 5.5.5.19885. The three development devices have separate Control filenames in `dist/v2/`. The original files remain available to earlier Sets.

### Discovery and audio timing

Oxford and Spectre use Max for both discovery and processing. Decapitator calls `plug_vst3 Decapitator` on a dedicated Max host when a matching instance is not already loaded. On this Mac, `currentplug` returned `C74_VST3:/Decapitator` and a numeric ID. Max’s `absolutepath` resolved that name to a Max index entry. With the Max instance open, Apple’s bundle API identified the loaded Soundtoys VST3. The SDK checks the class ID and each parameter’s name and ID before accepting it. Once the SDK has claimed the bundle, the disconnected Max lookup remains loaded with processing disabled. Retry explicitly repeats the lookup. The hand-off reports an English error if two distinct matching bundles are loaded. A custom-folder installation and a real reinstallation remain to be tested. [Max plug-in discovery](https://docs.cycling74.com/reference/vst~/) · [Max search paths](https://docs.cycling74.com/userguide/search_path/) · [Apple CFBundle](https://developer.apple.com/documentation/corefoundation/cfbundle)

The initial SDK experiments used Live 13.0b26 to export eight seconds of stereo PCM at 96 kHz from a Set running at 44.1 kHz. One rack chain sent the direct VST3 to the left channel, the other sent the device to the right. Both received the same 23 impulses. Every offset below is the right peak position minus the left peak position. These results predate the synchronous reporting fix documented under absolute timing below.

| Comparison | First direct / test peak, samples | Offsets, samples |
| --- | ---: | ---: |
| Two direct plug-ins, one chain with 137 samples of additional declared and physical latency, Mix 0% | 23,152 / 23,152 | 0 on all 23 |
| Portable v2 with Max processing, Mix 0% | 23,152 / 23,104 | −48 on all 23 |
| Initial SDK probe that changed its declared latency during export | 23,152 / 23,214 | +62 and −48 in the same file |

The −48 row compared against the direct VST3, not against dry. A comparison with a dry reference on 11 December 2026 placed the portable `vst~` build on dry in every measured case, and the direct VST3 48 samples late. Decapitator now runs in `vst~`. See [docs/pilot-decapitator.md](../../docs/pilot-decapitator.md).
| SDK host in the v2 device, Mix 0% | 23,152 / 23,152 | 0 on all 23 |
| SDK v2, Style A, Drive 6, Mix 100%, AutoGain off, manual OutputTrim −6 dB | 23,154 / 23,154 | 0 on all 23 |
| SDK v2, same Style, Drive and Mix, AutoGain on | 23,154 / 23,154 | 0 on all 23 |

The integrated processor’s actual and reported delays also agreed in an independent impulse measurement at all six planned rates. The results were **62** samples at 44.1 and 48 kHz, **110** at 88.2 and 96 kHz, and **205** at 176.4 and 192 kHz. This test exercises the shipping DSP code and real VST3 without a Live audio interface. The Live export comparison covers the 44.1 to 96 kHz pair.

A first-transient waveform difference remains with saturation enabled. The manually trimmed 16-bit render had a maximum direct/SDK difference of 165 quantization steps (approximately −46.0 dBFS) near the first pulse. With AutoGain the peak difference was 111 steps (−49.4 dBFS). Both matched the direct peak timing and the direct maximum output level. Two direct instances with the same settings differed by at most 2 steps. A build that skipped leading silence lost the first pulse and was discarded. The retained build processes the leading blocks.

The 44.1 kHz playback compensation was 62 samples. Both the direct device and the integrated SDK device kept reporting 62 to Live during this export and on return. The SDK processor was reconfigured for the render rate. At 96 kHz the standalone diagnostic produced a pulse exactly 110 samples after the input, matching its SDK latency. At 44.1 and 48 kHz both values were 62. Max’s NonRealTime driver on this machine offers 44.1, 48, 96 and 192 kHz among the planned rates. The independent MaxHostSetup VST3 received 96 kHz, 64 samples and a realtime process mode in a standalone NonRealTime-driver run. This locates the observed issue in the tested Decapitator processing path without attributing a universal sample-rate fault to Max.

To reproduce the comparison, use two parallel rack chains, send an identical impulse train to both, isolate the left/right outputs and render unnormalized stereo PCM. Match all parameters including Mix. Run `python3 tests/max-host/alignment.py "render.wav"`. A missing channel, a missing pulse or a nonzero offset fails the check. For an isolated SDK comparison build `tests/max-host/sdk-latency/build.py` with the VST3 SDK root, Max SDK base root and output directory as arguments. Its `export_device.py` packages a diagnostic device with either startup or continuously updated compensation. Use the ordinary Control device to verify the production path.

### Do two direct Decapitator instances produce the same waveform?

Live 13.0b26 hosted two independent direct VST3 devices on parallel rack chains. Each received the same three-tone signal (87.31, 997.19 and 4831.73 Hz) plus impulses. The export started with signal present. Drive was 6, Mix 100%, AutoGain off and OutputTrim −6 dB. For each style, Live exported eight seconds at 96 kHz in 24-bit PCM with normalization and dither disabled.

| Comparison | Differing samples out of 768,000 | Largest difference |
| --- | ---: | ---: |
| Direct vs direct, styles A, E, N, T and P | 0 in each of five exports | 0 |
| Positive control, direct vs direct, Style A, right trim raised 1 dB | 767,970 | −23.56 dBFS |
| Direct vs macOS v2, Style A | 82,213 | −7.23 dBFS at sample 56 |

In the direct/v2 comparison, the largest difference occurred 0.58 ms into the render. The difference exceeded −40 dBFS only between samples 49 and 100. From one second onward it stayed within one 24-bit step. In a second export, delaying the common input by exactly two seconds put the largest difference at sample 192,056 (−7.23 dBFS). The discrepancy follows the first signal onset. Peak level and isolated impulse positions alone missed it.

With the same delay, adding a common 733 Hz tone at −120 dBFS to the test input reduced the largest residual after the main onset to five 24-bit steps (−124.5 dBFS). The peak over the whole file was −97.4 dBFS during the quiet introduction. The tone was solely a diagnostic stimulus. The comparison points to processing of silence and the first signal block. It does not identify which host or processor operation causes the difference.

The decisive control used **two direct VST3 instances in Live** and an otherwise identical stereo helper before each. For the first two seconds, the left instance received digital silence and the right received the quiet tone. Each helper latched the first nonzero sample of the main signal and from that sample onward passed identical input to the plugins, with the pilot off. This recreated the direct/v2 difference: the peak residual was again 3,647,472 steps (−7.23 dBFS), at exactly sample 192,056. Comparing the two experiments from onset onward, the two silent-intro direct outputs matched bit for bit. The preconditioned direct output stayed within 48 steps (−104.8 dBFS) of the v2 output. Thus input history can reproduce the observed onset discrepancy with direct plugins alone.

An independent SDK check at 48 kHz gave the first direct processor 65,728 extra samples of silence and constructed the second processor 173 ms later. Both then received the same eight seconds of tones. In Style A, the first three seconds had a peak difference of 0.166 full scale (−15.6 dBFS). In the last five seconds the largest difference was 2.98 × 10⁻⁸ (−150.5 dBFS). When both processors first ran three additional seconds of silence, the largest difference over the entire stimulus was 2.98 × 10⁻⁸. Styles E, N, T and P matched exactly over the last five seconds in both tests. These results show that processing history can affect onset in Style A. They give no measurable evidence of ongoing random modulation at the precision of the Live exports. The cause of the wrapper's onset difference remains open.

An eight-second stable Live 12.4.16 music fixture used one second of digital silence followed by synthesized kick, snare and bass. The signal was split between direct and v2 chains at Style A, Drive 6 and Mix 100%. For this comparison the test explicitly moved manual OutputTrim away from and back to −6 dB on both instances after Drive had settled, with AutoGain off. In the 44.1 → 96 kHz export, steady waveforms correlated at a relative offset of 48 samples (wrapper earlier). After aligning them for the waveform comparison, the largest first-onset difference was −18.75 dBFS. From 10 ms after onset until 50 ms it stayed below −68.7 dBFS. From one second after onset to the end it stayed below −136.5 dBFS. A preliminary pass setting all controls together produced a steady 2.30 dB level difference despite matching exposed controls. That difference disappeared after explicitly reapplying manual trim on both paths. The preliminary pass does not isolate which instance held a different effective trim.

To repeat the direct comparison, build the three diagnostic devices with `python3 tests/max-host/decapitator-onset.py build/onset`. Place **Onset source** before a parallel rack. Use **Silent intro** before the direct VST3 in the left chain and **Quiet intro** before the second direct VST3 in the right. Route the left output of each processor to its own channel in the stereo recording. These helpers supply two seconds of introduction at the 96 kHz export rate. Use **Silent intro** in both chains for the equal-input control. Match the settings above, stop transport, then render eight seconds without normalization or dither. Compare the main signal with `python3 tests/max-host/null.py "undithered-stereo.wav" --from-seconds 2`. For the independent different-start-time test use `python3 tests/max-host/sdk-latency/state.py "/path/to/Decapitator.vst3" --staggered`.

### Absolute timing against an unprocessed parallel chain

The current macOS development device reports Decapitator's active latency to the Max patcher during DSP graph setup on the main thread. A deferred callback also publishes changes when main-thread setup is unavailable. Live handles track alignment and monitoring. The device adds no compensating audio delay.

Removing the playback-rate condition allowed the device to report 110 samples during export. When notification was deferred, the first two impulses were still 48 samples late and the following 21 aligned, in each of two Live 13.0b26 exports. Publishing the value during DSP graph setup aligned all 23 impulses in each of two diagnostic exports. The built Control device then aligned all 23 impulses in the original fixture and all 95 in a second export with the first impulse at **sample zero**. Live reported 62 at 44.1 kHz, 110 at the 96 kHz export rate and 62 on return. Each export used a zero-latency parallel chain as its reference.

Live 12.4.16 also played the built Control device in sync with dry across a physical output-rate change from 96 to 44.1 and back to 96 kHz. The reported delay was 110, 62 and 110 samples respectively. All seven observed impulses aligned with the dry signal.

Stable **Live 12.4.16 on macOS** rendered the sample-zero fixture four times, including after the lookup-lifetime and Link to Pre changes. The playback rate was 44.1 kHz and the export rate was 96 kHz. Decapitator at Mix 0% matched the dry channel on all **95 of 95** peaks in each eight-second file, starting at frame 0. Live reported **62 → 110 → 62 samples** across each export. The files contained 768,000 stereo frames, 16-bit PCM, triangular dither, normalization off.

In Live 12.4.16, a recorder after the rack measured actual playback with Decapitator at Mix 0%. At 44.1 kHz both the direct plugin and macOS v2 matched the dry reference. After changing the audio interface to 96 kHz, the reopened direct device still reported 62 samples and each of three impulses arrived 48 samples after dry. The v2 device reported 110 and each impulse aligned exactly with dry. The two paths also differed by 48 samples in a direct comparison. This is specific to the measured loading and rate-change sequence.

In the earlier build, a hardware-rate check held the playback value of 62 during the same export. All 23 wrapper impulses arrived 48 samples after dry (0.5 ms). A direct instance reporting 62 was also 48 samples late on every impulse. A direct instance initialized at 96 kHz and still reporting 110 when the set switched to 44.1 kHz landed exactly on dry when exported at 96 kHz. The comparison against an unprocessed path is therefore necessary in addition to comparing the two plugins.

A separate diagnostic prototype reported a constant 205 samples to Live. Its stereo delay made up the difference between 205 and the physical delay reported by Decapitator at the processing rate. All 23 impulses aligned with dry in the 44.1 to 96 kHz export. SDK measurements verified a physical delay of 205 samples at each of the six rates from 44.1 to 192 kHz. This added 143 samples at 44.1 kHz (3.24 ms) and 95 samples at 96 kHz (0.99 ms) to the monitoring path. The development build uses the plugin's own latency instead.

### Stable Live exports in six plugin modes

With the interface at 96 kHz, Live also exported the following settings at 44.1, 48, 88.2, 96, 176.4 and 192 kHz. A separate pass compared each wrapper with a dry path. For the direct comparison, each pair received the same impulse in the same render. The cross-correlation of the complete transient resolves adjacent peaks of equal height in Spectre Good. Direct and wrapper signals agreed to within two 16-bit steps after alignment in every mode.

| Wrapper and settings | Wrapper compared with direct VST3 |
| --- | --- |
| Oxford, Effect 0%, Band Split off and on | 0 samples at all six export rates |
| Spectre, Mix 0%, Normal/off, Good/on, Best/on (Quality/De-Emphasis) | 0 samples at all six export rates. The modes reported 0, 60 and 64 samples. |
| Decapitator, Mix 0% | 0 samples through 96 kHz. At 176.4 and 192 kHz the wrapper matched dry while the direct VST3 was 95 samples late. Live still reported 110 for the direct instance and 205 for the wrapper. |

At export rates below the 96 kHz interface setting, the DSP observer stayed at 96 kHz and the spacing of the rendered impulses scaled with the file rate. These rows measure the resulting files after sample-rate conversion. The separate 44.1 → 96 kHz sample-zero test above exercises the opposite direction.

To repeat the six-mode analysis, use a stereo rack on each of six tracks, one reference chain left and one test chain right, with the same mono source feeding both. Generate one impulse every 32768 DSP frames per track, in table order **Decapitator, Oxford off, Oxford on, Spectre Normal, Good, Best**, starting at phases 64, 4564, 9064, 13564, 18064 and 22564 respectively. The six amplitudes are 0.04 through 0.24 in steps of 0.04. For Oxford match both plugin gains to 0 dB, Effect to 0%, Curve to 0 and Clip 0 dB on. Export eight seconds at 16-bit PCM, then run `python3 tests/max-host/mode-alignment.py "export.wav"` with NumPy installed. The command returns a failing status for any measured offset, including a stale direct reference.

### Stable Live audio-thread cost

Median microseconds per 64-sample block in Live 12.4.16. Four window medians per cell except for three in the 96 kHz direct Decapitator AutoGain-off cell. The earlier 96 kHz Oxford run used four windows per cell.

| Device and mode | Sample rate | Direct | Released v1.5 | Development v2 |
| --- | ---: | ---: | ---: | ---: |
| Decapitator, AutoGain off | 96 kHz | 91.4 | 118.0 | 98.5 |
| Decapitator, AutoGain on | 96 kHz | 91.6 | 119.5 | 98.0 |
| Spectre, Normal | 96 kHz | 17.5 | 27.5 | 28.5 |
| Spectre, Good | 96 kHz | 79.5 | 87.9 | 88.0 |
| Spectre, Best | 96 kHz | 139.2 | 149.5 | 147.4 |
| Oxford, Band Split off | 44.1 kHz | 20.2 | 65.8 | 57.3 |
| Oxford, Band Split on | 44.1 kHz | 21.5 | 58.5 | 62.3 |
| Oxford, Band Split off | 96 kHz | 18.1 | 46.3 | 51.5 |
| Oxford, Band Split on | 96 kHz | 17.5 | 44.0 | 54.9 |

A rerun with the current build and lookup lifetime change used 44.1 kHz and 64-sample vectors. Oxford measured 70.1 µs with Band Split off and 66.2 µs with it on, against v1.5 at 62.3 and 65.0 µs and the direct VST3 at 27.9 and 29.0 µs. Decapitator measured 135.0 µs with AutoGain off and 138.0 µs with it on, against v1.5 at 140.9 and 136.8 µs and the direct VST3 at 120.0 and 122.4 µs. Both modes of Oxford reported zero latency on all three paths. Both modes of Decapitator reported 62 samples on all three paths. Spectre in Normal / Good / Best measured 45.7 / 99.3 / 163.7 µs in v2, 47.2 / 103.6 / 164.7 µs in v1.5, and 27.2 / 87.5 / 150.9 µs in direct VST3. Each Spectre value represents four measurement windows at 44.1 kHz and 64 samples. These audio-thread measurements exclude a separate idle-memory allocation test.

### Recall, undo and metering

Live saved Decapitator during rapid Drive/Tone edits while the VST3 bank still contained older data. In the macOS SDK device, Live reopened at Drive 8.10000038 and Tone +2.5. The SDK controller read back Drive 8.1 and Tone +2.5. The stored AutoGain reference also changed in the saved Set from 1.36 to 1.81. Live marked that auxiliary value as stored and excluded it from Undo. At 48 kHz, the production SDK processor restored four cases from an older bank (AutoGain on, a later Drive edit with AutoGain off, Punish, and a manual trim with AutoGain off). A fifth case restored a manual OutputTrim with AutoGain on from the latest bank. The maximum level difference across these five cases was 0.000222 dB. The largest relative RMS residual was 0.0000258. Reproduce the six-rate impulse and five recall cases with `python3 tests/max-host/sdk-latency/state.py "/path/to/Decapitator.vst3"`.

An Oxford mouse drag exposed an extra generic device Undo step when the underlying Max VST host had parameter mode disabled. With its internal blob explicitly hidden, a short physical drag (Effect 23 to 32.12896) restored 23 on Undo and 32.12896 on Redo. A longer simulated drag also split into intermediate values on a minimal Max slider. In Spectre one XY drag changed 632.5 Hz and 0 dB to 1296.43 Hz and +4.73 dB. One Undo restored both axes, the next reached an earlier track rename, and two Redos recovered the edited endpoint. A separate single click on Oxford Effect in stable Live changed it from 0% to 50%. Two Undos restored 0% and the previous track name. Two Redos recovered the renamed track and 50%. Live API tests on all three portable devices reached a separate earlier track rename and the final edited parameter in both directions. An instrumented Oxford test session once stopped in Max’s VST processing during load. Cold-load and Retry stability remain under observation.

In Live 12.4.16 an instrumented Decapitator panel invoked its ordinary click, drag and release handlers with 60 increments over roughly 1.5 seconds. Drive moved from 2.30 to 6.9154. Successive Undos reached 6.8385 and 6.7615, and both Redos recovered the edited endpoint. This reproduces multiple Undo entries for one sequence of panel callbacks. A subsequent test sent mouse input to the packaged devices in stable Live 12.4.16. A Decapitator Drive drag moved 2.30 to 0.76154 and an Oxford Effect drag moved 0% to 58.33333%. In each case one Undo restored the starting value, a second Undo reached an earlier track rename, and two Redos recovered the rename and the final value respectively. These input tests and the Spectre XY test above meet the one-step criterion for the gestures exercised. The timed callback sequence exercises a different input path. In Live’s MIDI Map Mode the outer Pre and Post Gain dials showed the mapping overlay. Decapitator’s painted Drive control had no mapping target on the faceplate. Oxford’s Effect and Curve controls showed mapping targets on the panel. This observation covers target selection, not receiving a hardware CC.

LUFS, RMS and sample peak all detected reducing output amplitude by half (6.0206 dB). The largest steady-state reference error at 44.1 kHz/64 samples was 0.00000011 dB. After plugin, gain or DSP changes the UI rejects old meter reports until a complete new window settles. In the earlier linked-knob implementation, Live arrangement envelopes for Oxford Pre +6 dB and Post +3 dB produced Post +3 dB in both envelope orders. With only Pre automated, Post reached −6 dB. In that implementation on stable Live 12, a manual linked Oxford Pre change from 0 to +1 dB moved Post to −1 dB. Undo restored Post alone. A second Undo left Pre at 0 and Post at +1 dB and cleared Redo. The vendor-editor checks below exercise this with the v2 controls.

Closing a vendor editor now invalidates Gain Match for all three wrappers. A preset may change internal processing without reporting an exposed parameter. The Spectre controller regression checks all three match buttons with a queued pre-close packet, then checks that a fresh settled packet allows a 6 dB correction. The shipping Gen meter passed the 40 ms delayed-readback audio test in the Max bundled with Live 12 at 44.1 kHz and a 64-sample vector (maximum steady-state error 0.000000107 dB). The native Decapitator host now drains pending parameter notifications before telling the wrapper that the editor has closed. In stable Live 12.4.16 on macOS, Drive started at 2.3 and was raised in the Soundtoys editor. Closing the editor after the last drag and immediately saving wrote 6.5999999 to the Live Set’s Drive parameter. After switching to an empty Set and reopening the saved Set, the wrapper dial retained its pre-unload position and the reopened Soundtoys dial pointed between 6 and 7.

A scratch Oxford device made the Post dial stored-only and used Max's assign message for compensation. This restored the linked Pre gesture in one Undo and preserved Redo. After a manual Post edit starting from −1 dB, Undo restored the last stored value of 0 dB. The v2 devices instead apply the inverse Pre value directly to the output gain and show it separately as Offset. The controller never writes that derived value to Live’s Post Gain parameter. [Max live.dial reference](https://docs.cycling74.com/reference/live.dial/)

With the production **Link to Pre** device in Live 12.4.16, enabling the link and raising Oxford Pre to +1 dB left Post at 0 dB and the readout at −1 dB. One Undo reversed Pre, a second reversed the checkbox, and two Redos recovered both. A later manual edit of Post from 0 to +1 dB had its own single Undo and Redo. After saving, opening a different Set and reopening the Oxford Set, the panel again showed Pre +1, Post +1, Link on and Offset −1 dB.

A separate 96 kHz stereo export used a dry reference and Decapitator at Mix 0%, with the link enabled throughout. Four successive Pre/Post automation pairs (in dB) were 0/0, +6/+2, −24/+24 and +24/−24. The median right/left impulse ratios in the settled part of each interval were +0.005, +2.000, +23.998 and −23.998 dB. This verifies the audio sum including both endpoints where the output stage applies ±48 dB. Five impulses per interval were measured in 16-bit PCM with triangular dither.

Two separate Decapitator instances in Live 12.4.16 produced identical 32-bit float samples before and after reopening an unedited saved Set. One used manual OutputTrim and the other had AutoGain on. The follow-up changed Drive and manual OutputTrim on the first instance and Tone and Drive on the AutoGain instance through Live's parameter API. Live wrote the Set about 18 ms after the probe logged the edits. The saved parameters contained Drive 4.7 and OutputTrim −5.5 on the first instance and Drive 8.8 and Tone +2.5 on the second. After reopening, the manual instance's output level changed by 0.000024 dB. The AutoGain instance was **3.50 dB louder** in the same 96 kHz export with the same visible settings. Live had saved the new Drive together with the previous manual trim marker. The new controller restores the Soundtoys bank, applies the saved AutoGain setting and reconciles Drive and Punish. When AutoGain is on, it skips the saved OutputTrim regardless of the trim marker. Reopening the same failing Set with the updated wrapper reproduced all 768,000 stereo frames of the pre-close render exactly. A separate two-instance round trip changed the manual trim on the AutoGain-on track to −7.25 dB after setting Drive to 8.8, allowed the delayed bank capture to complete, then saved, unloaded and reopened. Both tracks matched their pre-close renders sample for sample in 32-bit float at 96 kHz. The manual trim capture is scheduled 150 ms after the last edit. In a separate real save approximately 20 ms after a final manual edit to −7.25 dB with AutoGain on, Live saved the previous VST3 bank byte for byte. The new manual trim was present in the Live parameter list, but the reloaded output was 6.80 dB quieter. An experimental immediate bank request inline with the trim notification also reopened 6.80 dB quieter, even though its bank had changed. That experiment was excluded from the development device. Saving before the manual trim capture completes with AutoGain enabled is an accepted v2 limitation. The observed 20 ms is one measured interval.

Spectre restored three simultaneous instances after Live 12.4.16 saved and reopened the Set. Normal/off, Good/on and Best/on again reported 0, 60 and 64 samples. A second Set used test devices that substituted an unavailable name at Max's lookup boundary. Live displayed one English warning with all three track names. After saving and reopening while unavailable, 71 dry impulses passed with a maximum two-step difference between 16-bit dithered channels. The ordinary Retry handler then looked up the licensed Spectre VST3 for each instance. All three reached ready with the same saved token and their own controls. At 96 kHz their median impulse waveforms matched the reopened healthy instances within one 16-bit step. A follow-up physically moved the installed Spectre VST3 out of the system VST3 folder, saved the test Set in Live 12.4.16, and reopened it while the bundle was absent. On each opening one English warning listed all three tracks. During the outage the wrapper output matched the dry reference on all 768,000 frames of the 96 kHz float export. After returning the same bundle to its original path, a test hook invoked the production Retry action once per instance. All three recovered in the open Set with their saved banks and parameter values and settled at 0, 60 and 64 samples. The recovered stereo export matched a fresh healthy opening of the same Set sample for sample. This covers physical removal and replacement at the system path. In a separate test the same bundle was moved outside both standard VST3 directories and selected through Live’s VST3 custom-folder setting. Live 12.4.16’s scanner logged Spectre at the new path. All three wrappers reported a loading error both at startup and after Retry. Their eight-second 96 kHz stereo float export matched the missing-plugin dry reference bit for bit. Restoring the original bundle and the original Live folder setting recovered all three wrappers on reopening. Live-only custom-folder discovery is a confirmed limitation of the current Spectre wrapper on this setup. Running the vendor installer remains untested.

During a warm Set switch, Live stalled while Max was freeing a VST instance. The adapter now reuses a matching Max lookup on initial load. After the lifetime change, Live loaded a mixed v1.5/v2 Set, switched to the six direct/wrapper pairs, and returned to the mixed Set. Two openings of the saved mixed Set preserved the old and new values independently (Decapitator Drive 0 and 7.3, Oxford Effect 0 and 77, Spectre Good/on and Best/on). The initial CPU table predates this change. The isolated lookup measurements below quantify its idle cost.

The package and controller checks cover archives for all three products, 39 Spectre parameter round trips, a 300,000-byte VST3 component chunk, reported capture failures, a shared multi-product warning and per-instance Retry. New Spectre instances start with Good quality and De-Emphasis enabled. The Windows x64 suite remains open.

### Follow-up in stable Live 12.4.16 on macOS

- **Set switching and Retry.** After starting Live, we opened the mixed-generation Set, switched to the direct/wrapper comparison, returned to the mixed Set and reopened the comparison. Further switches loaded the single-device, automation and vendor-editor Sets. Live remained responsive. In a new three-instance Spectre fixture with a deliberate lookup failure, one English warning named all three tracks. Enabling discovery and invoking each production Retry handler took each instance from load error to ready. The earlier physical removal and replacement test covers the recovered audio.
- **MIDI and manual Undo.** The six Decapitator dials and the three dials on the current Spectre inspector page now expose their existing Live parameters on the panel. In Live's MIDI Map Mode a virtual CoreMIDI source learned Decapitator Drive (CC 71), Spectre Band 3 Gain (CC 72), and Oxford Effect (CC 73). After leaving Map Mode, sending 127 reached 10, +12 dB and 100% respectively. A separate mouse drag on the new Decapitator Drive went from 2.30 to 5.449606. Undo restored 2.30, the next Undo reached the earlier track rename, and two Redos recovered the rename and the final value. Individual MIDI messages were sent separately from the mouse test.
- **Automation and history.** Each fixture started with a track rename already undone and available to redo. Arrangement playback moved Decapitator Drive between 0 and 8, Oxford Effect between 0 and 80%, and Spectre Band 3 Gain between 0 and +10 dB. In all three, Live still reported an empty Undo stack and an available Redo after playback. Redo recovered the track rename. A separate Decapitator run exercised the outer Pre/Post automation envelopes, including Pre at both ±24 dB.
- **Gain Match after a vendor edit.** While the transport ran, we edited Drive in Soundtoys (6.0 to 9.5) and reduced the vendor output by 6 dB separately in Sonnox and Wavesfactory. A test hook closed each editor through the wrapper and invoked the three normal match handlers immediately after its close notification. All three handlers left Post Gain alone. A fresh window then enabled the three metrics. With Oxford and Spectre the preset wrapper Post was −6 dB. All three fresh metrics measured the resulting 12 dB difference and LUFS Gain Match set Post to +6 dB. With Decapitator the fresh LUFS difference was −17.1495 dB and Gain Match set Post to −17.15 dB.
- **Oxford switch names.** On a fresh insert, the old live.text switches returned val1/val2 through Live's device parameter API even with Off/On in the archive. Replacing them with live.toggle kept the existing painted buttons and parameter names. A fresh insert of the rebuilt device returned Off/On for both endpoints of Band Split, Clip 0 dB and Effect In. This verifies the Live parameter strings available to controllers. A physical controller display was not connected for this check.
- **Decapitator lookup footprint.** In the standalone Max bundled with Live, five unconnected lookup hosts were created empty, with DSP off. After 75 seconds for startup to settle, Max loaded Decapitator by name into one additional host every 8.5 seconds and disabled that host. The resident process size at zero through five loaded lookups was 274.7, 350.1, 371.1, 392.5, 413.9 and 435.3 MiB. Each additional lookup after the first cost about 21 MiB. The process used about 1.5% of one CPU core before loading and 2.7% with five disabled lookups in this short run. The first-load figure includes shared plugin initialization. The audio-thread benchmark above measures active processing separately.

### Spectre 2.0-b3 compact view

On 9 December 2026, Live 12.4.16 on macOS loaded the frozen Spectre test device. A fresh instance opened at 224 px. Expand and a click on the graph opened the 948 px editor. Collapse above Pre Gain returned to the overview. Clicking the compact logo opened the Spectre VST3 window. A saved copy reopened in the expanded view.

The audio comparison used Spectre 1.5.6 at 96 kHz, with a 64-sample measurement vector and a 256-sample hardware buffer. The timing probes bracketed either the direct VST3 or the wrapper on the same track. The table gives the median of three runs in microseconds per vector, including probe overhead. The audio comparison preceded the final change to the Collapse button. The signal path was unchanged.

| Quality | Direct VST3 (µs) | Wrapper (µs) | Reported latency, both (samples) |
| --- | ---: | ---: | ---: |
| Normal (1×) | 17.1 | 27.4 | 0 |
| Good (4×) | 71.9 | 85.0 | 60 |
| Best (16×) | 141.8 | 148.3 | 64 |

### Spectre 2.0-b5 without an audio device

On 9 December 2026 in Live 12.4.16 on macOS, both Core Audio device selectors were set to **No Device**. A minimal Max for Live device hosting Wavesfactory Spectre 1.5.6 in `vst~` opened the vendor editor, read back a changed VST parameter and wrote a VST3 preset. In the 2.0-b4 wrapper, startup reached the host's load handler and then stalled before the scheduled plugin check.

The frozen 2.0-b5 wrapper opened the vendor editor with the audio devices still disconnected in Live. A drag in the vendor editor changed band 3 from 632.5 Hz and 0.00 dB to 749.7 Hz and +5.73 dB. The Set was saved with the editor still open. The saved Live parameters held 749.680481 Hz and +5.72785378 dB. Opening a separate copy of the saved Set and reopening the vendor editor showed 749.7 Hz and +5.73 dB again, with both audio device selectors still set to **No Device**.

After restoring the Fireface UFX III for input and output, the same b5 device and the direct VST3 processed the test signal at 96 kHz with a 256-sample hardware buffer. Times are the median of three runs in microseconds per 64-sample vector, including probe overhead.

| Spectre quality | Direct VST3 (µs) | Wrapper b5 (µs) | Reported latency, both (samples) |
| --- | ---: | ---: | ---: |
| Normal (1×) | 15.0 | 26.5 | 0 |
| Good (4×) | 73.4 | 82.5 | 60 |
| Best (16×) | 135.3 | 143.7 | 64 |

### Oxford Inflator and Decapitator 2.0-b3 without an audio device

Tested in Live 12.4.16 on macOS with the Core Audio input and output both set to **No Device**. A cold open of a Set with either 2.0-b2 wrapper reproduced the persistent **Looking for VST3** overlay. The tests below used a separate Live 12 session. No change was made to the user's Live 13 session.

- **Oxford Inflator.** On b3, the Sonnox VST3 editor opened from Device View. Two edits changed Effect from 0% to 55.1% and Curve from 0 to −15.3. The Set was saved while the editor was open. Live stored 55.1020393 and −15.3061209 for the two parameters. Reopening a copy of the Set and opening the Sonnox editor again recovered both values with the audio engine still off.
- **All four Sonnox faders.** An additional run on the delivered device tested the Live parameter names Input and Output. The saved Set stored Input Gain 2.93877602 dB, Effect 27.7841988%, Curve −15.3061209, Output Gain −1.19387805 dB and Band Split on. The reopened Sonnox window displayed 2.94 dB, 27.8%, −15.3 and −1.19 dB, with Band Split lit.
- **Decapitator.** The macOS b3 device resolved the plugin through Max and opened the Soundtoys editor in its embedded SDK host. A knob drag changed Drive from 0 to 3.4, and clicking E changed the style from A to E. AutoGain was enabled. Saving with the editor open stored Drive 3.4000001 and Style 1 in the Set. After reopening a copy, the Soundtoys editor displayed the edited Drive position and E selected, still with no audio device.
- **Decapitator in the alternative vst~ host on macOS.** With no audio device, Soundtoys restored a saved bank while Max still returned its last diagnostic parameter value. The component bytes in a fresh VST3 export matched the saved component exactly. The alternative host now checks the exported component and any saved controller data and falls back to the existing parameter probe if they differ. A Set saved with Drive 2.9 and Style N reopened with the edited Drive and N selected in the Soundtoys editor. A subsequent edit from N to P was saved with the editor open and a separate copy reopened with P selected. This comparison build was exercised on macOS only.

With the Fireface UFX III restored for both input and output, a muted test Set measured audio-thread CPU time at 96 kHz and a hardware buffer of 256 samples. The table shows the median of three runs in microseconds per 64-sample vector, including probe overhead. Oxford used Sonnox 4.04.0 and Decapitator used Soundtoys 5.5.5. The Oxford timing preceded the final fix for the Live names of the two gain faders. The additional Decapitator preset check applies only to the alternative host. Neither change affects the measured audio paths.

| Device and mode | Direct VST3 (µs) | Wrapper b3 (µs) | Reported latency, both (samples) |
| --- | ---: | ---: | ---: |
| Oxford, Band Split off | 14.7 | 36.1 | 0 |
| Oxford, Band Split on | 14.8 | 35.0 | 0 |
| Decapitator, AutoGain off | 88.5 | 97.8 | 110 |
| Decapitator, AutoGain on | 90.8 | 97.5 | 110 |

### Oxford Inflator 2.0-b4 compact view

Tested with the frozen Oxford device in Live 12.4.16 on macOS and Sonnox Oxford Inflator 4.04. A fresh instance opened at 656 px. Collapse above Pre Gain reduced it to 224 px. The compact panel showed the four parameter values, triangle markers, three switch states, and wrapper Pre and Post Gain. Clicking the wordmark opened the Sonnox editor. Changing Band Split in that editor updated the compact indicator. Clicking the Curve marker reopened the full panel with the same Curve and Effect settings. A separate copy of the Set saved in compact view reopened at 224 px with the same indicators and trims (Pre +7.6 dB, Post −3.0 dB).

![Oxford compact panel in Live Device View](../../docs/images/oxford-compact.png)

Loading the delivered .amxd into a separate test Set with an empty audio track also produced the expanded view. After collapsing, the Expand button reopened the full panel, and a drag starting on the compact Output marker left all four parameter values unchanged.

The same Live 12 session ran a muted serial comparison at 96 kHz with the 256-sample hardware buffer. Each row gives the median of three timing runs, in microseconds per 64-sample vector including probe overhead. Each layout was compared with the direct VST3 in the same Set. Both devices reported zero samples of latency in every run.

| Wrapper view | Band Split | Direct VST3 (µs) | Wrapper b4 (µs) |
| --- | --- | ---: | ---: |
| Expanded | Off | 17.0 | 35.2 |
| Expanded | On | 15.3 | 35.8 |
| Compact | Off | 14.4 | 35.2 |
| Compact | On | 14.5 | 36.5 |

### Decapitator and Spectre 2.0-b4 rack mappings

On 9 December 2026, Live 13.0b30 on macOS listed six separate Decapitator rack assignments in Macro Mappings. The targets were Punish, Thump, High Cut Slope, AutoGain, Style and Delta Listen. Style mapped as one control. The first mapping run showed a generic Delta value label. Both devices now specify Off and On explicitly. Live listed Delta Listen last for both devices after the update.

In Spectre, a rack mapped Band 3 On, Band 3 Color, Band 3 Processing and Delta Listen. Increasing the Color macro from 0 to 8 changed the parameter from Solid to Warm. Delta Listen displayed Off. A test copy that selected the Global inspector at startup mapped De-Emphasis, Quality and Mode to three separate macros. The automated controller tests cover all five bands, the Global page, compact view, hidden parameters and reapplying Delta after loading. The rack tests used Live's UI, with no external MIDI controller. A full save and reopen of the mapped racks in Live 12 remains untested.

The muted serial comparison used the final devices with Soundtoys Decapitator 5.5.5.19885 and Wavesfactory Spectre 1.5.6. Live used the MacBook Pro output at 96 kHz with a 256-sample buffer. Times are medians of three runs in microseconds per 64-sample vector, including probe overhead. Both paths reported the latency shown in every run.

| Device | Setting | Direct VST3 (µs) | Wrapper (µs) | Latency (samples) |
| --- | --- | ---: | ---: | ---: |
| Decapitator | AutoGain off | 83.1 | 92.9 | 110 |
| Decapitator | AutoGain on | 83.6 | 92.7 | 110 |
| Spectre | Normal | 20.3 | 32.2 | 0 |
| Spectre | Good | 76.9 | 83.4 | 60 |
| Spectre | Best | 135.5 | 142.9 | 64 |

### 2.0-b5 release candidate

Tested on 10 December 2026 in Live 12.4.16 on macOS with Max 9.1.5. This is the build that follows the released 2.0-b4. The earlier section titled *Spectre 2.0-b5 without an audio device* describes an unreleased test build with the same label.

**Changes.**
- The Gain Match click targets in Oxford and Decapitator now cover the buttons the meter draws. They were 13.5 px to the right.
- Oxford and Spectre declare Live 12.0 and Max 9.0.0. Decapitator declares Live 12.4 and Max 9.1.4, because its trim source parameter uses the Visible parameter mode introduced in Live 12.4.
- Oxford and Spectre are marked for all platforms. The macOS Decapitator build, which embeds a macOS external, is marked Mac only. Spectre had been marked Mac only since its first version.
- The warning overlay has the same width in patching and presentation.
- A saved plug-in state larger than one Max symbol (32,767 characters, about 24 KB of preset data) is rejected with an English warning, and the previous snapshot is kept. This applies to both the `vst~` path and the native Decapitator host.
- When the vendor editor changes a parameter that Live reports as not enabled (`is_enabled = 0`, as for a Rack Macro), the wrapper returns the plug-in and its own control to Live's value instead of leaving the plug-in at the vendor value.

**Results.** All three devices loaded together without version or platform warnings and showed 2.0-b5. Gain Match changed Post Gain from the left edge of each button. In an Oxford test copy, a 24,567-byte preset was stored and a 24,568-byte preset produced the size warning with the previous snapshot unchanged. The native Decapitator guard was not exercised with an oversized Soundtoys state.

With a Rack Macro at 4/127, the steady output after a vendor-editor click or drag returned to the level before the edit on Oxford Effect, Decapitator Drive and Spectre Band 3 Gain. Previously Spectre had played 5.3 dB louder at save time than after reopening. In b5 the saved and reopened Spectre Sets matched at −24.1 dBFS. Oxford also passed with the audio engine off. During a drag the vendor value is audible until the wrapper returns it, up to 4.2 dB on Decapitator, and the Soundtoys knob can keep showing the dragged position. [Retest](b5-live-retest.md)

**Comparison with the released b4.** Both builds were tested in separate Live processes, with the same VST3s inserted directly in Live as reference. b4 matched b5 on both open findings. [Comparison](b4-b5-live-comparison.md)

| Finding | b4 and b5 wrappers | VST3 directly in Live |
| --- | --- | --- |
| Opening the vendor editor during automation playback | Oxford and Spectre overrode the envelope. For Spectre, Re-Enable Automation held only after closing the editor. Decapitator kept the envelope. | All three kept the envelope. |
| Dragging an automated control in the vendor editor | Overrode the envelope. | Overrode the envelope. |
| Undo after one vendor-editor drag | Oxford and Spectre did not return to the start value and lost Redo. The Undo menu mostly listed Change in the device. Decapitator took 20–21 Undos. | Oxford and Spectre took one Undo and one Redo. Decapitator took 15 Undos, alternating Drive and OutputTrim. |

These are recorded as known limitations of 2.0-b5. Rack Macro behavior was not compared, because b4 is known to leave the plug-in at the vendor value. Earlier records of Live 13 beta terminating while loading the native Decapitator external did not reproduce after a fresh start, including after loading the b4 Decapitator in the same process. QA handovers: [b5](b5-qa-handover.md), [b4 comparison](b4-comparison-handover.md). First run: [b5 Live test](b5-live-qa.md).
