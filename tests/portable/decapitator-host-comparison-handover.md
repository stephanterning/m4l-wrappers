# Decapitator host comparison and baseline for Live QA

> **Superseded.** Do not run this handover. The developer ran Part A in Live, and the owner chose `vst~` (`a9e5991`). The SDK host and the build flag below no longer exist. The open Part A and Part B checks are in [the Decapitator transfer handover](decapitator-transfer-qa-handover.md).

11 December 2026 · Follows [the Spectre transfer](spectre-transfer-qa-handover.md) · Based on `27c451a` plus this handover, nothing pushed

## What this run decides

You accepted the Spectre transfer. Decapitator is next. Its plan is in [docs/pilot-decapitator.md](../../docs/pilot-decapitator.md). The owner has confirmed that everything needed to restore Decapitator is in the wrapper's 11 parameters plus the AutoGain trim source the wrapper keeps in `trimOrigin`. A/B and presets are not kept.

Before any code changes, the owner wants a measured choice of plug-in host on macOS:

- **SDK host.** The current macOS build runs Decapitator in `m4ldecapitator~`, built on the VST3 SDK.
- **Portable host.** The portable build runs it in Max's `vst~`, like Oxford and Spectre.

This run has two parts:
- **Part A** compares the two hosts with the direct VST3 and a dry reference.
- **Part B** records the current Undo, editor and AutoGain behavior that the transfer must keep or match.

Nothing in Decapitator has changed since your Spectre run.

## Devices

| Build | Location | SHA-256 |
|---|---|---|
| SDK host, current candidate | `dist/v2/Decapitator Wrapper V2.amxd`, the file you verified in the Spectre run | `06c661620e1c2cadef9c0251670a34466d479b258d1730c95445897f477dd0f6` |
| Portable host | `build/host-comparison/portable/Decapitator Wrapper V2.amxd`, built from the same code with `python3 build.py decapitator --decapitator-host portable --output build/host-comparison/portable` | `fbb46725c80260d394defa7995a95eb3a321c6f5940d55080150ac34729d7682` |
| b5, released | `dist/v2.0-b5/Decapitator Wrapper V2.amxd` | `71de8629c9df9aa4e83ecd867b691bb153954cf667ff5f58791c5d3996d87a66` |

Do not rebuild these files.

Both wrapper builds have the same file name, so keep them in their own folders. Check the status bar path when you insert one. The portable build contains no native external. As far as I know it can share a Live session with the SDK build. Never load two SDK builds in one session, because Max registers `m4ldecapitator~` once per process. If anything looks odd with both hosts in one session, repeat that measurement in separate sessions and say so.

Trace devices: `python3 tests/pilot/trace_decapitator.py` builds `build/pilot-trace/Decapitator Trace SDK.amxd`. Adding `--decapitator-host portable` builds `Decapitator Trace Portable.amxd`. Both log to `/tmp/m4l-decapitator-trace.log`:
- plug-in reports and the value last sent to the same slot
- panel edits and Live returns
- Live writes and bank writes
- `reconcile` steps and `trimOrigin` changes
- `nativeBankChanged`

Do not use trace devices for CPU.

## Part A · Host comparison

Use your earlier timing fixtures. The method is in [verification.md](verification.md), and the tools are `tests/max-host/alignment.py` and `tests/max-host/decapitator-onset.py`. In every render or recording, run the SDK host, the portable host, the direct Decapitator VST3 and a dry reference **in the same run**. The genomlysning's main objection to the earlier comparison was that it lacked a simultaneous dry reference.

For each row, give the offset from dry in samples for each of the three plug-in paths, and the latency each one reported.

| # | Case | Earlier results |
|---|---|---|
| A1 | Playback at 44.1 kHz and at 96 kHz, Mix 0%, impulses | Both matched dry at 44.1 kHz |
| A2 | Physical interface rate change during a session, 96 → 44.1 → 96 kHz | Direct VST3 was 48 samples late after the change. SDK host matched dry. The README says the portable build "has a known timing error at 96 kHz". |
| A3 | Export at 96 kHz from 44.1 kHz playback, sample-zero fixture | SDK host 95/95 aligned. Direct was 48 samples late in an earlier build. |
| A4 | Export at 176.4 and 192 kHz from a 96 kHz interface | Direct VST3 was 95 samples late. SDK host matched dry. |
| A5 | Audio equality: Style A, Drive 6, Mix 100%, OutputTrim −6 dB, AutoGain off and on | Report the largest settled difference between each pair, and where it occurs. |
| A6 | CPU: microseconds per 64-sample vector at 96 kHz, AutoGain off and on, median of three, your usual probes | Earlier SDK numbers are in verification.md |
| A7 | Memory: growth per additional instance, 1 → 4 instances | SDK host keeps a disabled second Decapitator per instance, about 21 MiB each after the first |
| A8 | Robustness: ten warm switches between two Sets with three instances each, then missing VST3 plus Retry, on each host | Report any hang, crash, warning or dry audio |
| A9 | AutoGain recall on each host: the +3.50 dB case (new Drive with an older automatic trim) and the −6.80 dB case (manual trim saved about 20 ms after a change with AutoGain on), from genomlysning section 5 | b3 and later fixed the first case on the SDK host |

Finish Part A with a short summary:
- which host matches dry in each case
- which host matches the direct VST3 in each case
- the CPU and memory difference

## Part B · Baseline behavior

Run each test with the SDK trace device. Repeat with the portable trace device where it says so. Compare with the direct VST3 where possible. Record Undo labels and counts, and keep the trace logs.

| # | Test | What to record |
|---|---|---|
| B1 | Insert on an empty track | The Undo entries |
| B2 | Drag Drive in the Soundtoys window, AutoGain **off** | Plug-in reports per drag, Live writes, bank writes, Undo steps and labels. Repeat with the portable trace. |
| B3 | Drag Drive in the Soundtoys window, AutoGain **on** | Whether Soundtoys reports the OutputTrim change (look for `edited 10` in the trace), whether Live's OutputTrim moves, and the Undo steps. Then do the same with the **direct VST3**: does Live's OutputTrim move, and does Live's Undo contain one step or two? This decides how the transfer handles OutputTrim. |
| B4 | Undo with the Soundtoys window open | Whether the plug-in and the window follow Undo. In Oxford b5 they did not. |
| B5 | Toggle AutoGain on and off, in the panel and in the Soundtoys window, then change Drive with AutoGain off | `trimOrigin` and OutputTrim in the trace, the level before and after, Undo steps. Then save, reopen and compare the level. |
| B6 | Panel drag of Drive, AutoGain off and on, 20 fast drags | After each release, check that Live, the panel, the Soundtoys window and the rendered level agree. In Spectre b5 a delayed Live return left the plug-in on an older value. |
| B7 | Collapse and Expand | Undo entries, and whether Redo survives |
| B8 | Echo, both trace devices | Move a wrapper control with the Soundtoys window closed. Does the plug-in report the value back (`pluginReport` right after `toPlugin`)? |

## Out of scope

Windows, and any code change. The implementation starts after the owner has chosen a host.

## What to report

For each row, report the measured values and the trace or render files you used. End Part A with the summary above. End Part B with any behavior that differs between the two hosts.
