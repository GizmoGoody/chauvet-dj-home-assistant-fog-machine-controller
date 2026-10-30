# Hardware files

🛠️ **Work in progress:** parts are placed; traces are not routed yet. The GPIO map matches firmware 0.1.0.

| File | What it is |
| --- | --- |
| `FogMachineController.sch` | Schematic (EAGLE 9 format) with its parts library embedded |
| `FogMachineController.brd` | Matching 88 × 45 mm two-layer board, OSH Park design rules, GND pour on the bottom layer. 25 parts, 22 nets |

Both open in Autodesk Fusion (upload them together so they stay linked) and import into KiCad.

The schematic uses net labels instead of drawn wires: every pin has a short stub labeled with its net name (GND, ZC, TRIG, and so on). It's electrically identical to a wired schematic.

| Ref | Part | Footprint |
| --- | --- | --- |
| U1 | Seeed XIAO ESP32-S3 | 2×7 through-hole, 15.24 mm row spacing |
| J1 | Remote port, header option | 1×5 header: Zero, Con, Ready, 5V, Gnd |
| J2 | Remote port, DIN socket option | 5-pin DIN socket on the same five signals as J1. Generic placeholder footprint; swap for the chosen socket and match its pin numbers to the signals before routing. Fit J1 **or** J2 |
| Q1 | 2N2222A (what the perfboard uses) | TO-92, E-B-C |
| Q2 | BS170 | TO-92, D-G-S |
| D1 | 1N4148, optional, not used: empty spot, not in the shopping list | DO-35 |
| C1 | GPIO6 filter capacitor, optional, not used: empty spot, not in the shopping list | Radial, 5.08 mm |
| R1–R13 | Resistors (see schematic) | Axial, 0.4" pitch |
| LED1–LED5 | 5 mm LEDs | 2.54 mm pitch |

## Circuit validation (2026-10-28)

Checked against the netlist in `FogMachineController.sch`, the firmware's GPIO6 code, and the measurements in the Findings Log. Not bench-tested unless stated.

| Check | Result |
| --- | --- |
| Netlist matches README GPIO map | ✅ All 22 nets, 25 parts (J2 added 2026-10-28 on the same nets as J1) |
| Ready / 5V dividers (5.1k/10k) | ✅ ~3.3 V from 5.0 V; under the ESP32-S3's 3.6 V limit up to ~5.4 V in |
| Zero stage (R6 10k, Q1, R7 10k) | ✅ Q1 saturates above ~0.7 V in. Predicts the falling edge ~0.85 ms after the positive zero crossing; measured ~0.8 ms |
| D1 (1N4148, optional, not used) | Decision 2026-10-28: empty spot, not bought. Not needed: the negative peak is ~2.1 V (1.51 VAC × √2) against Q1's 6 V base–emitter rating. Harmless if fitted. Untested |
| C1 (optional, not used) | Decision 2026-10-28: empty spot, not bought. Not needed: the firmware's 1.5 ms lockout already handles glitches. C1 only slows the rising edge (through R7), which adds a constant ~14 µs per nF to the lobe width. Heater detection looks at steps, so it cancels. Untested |
| Internal pull-up on GPIO6 | None. The firmware uses `input: true` and the external 10k only |
| Con line (D of Q2) | No series resistor or clamp. It sits on an exposed DIN pin; fine at ~5 V, but a place for ESD protection |

### Part pinouts: check your exact part

- **Q1 (2N2222A):** the footprint is E-B-C. PN2222A and 2N3904 match. onsemi's P2N2222A is commonly C-B-E and would be wired backwards. Check the datasheet for the part you buy.
- **Q2 (BS170):** D-G-S. A 2N7000 looks identical but is S-G-D.

### Decisions (2026-10-28)

| Topic | Decision |
| --- | --- |
| Remote port connector | Both: pads for a DIN socket (J2) and a 1×5 header (J1) on the same five signals. Solder one. Board grew from 64 to 88 mm wide to fit the socket |
| Static-shock (ESD) protection | Skipped for 0.1.0. The perfboard has run daily without it |
| 10 µF + 100 nF on 5V | Dropped. The board only senses the machine's 5V through a divider and draws no power from it; the XIAO runs from USB |
| Q1 part | 2N2222A stays. Check the leg order of the exact part you buy |

### Open: is the remote-port ground isolated from mains?

**Check A done (2026-10-30, machine unplugged and off, meter verified by touching probes together):** open (OL) between the cable's green Gnd lead and the plug's ground pin, hot blade and neutral blade; same for the cable's bare wire; green to bare wire also open. So there is no direct wire or low-resistance path to the mains prongs. Not proven: a path through the power switch (machine was off), or through a capacitor or high-value resistor, which continuity mode cannot see. **Check B (machine on, VAC) is still needed**, and the answer is still "unknown" until then. The USB-C shell is part of the XIAO and is tied to its GND, which is the same net as DIN Gnd, so a mains-tied Gnd could only be fixed at system level (isolated USB supply or USB isolator, no exposed USB in the case, or an isolating interface on the remote port), not by a pad change.

Original note: the XIAO's USB ground is tied to the remote-port Gnd, so if the machine's low-voltage ground is not isolated, the USB port's metal could be live. Meter check: machine plugged in and on, meter on AC volts (VAC), one probe on the remote port's Gnd pin, the other in the outlet's round ground hole. Near 0 V is good; anything more than a few volts means do not connect USB and a computer or charger. The case needs an answer before it is finished.

### Not done yet

- DIN socket footprint is a placeholder; choose the socket and set the real footprint and pin numbers.
- Routing. The board outline changed to 88 × 45 mm; the DIN socket sits at the right edge.
