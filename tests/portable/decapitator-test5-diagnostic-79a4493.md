# Decapitator test 5 diagnostic

11 December 2026 · Soundtoys Decapitator · candidate 79a4493 · handover e2a6add

**The direct VST3 changed the output level while Live continued to show the Macro-mapped Drive at 0.31496.** Across 30 timed native-editor releases, the measured level ranged from −27.9022 to −15.4120 dBFS and exposed OutputTrim ranged from −15.9 to 0.0 dB. The native Drive and Output indicators took different positions after different drags. They did not consistently return to their starting positions.

**The trace reproduced the public trim change on release 1.** OutputTrim moved from 0.0 to −0.5 dB and stayed there. All 40 post-release audio readings were within 0.001 dB of the trace reference. This run captured the write into Live. The intermittent multi-dB audio deviation seen in the fourth retest did not recur in these 40 releases.

## Conditions

Ableton Live Suite 12.4.17 at 96 kHz throughout. A 997 Hz sine at 0.05 peak amplitude fed an Audio Effect Rack with Drive mapped to Macro 1 at 4/127. A downstream Max meter measured peak dBFS in 100 ms windows. Live parameter values and the latest peak were sampled approximately every 50 ms. AutoGain was on, public OutputTrim started at 0 dB, Tone was centered and Punish was off. The trace ran in a fresh Live process after the direct set was closed. The prebuilt trace device matched SHA-256 `d0e932ba908b5063afe634ae3defe821c33f91291e33a1de5a9369ead86f1b04`.

| Host | Pre-gesture peak | Live Drive (0–10) | Live OutputTrim | Reported latency |
|---|---:|---:|---:|---:|
| Direct VST3 | −17.8804 dBFS | 0.31496 | 0.0 dB | 110 samples |
| Candidate trace | −27.5025 dBFS | 0.31496 | 0.0 dB | 62 samples |

The direct set initially restored a different trim and Tone. I centered Tone and explicitly set Live’s exposed OutputTrim to 0 dB before any gesture. The direct native Drive position before the first manual drag was not separately captured. The absolute starting levels differed by 9.62 dB, so all return-to-level comparisons use each host’s own baseline.

## Direct VST3 · four additional held gestures

The operator performed four upward Drive drags, varying their length and holding still before release. Each produced a separate group of parameter changes. The observer did not record physical mouse-up events for these four, so the times below identify the last observed trim change. The peak and trim remained stable in the subsequent samples. The separately timed 30 releases below supply the exact +2.2 s checks.

| Held drag | Last trim change (CET) | Settled peak (dBFS) | Live Drive | Live OutputTrim (dB) |
|---:|---|---:|---:|---:|
| H1 | 21:17:55.226 | −21.8517 | 0.31496 | −5.4 |
| H2 | 21:17:59.292 | −19.7372 | 0.31496 | −7.3 |
| H3 | 21:18:07.477 | −17.2625 | 0.31496 | −9.7 |
| H4 | 21:18:13.827 | −15.7758 | 0.31496 | −11.9 |

Live’s OutputTrim first moved during H1. I left the native controls in their resulting state between releases. The vendor window after H4 showed Drive high on its scale while Live still reported 0.31496. Screenshots of both native knobs after each of the subsequent 30 drags showed the indicators moving with the series.

## Trace · event order on release 1

The log timestamps below are milliseconds on the same clock as the release table. Parameter 1 is Drive and parameter 10 is OutputTrim.

| Time (CET) | Observation |
|---|---|
| 21:23:29.646 | First upward drag ended. |
| 21:23:29.649–.650 | The plug-in reported normalized OutputTrim 0.75416666 (−5.9 dB), then normalized Drive 0.37 (3.7/10). |
| 21:23:29.662–.668 | Live’s mapped Drive remained at 0.31496. The wrapper sent 0.03149606 normalized Drive back to the plug-in. |
| 21:23:29.675 | The plug-in then reported normalized OutputTrim 0.97916669 (−0.5 dB). |
| 21:23:29.697–.699 | The wrapper issued a Live write for the second trim. Live reported −0.5 dB and the trace recorded its return. |
| 21:23:29.964–.996 | The wrapper sent Drive 0.03049606, then 0.03149606, to the plug-in. |
| 21:23:31.872 | Downstream peak −27.5024 dBFS, public Drive 0.31496 and OutputTrim −0.5 dB. |

Only the second trim value reached Live on this release. The log contains all 40 small downward Drive steps. The only post-baseline change of Live’s exposed OutputTrim was on release 1.

## Per-release measurements

The timestamp marks return of the native-editor drag command. Read delay is the elapsed time to the first meter sample at or after +2.2 s. Positive drag distance is upward in screenshot pixels, negative is downward. Direct Drive is converted from its normalized host value to the 0–10 scale. The release numbers start independently in each table.

### Direct VST3

| Release | Time (CET) | Drag (px) | Read delay (ms) | Peak (dBFS) | Live Drive | Live OutputTrim (dB) |
|---:|---|---:|---:|---:|---:|---:|
| 1 | 21:19:33.548 | -198 | 2229 | -23.5108 | 0.31496 | -4.0 |
| 2 | 21:19:40.321 | +105 | 2205 | -18.7028 | 0.31496 | -8.3 |
| 3 | 21:19:43.329 | +280 | 2248 | -16.0788 | 0.31496 | -15.9 |
| 4 | 21:19:46.346 | -190 | 2231 | -18.5034 | 0.31496 | -8.4 |
| 5 | 21:19:49.366 | +53 | 2211 | -16.6814 | 0.31496 | -10.5 |
| 6 | 21:19:52.415 | -320 | 2211 | -27.9022 | 0.31496 | 0.0 |
| 7 | 21:19:55.449 | +146 | 2228 | -21.4338 | 0.31496 | -5.9 |
| 8 | 21:19:58.999 | +69 | 2227 | -18.3076 | 0.31496 | -8.6 |
| 9 | 21:20:02.029 | -90 | 2248 | -22.2659 | 0.31496 | -5.1 |
| 10 | 21:20:05.047 | +299 | 2230 | -16.0788 | 0.31496 | -15.9 |
| 11 | 21:20:08.067 | -175 | 2210 | -18.0350 | 0.31496 | -8.9 |
| 12 | 21:20:11.087 | +82 | 2239 | -15.6285 | 0.31496 | -12.2 |
| 13 | 21:20:14.114 | -155 | 2212 | -21.1263 | 0.31496 | -6.0 |
| 14 | 21:20:17.142 | +211 | 2235 | -15.4120 | 0.31496 | -14.5 |
| 15 | 21:20:26.254 | -305 | 2224 | -25.3609 | 0.31496 | -2.2 |
| 16 | 21:20:29.277 | +123 | 2200 | -19.9462 | 0.31496 | -7.2 |
| 17 | 21:20:32.278 | +246 | 2248 | -16.0788 | 0.31496 | -15.9 |
| 18 | 21:20:35.286 | -110 | 2240 | -16.0072 | 0.31496 | -11.6 |
| 19 | 21:20:38.322 | -54 | 2204 | -17.5994 | 0.31496 | -9.4 |
| 20 | 21:20:41.371 | +85 | 2206 | -15.4496 | 0.31496 | -12.7 |
| 21 | 21:20:44.405 | -240 | 2221 | -24.4367 | 0.31496 | -3.2 |
| 22 | 21:20:47.460 | +135 | 2217 | -18.3074 | 0.31496 | -8.6 |
| 23 | 21:20:50.507 | +174 | 2219 | -15.8575 | 0.31496 | -15.6 |
| 24 | 21:20:53.533 | -320 | 2244 | -24.7452 | 0.31496 | -2.9 |
| 25 | 21:20:56.567 | +205 | 2210 | -16.3911 | 0.31496 | -11.0 |
| 26 | 21:20:59.577 | -75 | 2200 | -19.0081 | 0.31496 | -7.9 |
| 27 | 21:21:02.598 | +94 | 2228 | -16.0072 | 0.31496 | -11.6 |
| 28 | 21:21:05.649 | -224 | 2228 | -24.9498 | 0.31496 | -2.7 |
| 29 | 21:21:08.669 | +165 | 2208 | -17.6775 | 0.31496 | -9.2 |
| 30 | 21:21:11.721 | -133 | 2205 | -23.5108 | 0.31496 | -4.0 |

### Candidate trace

| Release | Time (CET) | Drag (px) | Read delay (ms) | Peak (dBFS) | Live Drive | Live OutputTrim (dB) |
|---:|---|---:|---:|---:|---:|---:|
| 1 | 21:23:29.646 | +135 | 2226 | -27.5024 | 0.31496 | -0.5 |
| 2 | 21:24:10.705 | +224 | 2216 | -27.5028 | 0.31496 | -0.5 |
| 3 | 21:24:13.813 | +80 | 2208 | -27.5026 | 0.31496 | -0.5 |
| 4 | 21:24:16.905 | +330 | 2216 | -27.5027 | 0.31496 | -0.5 |
| 5 | 21:24:19.993 | +160 | 2228 | -27.5026 | 0.31496 | -0.5 |
| 6 | 21:24:23.070 | +52 | 2202 | -27.5025 | 0.31496 | -0.5 |
| 7 | 21:24:26.145 | +292 | 2227 | -27.5023 | 0.31496 | -0.5 |
| 8 | 21:24:29.216 | +69 | 2205 | -27.5024 | 0.31496 | -0.5 |
| 9 | 21:24:32.282 | +250 | 2239 | -27.5023 | 0.31496 | -0.5 |
| 10 | 21:24:35.392 | +176 | 2229 | -27.5024 | 0.31496 | -0.5 |
| 11 | 21:24:41.842 | +90 | 2230 | -27.5026 | 0.31496 | -0.5 |
| 12 | 21:24:44.873 | +158 | 2248 | -27.5026 | 0.31496 | -0.5 |
| 13 | 21:24:47.922 | +266 | 2248 | -27.5027 | 0.31496 | -0.5 |
| 14 | 21:24:50.995 | +48 | 2226 | -27.5023 | 0.31496 | -0.5 |
| 15 | 21:24:54.051 | +124 | 2219 | -27.5025 | 0.31496 | -0.5 |
| 16 | 21:24:57.119 | +305 | 2202 | -27.5026 | 0.31496 | -0.5 |
| 17 | 21:25:00.194 | +75 | 2227 | -27.5024 | 0.31496 | -0.5 |
| 18 | 21:25:03.247 | +210 | 2223 | -27.5024 | 0.31496 | -0.5 |
| 19 | 21:25:06.310 | +345 | 2213 | -27.5025 | 0.31496 | -0.5 |
| 20 | 21:25:09.367 | +115 | 2204 | -27.5025 | 0.31496 | -0.5 |
| 21 | 21:25:12.441 | +268 | 2229 | -27.5027 | 0.31496 | -0.5 |
| 22 | 21:25:15.549 | +187 | 2221 | -27.5027 | 0.31496 | -0.5 |
| 23 | 21:25:24.088 | +350 | 2233 | -27.5026 | 0.31496 | -0.5 |
| 24 | 21:25:27.135 | +66 | 2235 | -27.5024 | 0.31496 | -0.5 |
| 25 | 21:25:30.194 | +119 | 2227 | -27.5026 | 0.31496 | -0.5 |
| 26 | 21:25:33.267 | +276 | 2204 | -27.5025 | 0.31496 | -0.5 |
| 27 | 21:25:36.389 | +51 | 2232 | -27.5026 | 0.31496 | -0.5 |
| 28 | 21:25:39.444 | +193 | 2226 | -27.5026 | 0.31496 | -0.5 |
| 29 | 21:25:42.581 | +101 | 2240 | -27.5024 | 0.31496 | -0.5 |
| 30 | 21:25:45.641 | +267 | 2229 | -27.5025 | 0.31496 | -0.5 |
| 31 | 21:25:48.796 | +322 | 2225 | -27.5026 | 0.31496 | -0.5 |
| 32 | 21:25:51.840 | +83 | 2230 | -27.5027 | 0.31496 | -0.5 |
| 33 | 21:25:54.901 | +166 | 2220 | -27.5027 | 0.31496 | -0.5 |
| 34 | 21:25:57.939 | +260 | 2232 | -27.5027 | 0.31496 | -0.5 |
| 35 | 21:26:04.399 | +232 | 2222 | -27.5025 | 0.31496 | -0.5 |
| 36 | 21:26:07.489 | +95 | 2232 | -27.5026 | 0.31496 | -0.5 |
| 37 | 21:26:10.549 | +368 | 2221 | -27.5027 | 0.31496 | -0.5 |
| 38 | 21:26:13.641 | +62 | 2229 | -27.5027 | 0.31496 | -0.5 |
| 39 | 21:26:16.701 | +151 | 2220 | -27.5027 | 0.31496 | -0.5 |
| 40 | 21:26:19.768 | +287 | 2202 | -27.5025 | 0.31496 | -0.5 |

## Raw trace

[m4l-decapitator-trace.log](m4l-decapitator-trace.log) is the complete, byte-for-byte copy of the requested log. This run starts at line 4459 (timestamp 1797020551521) and runs through line 5583. Earlier lines are from prior work. SHA-256 of the full copy is `4974b96d0e87a99f0690ebeb22daf3f20e6f8c79e9dceb26f30a75bece9a6a58`.
