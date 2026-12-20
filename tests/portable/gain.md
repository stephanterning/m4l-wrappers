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

Insert **Lab Ramp.amxd**, press the button and wait for Done. Insert **Lab Alignment.amxd**, press the button and wait about 16 seconds for Finished. Then run the checks.

```sh
python3 tests/portable/gain.py --verify build/probes/samples.jsonl
python3 tests/portable/alignment.py --verify build/probes
```

Lab Ramp runs the same seven transitions and sample checks as the standalone test. Lab Alignment uses independent MSP delays for the simulated processor and the expected signal. Two tones at 997 and 1231 Hz feed the production Pre and Post stages. The test switches Pre between +24 and −24 dB before returning to zero. It checks that the signal really reached the high gain, compares the compensated output with the delayed input on both channels and compares the three valid meter readings. A final dry test uses +24 dB Pre, +12 dB Post and a 110-sample setting against an undelayed reference.

### 2.0-b7 in Live 12.4.17 on macOS at 96 kHz

All seven transitions passed, including 480-sample ramps. The bundled Max executable produced no active signal when run separately with either b6 or b7, so the measurements below used Live’s audio engine.

| Simulated latency in samples | Maximum absolute error on either channel | Absolute LUFS difference | RMS difference in dB | Peak difference in dB |
|---|---:|---:|---:|---:|
| 0 | 6.94e-18 | 0 | 0 | 0 |
| 64 | 6.94e-18 | 0 | 0 | 0 |
| 110 | 6.94e-18 | 3.56e-15 | 0 | 0 |
| Dry | 0 | — | — | — |

These tests isolate the shared DSP. They do not measure a vendor plug-in’s actual delay, level change or CPU time. The separate Live recall and missing-plug-in checks are recorded in the [v2 plan](../../docs/atgardsplan-v2.md).
