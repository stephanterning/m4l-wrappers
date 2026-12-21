# Stereo gain regression probe

Run this from the repository root with Python 3 and a local Max 9 audio engine. Supply the path to the Max executable, including the executable inside the application bundle on macOS.

```sh
python3 tests/portable/gain.py "/Applications/Max.app/Contents/MacOS/Max"
```

On Windows, pass the installed Max executable to the same probe.

```powershell
py -3 tests/portable/gain.py "C:\Program Files\Cycling '74\Max 9\Max.exe"
```

The probe opens a temporary patch, starts a muted output and closes its own Max process on completion. It uses the sample rate of the selected Max audio device. An active audio driver is required. The test embeds the production gain patchers and supplies two different stereo signals for the dry and processed paths. It exercises both gain stages, including changing gain while dry and reconnecting a wet signal at a previously applied nonzero trim.

Each result compares every recorded sample against the expected amplitude, including the first sample of a gain ramp and its exact 5 ms length rounded to the nearest sample. The tolerance accounts for the single-precision storage used by Max’s recording buffer. The command exits unsuccessfully for missing audio, incomplete measurements or a signal mismatch.

## Silent tests in Live

Use a separate test Set and an empty audio track. Both probes generate their own signals and mute their outputs. Wait for the Set to finish loading before pressing either start button. A modal dialog during startup can delay several scheduled test gestures until the same audio block. For a new run, insert a fresh probe. The files append measurements and the checks read the last run.

```sh
python3 tests/portable/gain.py --live build/probes
python3 tests/portable/alignment.py build/probes
```

Insert **Lab Ramp.amxd**, press the button and wait for Done. Insert **Lab Alignment.amxd**, press the button and wait about 100 seconds for Finished. Use a sample rate of at least 44.1 kHz for the boundary test. Then run the checks.

```sh
python3 tests/portable/gain.py --verify build/probes/samples.jsonl
python3 tests/portable/alignment.py --verify build/probes
```

Lab Ramp runs the same 13 stages as the standalone test. For Delta it holds Pre Gain at −6 dB, starts Post Gain at −12 dB, enables compensation, moves Post Gain to −3 dB and checks the 5 ms fades in both directions. The expected signal subtracts the unscaled input in every case. The last stage simulates a missing plug-in during audition and checks unity dry output.

Lab Alignment uses separate fixed-size Gen delays for the simulated processor and the expected signal. Two tones at 997 and 1231 Hz feed the production Pre and Post stages. The test switches Pre between +24 and −24 dB before returning to zero. It checks that the signal reached the high gain, compares the compensated output with the delayed input on both channels and checks LUFS, RMS and Peak for matching delays. A final dry test uses +24 dB Pre and +12 dB Post against an undelayed reference while the internal delay stays at 63 samples.

### Shared delay buffers in 2.0-b8

Delta uses the two delayed raw channels that feed the input meter. The third delay carries the Pre Gain factor for output compensation. See the [five-wrapper comparison in Live 12](delta-live12.md).

The production stage uses three MSP `delay~` objects. The host sets each tap with an integer message. When more memory is needed, `maxsize` reaches all three objects before the new tap position. The [Max reference](https://docs.cycling74.com/reference/delay~/) describes the one-sample delay in signal-controlled mode. The test drives the simulated processor and the independent reference through Gen instead.

The probe covers 0, 1, 64, 110, 4,095, 4,096, 4,097, 16,384, 65,536 and 262,144 samples, then returns to 118 and 0. Delta must cancel during a compensated Pre Gain ramp. To prove that the test detects a single sample of error, it deliberately reports 63 samples for an actual delay of 64. Both channels must fail to cancel in that case.

### 2.0-b7 in Live 12.4.17 on macOS at 96 kHz

All seven transitions passed, including 480-sample ramps. The bundled Max executable produced no active signal when run separately with either b6 or b7, so the measurements below used Live’s audio engine.

| Simulated latency in samples | Maximum absolute error on either channel | Absolute LUFS difference | RMS difference in dB | Peak difference in dB |
|---|---:|---:|---:|---:|
| 0 | 6.94e-18 | 0 | 0 | 0 |
| 64 | 6.94e-18 | 0 | 0 | 0 |
| 110 | 6.94e-18 | 3.56e-15 | 0 | 0 |
| Dry | 0 | — | — | — |

These tests isolate the shared DSP. They do not measure a vendor plug-in’s actual delay, level change or CPU time. The separate Live recall and missing-plug-in checks are recorded in the [v2 plan](../../docs/atgardsplan-v2.md).

### Boundary tests

These historical tests document the b7 limit. Version 2.0-b8 uses the growing delays described above. The follow-up in Live 12 at 96 kHz ran both limits in the same Set. Both versions used five 4096-sample Gen buffers. Only the independent MSP test delays used a capacity of 8192. The new probe's Pre and Post patchers matched the three rebuilt devices. The reference peak was 0.05. Each row gives the highest output peak across both channels.

| Simulated delay | Reported latency | Old limit 4096 | New limit 4095 | New peak relative to reference |
|---:|---:|---:|---:|---:|
| 0, 1, 64, 110 or 4095 | Same as simulated | 0.05000 | 0.05000 | 0 dB |
| 4095 | 4096 | 12.55943 | 0.05000 | 0 dB |
| 4096 | 4096 | 12.55943 | 0.07442 | +3.45 dB |
| Dry | 4096 | 0.05000 | 0.05000 | 0 dB |

Reporting 4096 with 4095 samples of audio delay confirms the clamp. The maximum absolute error was 6.94e-18 and all three meter differences were below 1e-9. Dry passed unchanged.

At 4096 samples of actual delay the inverse gain arrives one sample early. During the extreme 48 dB transition the peak depends on the tone phase. With a linear amplitude ramp of N samples, the maximum absolute error is bounded by `0.05 × (10^(48/20) − 1) / N`. At 96 kHz the measured error was 0.02550, below the 480-sample bound of approximately 0.02606. The b7 check used the 221-sample bound for 44.1 kHz and above.
