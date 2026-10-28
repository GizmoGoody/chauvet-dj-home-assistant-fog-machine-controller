# Hardware files

🛠️ **Work in progress:** parts are placed; traces are not routed yet. The GPIO map matches firmware 0.1.0.

| File | What it is |
| --- | --- |
| `FogMachineController.sch` | Schematic (EAGLE 9 format) with its parts library embedded |
| `FogMachineController.brd` | Matching 64 × 45 mm two-layer board, OSH Park design rules, GND pour on the bottom layer. 24 parts, 22 nets |

Both open in Autodesk Fusion (upload them together so they stay linked) and import into KiCad.

The schematic uses net labels instead of drawn wires: every pin has a short stub labeled with its net name (GND, ZC, TRIG, and so on). It's electrically identical to a wired schematic.

| Ref | Part | Footprint |
| --- | --- | --- |
| U1 | Seeed XIAO ESP32-S3 | 2×7 through-hole, 15.24 mm row spacing |
| J1 | Remote port leads | 1×5 header: Zero, Con, Ready, 5V, Gnd |
| Q1 | 2N2222A | TO-92, E-B-C |
| Q2 | BS170 | TO-92, D-G-S |
| D1 | 1N4148 (optional), reverse-biased across Q1 base–emitter | DO-35 |
| C1 | Optional GPIO6 filter capacitor, not fitted by default (start at 1 nF; larger values slow the edges heater detection times) | Radial, 5.08 mm |
| R1–R13 | Resistors (see schematic) | Axial, 0.4" pitch |
| LED1–LED5 | 5 mm LEDs | 2.54 mm pitch |

## Circuit validation (2026-10-28)

Checked against the netlist in `FogMachineController.sch`, the firmware's GPIO6 code, and the measurements in the Findings Log. Not bench-tested unless stated.

| Check | Result |
| --- | --- |
| Netlist matches README GPIO map | ✅ All 22 nets, 24 parts |
| Ready / 5V dividers (5.1k/10k) | ✅ ~3.3 V from 5.0 V; under the ESP32-S3's 3.6 V limit up to ~5.4 V in |
| Zero stage (R6 10k, Q1, R7 10k) | ✅ Q1 saturates above ~0.7 V in. Predicts the falling edge ~0.85 ms after the positive zero crossing; measured ~0.8 ms |
| D1 (1N4148, optional) | Not needed: the negative peak is ~2.1 V (1.51 VAC × √2) against Q1's 6 V base–emitter rating. Harmless if fitted. Untested |
| C1 (optional) | Not needed: the firmware's 1.5 ms lockout already handles glitches. C1 only slows the rising edge (through R7), which adds a constant ~14 µs per nF to the lobe width. Heater detection looks at steps, so it cancels. Untested |
| Internal pull-up on GPIO6 | None. The firmware uses `input: true` and the external 10k only |
| Con line (D of Q2) | No series resistor or clamp. It sits on an exposed DIN pin; fine at ~5 V, but a place for ESD protection |

### Part pinouts: check your exact part

- **Q1 (2N2222A):** the footprint is E-B-C. PN2222A and 2N3904 match. onsemi's P2N2222A is commonly C-B-E and would be wired backwards. Check the datasheet for the part you buy.
- **Q2 (BS170):** D-G-S. A 2N7000 looks identical but is S-G-D.
