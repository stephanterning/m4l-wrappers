# Studer A800 Wrapper V2

[Download v2.0 on Gumroad](https://stephanterning.gumroad.com/l/m4l-studer-a800-wrapper) · [Community listing on maxforlive.com](https://maxforlive.com/library/device.php?id=18047) · [Buy Studer A800 VST3 at Universal Audio](https://www.uaudio.com/products/studer-a800-tape-recorder) · [b8 Delta tests](../tests/portable/delta-live12.md) · [b7 Live 12 QA report](../tests/portable/studer-final-live12.md)

Install a licensed copy of the native **UADx Studer A800 Tape Recorder** VST3. The UAD-2 DSP edition is incompatible. Unzip the download and drag `Studer A800 Wrapper V2.amxd` onto an audio track in Live 12.4 or later with Max for Live. Version 2.0 was tested on macOS. Windows verification is pending.

For consistent timing, use the same sample rate for production and export. See [Technical notes](technical-notes.md#sample-rate-and-export).

![Studer A800 Wrapper V2 v2.0-b7 in Repro mode with the red GP9 reel, 15 IPS and matched input and output at −20.7 LUFS](images/studer.png)

See the [Universal Audio manual](https://help.uaudio.com/hc/en-us/articles/4419513099156-Studer-A800-Multichannel-Tape-Recorder-Manual) for the tape machine controls or [build the wrapper from source](../README.md#build-from-source) with `python3 build.py studer`.

## Views

- **Primary** opens on a new instance. Choose Thru, Input, Sync or Repro at left. Drag Tape, Cal, Input, IPS and Output vertically. The reel changes with tape stock. It rotates counterclockwise during playback, at relative speeds of 1, 2 and 4 for 7.5, 15 and 30 IPS. Stopping Live pauses the reel at its current angle.
- **Secondary** opens to the right when you click Secondary or the Studer badge. Click again to close it. Hidden controls continue to follow the plug-in.
- **Collapse** shows a read-only miniature with the same four path buttons, five knobs and selected reel. The reel is stationary in this view. Click the overview or Expand to return to the previous view. The Set stores the view independently of plug-in settings.

Power off, Master Bypass, Thru or IPS Off stops the reel and displays BYPASSED. Stopping the transport alone keeps the signal path and bypass display unchanged. The shared gain stages remain active. At 30 IPS the EQ is AES. The two buttons still select 60 Hz (NAB) or 50 Hz (CCIR) hum.

## Controls and recall

All 17 controls remain editable. **Eleven support Live automation and Rack Macros.** The six calibration trims in Secondary are HF Record, Bias, Sync HF/LF and Repro HF/LF. Adjust them on the wrapper or in the UADx editor. They have no individual automation lanes or Macro mappings. Existing mappings to these trims in earlier development Sets cannot carry over. Keep a copy of those Sets and verify manual trim settings when updating.

During a drag, the panel and audio processor follow every change. One Max `mousefilter` per instance passes the final trim value to storage on release. The other controls use the shared V2 path. No gesture timer or separate Undo history is needed.

Live stores a list of manual overrides. The wrapper associates each list with a calibration revision. A new calibration advances the revision without adding an Undo step for the six automatic values. On recall, the wrapper sets the selectors first, then applies the current overrides. With Auto Cal off, it first recreates the calibration from the tape, IPS and EQ in use when Auto Cal was switched off. The selected tape can therefore differ from the calibration source.

With Auto Cal on, one Undo returns to the previous tape and UADx recalibrates it. This matches [UADx running directly as a VST3 in Live 12](../tests/portable/studer-undo-comparison.md).

## Calibration

UADx performs Auto Cal. The wrapper keeps the six trim controls in Secondary synchronized even when the drawer is closed. How the change reaches UADx matters.

- Changing tape in the UADx editor reports the new trims to the wrapper. At 15 IPS and NAB, a change from 456 to GP9 moved Bias from 10.18 V to 11.36 V.
- Changing the configured **Tape Type** parameter in Live 12 also recalibrated the processor, but the reported Bias stayed at 10.18 V. The direct VST3 and a wrapper with readback disabled both showed the old value after 10 seconds. Changing **IPS** to 30 and waiting another 10 seconds left both at 10.18 V. Repeated `vst~ get` queries agreed. The actual 30 IPS setting was 12.72 V. These measurements apply to UADx 1.5.21.

Each track loads one audio instance. When Auto Cal is on, a change from Live to Tape Type, IPS or Emphasis EQ can request a read. Enabling Auto Cal also requests one. A Cal Level change alone left a manual 7.75 V Bias intact and needs no read. Opening a Set also requests a read to populate the automatic values.

The [optional reader](../host/processor-readback.js) waits for a 100 ms pause in selector changes. This combines rapid changes and gives UADx time to update its export. In a [Live 12 automation test](../tests/portable/studer-live12-qa.md#behövs-100-ms), scheduling the read on the next low-priority turn gave correct trims for 8 of 24 changes. An audio pulse gave 15 of 24. The current procedure gave 24 of 24. These results do not establish a guaranteed completion time. The first requester loads one additional UADx instance with processing disabled and no audio connections. All Studer tracks share it until it unloads after 10 seconds of inactivity. The reader uses [Max's documented VST3 messages](https://docs.cycling74.com/reference/vst~/) to load the requesting track's temporary export. Both plug-ins must pass the same class ID check. The playing instance never reloads. Each track clears its own file after the reply or timeout.

The UADx editor can report trims before the selector that caused them. The controller displays the values immediately and waits one Max low-priority turn before storing any manual edits. A recalibration in the same group cancels that storage. The grouping relies on observed UADx 1.5.21 behavior. Newer setups supersede pending requests. Manual edits made after the setup change take precedence. Switching Auto Cal off discards outstanding results. A missing reader, incomplete result or mismatched setup triggers up to two retries. A persistent failure is reported in the Max console.

## Verification

The [final Live 12 test](../tests/portable/studer-final-live12.md) confirmed one Undo step per mouse drag on each of the six trims in the packaged device. All 48 trim readings across eight tracks matched after restarting Live and again after saving immediately following a group tape change. A separate instrumented copy received 24 values during one mouse press and stored just the final value.

The [calibration test of the same build](../tests/portable/studer-trim-release-live12.md) checked all 24 tape, speed and EQ combinations. All 144 trim readings matched the reference within 0.00001.

For background, see the [original Undo issue](../tests/portable/studer-live12-qa.md), [full plug-in state experiment](../tests/portable/studer-state-b-live12.md) and [comparison with direct VST3](../tests/portable/studer-undo-comparison.md). The following measurements predate the change to eleven mapped controls.

### Auto Cal and views

Tested on macOS with Live 12.4.17 Suite and Live 13.0b30, UADx 1.5.21 at 96 kHz.

- On each host, the test changed Live parameters across four stocks, three running speeds and both Emphasis switch positions at +6 dB. All six Live trim values matched the panel values within 0.00001 in displayed units. Live 12 and 13 returned identical results for all 24 combinations. At 30 IPS the switch labels in the [recorded values](../tests/portable/studer-autocal.tsv) identify the switch position. The EQ curve is AES.
- The GP9 checks matched values reported independently by the original UADx editor. A mouse drag in Live 12 showed HF Record 2.20 and Bias 11.36 V at 15 IPS with NAB. At 30 IPS these were 0.55 and 12.72 V. Both LF values changed from 8.80 to 9.50.
- With Auto Cal off, a manual 7.75 V Bias survived a tape change. Re-enabling Auto Cal with 250 at 15 IPS returned 11.48 V. Rapid changes and a manual return to the previous Bias were also exercised.
- Live 12 opened at 400 px center width, expanded to 800 px, collapsed to 224 px total and expanded back to 800 px. Reopening the compact Set restored all 17 Live parameters, including GP9, 30 IPS, +9 dB, Auto Cal on and Bias 12.72 V, and remembered Secondary. A separate Auto Cal off recall kept 7.75 V.
- Max rendered the four reel designs at different angles and verified the control bounds. Live 12 confirmed the rotating reel stays round. A second run logged three play/stop cycles with 113 counterclockwise advances and no change of angle during pauses.

### Multiple tracks

The test changed tape, speed and EQ together four times per track, with different combinations across tracks. It checked the six Live trims against the [24 reference combinations](../tests/portable/studer-autocal.tsv). In each run the first three batches shared a single reader. The last batch followed an idle unload and loaded one new reader. No reader remained loaded after the final idle period.

| Host | Tracks | Correct updates | Last reply with reader loaded | Last reply including load |
| --- | ---: | ---: | ---: | ---: |
| Live 12.4.17 | 8 | 32/32 | 154–158 ms | 287–393 ms |
| Live 12.4.17 | 16 | 64/64 | 197–205 ms | 334–681 ms |
| Live 13.0b30 | 16 | 64/64 | 201–205 ms | 339–642 ms |

In an additional Live 12 test, the track hosting the active reader was deleted. All seven remaining tracks reported the correct trims at the first check 707 ms after the next batch began.

Times run from the start of the batch to the final readback reply. They include the 100 ms wait. Loading and unloading can briefly affect interface responsiveness. In the [16-track Live 12 test](../tests/portable/studer-batches.tsv), two tracks still had pending replies when first sampled at 658 ms. All six trims on all tracks matched at the final check in each batch. These timings describe parameter updates. The reader adds no extra audio path.

### Memory in Live 12

[A separate comparison of all five wrappers](../tests/portable/v2-memory-live12.md) measured 22.58 MiB extra per Studer track. Removing the empty reader slot showed no clear saving. A diagnostic copy without the embedded meter used about 8 MiB less per track and lost Gain Match. All five wrappers retain the meter.

[Six fresh Live launches](../tests/portable/studer-memory.tsv) compared 16 stereo tracks during playback at 96 kHz with a 512-sample buffer. The mean process footprint was 1,173.64 MiB with the test sources alone, 1,468.21 MiB with direct UADx and 1,867.34 MiB with the wrappers. The wrapper difference was **399.13 MiB across 16 tracks**, or 24.95 MiB per track on average, with the reader unloaded. This average includes shared costs.

In a [separate instrumented run](../tests/portable/studer-reader-memory.tsv) with the same number of tracks, three Auto Cal batches each loaded one reader and unloaded it after inactivity. The highest sampled process footprint rose by 4.03, 0.31 and 0.41 MiB above the respective pre-change baselines. This includes all work in Live during each batch. The process retained memory after unloading, so these changes do not isolate the reader's allocation.

### Stereo audio and processing time

[Raw measurements](../tests/portable/studer-performance.tsv) cover 12 passes per variant in rotating order on one track. Settings were 96 kHz, Repro, 456, +6 dB, 15 IPS, NAB, Auto Cal on, noise off and unity gain. The table gives median audio-thread time in microseconds per measurement of the test chain during steady playback. Max used a 64-sample signal vector in both hosts. Live used different audio buffers, so compare variants within each row.

| Host | Live buffer | Direct VST3 | Earlier build | Shared reader | Shared reader vs direct |
| --- | ---: | ---: | ---: | ---: | ---: |
| Live 12.4.17 | 512 samples | 102.17 µs | 149.85 µs | 145.96 µs | +42.9% |
| Live 13.0b30 | 256 samples | 67.54 µs | 92.25 µs | 90.46 µs | +33.9% |

The earlier build kept a disabled reader per wrapper. The shared-reader build also reduces delay buffers from five to three, omits the audio-start detector on devices without AutoGain, and avoids redundant display updates. It measured faster in 11 of 12 passes on each host. The median reduction was 2.6% in Live 12 and 1.9% in Live 13. The measurements exclude loading, calibration and UI work. Percentages describe relative chain times and cannot be added to Live's CPU meter.

All variants reported 118 samples of latency. The shared-reader build and direct VST3 aligned at zero offset on both channels. The largest absolute sample difference was 0.00000453 in Live 12 and 0.00000464 in Live 13. In a separate Live 12 run, routing audio straight through the wrapper's `vst~` with the gain stages and meter removed still took 134.52 µs against 111.08 µs for direct VST3. Removing the meter alone gave inconsistent results. There is no clear case for dropping the meters or Secondary.

Earlier four-pair measurements are available for [Live 12](../tests/portable/studer-live12.tsv) and [Live 13 Beta](../tests/portable/studer-live13.tsv). See the [silent alignment probe](../tests/portable/gain.md) for the shared signal path.
