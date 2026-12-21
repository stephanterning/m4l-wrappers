# Black Box HG-2 Wrapper V2

[Download the v2.0-b8 beta on Gumroad](https://stephanterning.gumroad.com/l/m4l-black-box-hg-2-wrapper) · [Community listing on maxforlive.com](https://maxforlive.com/library/device.php?id=18026) · [b8 Delta tests](../tests/portable/delta-live12.md) · [b7 Live 12 QA report](../tests/portable/hg2-live12-qa.md)

The wrapper requires a separate license for [Black Box Analog Design HG-2 VST3 from Plugin Alliance](https://www.plugin-alliance.com/products/hg-2). Install the plug-in, unzip the wrapper download and drag `Black Box HG-2 Wrapper V2.amxd` onto an audio track in Ableton Live. See the [installation guide](../README.md#installation) for the plug-in location and setup.

![Black Box HG-2 Wrapper V2 v2.0-b7 with Pentode at 74%, Triode at 69%, Mix at 85% and matched input and output at −14.7 LUFS](images/hg2.png)

To build the wrapper from source, run `python3 build.py hg2` from the repository root. The device is written to `dist/v2/`.

## Panel and recall

The expanded device is 858 pixels wide with 13 plug-in controls. The 520-pixel front panel leaves 8 pixels between the tubes. The compact view shows Saturation, Pentode, Triode, Output, the three circuit switches, Mix and the effective pre/post gains. Click its title for the editor or the overview below it to expand. The shared input and output meters show LUFS, RMS and Peak. The HG-2 center panel omits the original VU/PPM display.

- **Device Activator** in Live bypasses the whole wrapper, including its gain stages.
- **Power and Bypass** both affect processing. In Live 12, switching on Bypass in the original editor left HG-2 Power on. Neither appears as a panel switch. The installed VST3 exposes one Power and two parameters named Bypass, one marked as VST3 host bypass. Only the unique Power is mapped, as HG-2 Power in Live. The wrapper reads both Bypass values on load and listens for changes to either. Power Off or either Bypass On turns off the tube glow and shows BYPASSED in both views. In [b8](technical-notes.md#delta-listen-in-20-b8), Delta includes changes made by the wrapper’s gain stages even with HG-2 bypassed. Clearing one condition leaves the others intact. Bypass indications are read-only and do not write Power automation or add a saved bypass parameter.
- **In/Out** switches the parallel saturation path. Alt Tube changes only that path. Pentode and Triode remain in series regardless of In/Out.
- **Density, Input and Mix** accept vertical drags across the entire field, including the label, value and horizontal bar. Input Gain affects HG-2’s wet path. Wrapper Pre Gain affects everything entering HG-2. Density uses the plug-in’s own gain compensation.
- The [parameter definitions](../devices/hg2/parameters.json) use the installed VST3’s percentages for the main dials. The manual describes them on a 0–10 scale. The wrapper restores mapped values via Live. Bank A–D and Meter Mode are outside the mapping.

## Beta verification

The [b8 Delta tests](../tests/portable/delta-live12.md) confirmed alignment at 48 and 96 kHz with 32 samples of latency. The b7 build matched the direct VST3’s reported latency of 32 samples at 44.1, 48 and 96 kHz in Live 12.4.17 on macOS. The stereo comparisons showed no sample offset at any of the three rates.

The [b7 Live 12 QA report](../tests/portable/hg2-live12-qa.md) covers the shared-panel build, Set recall, automation, cold restart, original editor gestures, simulated plug-in recovery, alignment at three sample rates and offline rendering at 96 kHz. Windows remains unverified.

### Earlier Live 13 beta measurements

HG-2 1.10.2.0, macOS, Live 13.0b30, 96 kHz, 64-sample processing vectors. The same track alternated between native and wrapped instances in four paired measurements, reversing order every pair. Pentode 68%, Triode 54%, Saturation In, Saturation 36%, wet Mix 100%, wrapper trims at unity. Values include the path between the timing devices. The measurement is audio-thread time per block.

| Path | Four timings (µs) | Median (µs) | Reported latency | Median captured RMS |
| --- | --- | ---: | ---: | ---: |
| Direct VST3 | 81.625, 73.375, 78.208, 81.833 | 79.92 | 32 samples | 0.1798384 |
| Wrapper | 88.542, 92.250, 82.375, 90.334 | 89.44 | 32 samples | 0.1798384 |

The wrapper added 9.52 µs per block by difference of medians. Equal RMS alone does not establish a sample null. These timings precede final adjustments to panel object order, patching rectangles and the visible-control list. These measurements also predate read-only Bypass monitoring and the shared side panels.

A separate Max probe used a 997 Hz tone with Pentode at 85%. Measured levels were about −26.3 dBFS processed, −41.0 with Power Off, −41.1 with the first Bypass On and −22.4 with parallel saturation engaged. Switching only Saturation In off returned the level to −26.3 dBFS.

A separate Max test with the packaged host and installed VST3 toggled both Bypass indices in sequence and verified that clearing one did not clear the other. In b7 with Power Off, clearing Bypass kept Delta silent by command. The original expanded panel and Alt Tube were checked in Live. Automated checks cover archive structure, routing, parameter conversions, editor echoes, compact readouts and panel actions.

The [hit-area test](../tests/hit_areas.py) confirmed the loaded dimensions of all 13 HG-2 panel controls in the Max versions bundled with Live 12 Suite and Live 13 Beta. The user also tested the revised drag areas in Live and reported that they worked well.
