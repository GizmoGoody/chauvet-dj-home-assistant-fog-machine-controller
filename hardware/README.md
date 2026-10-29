# Hardware files

🛠️ **Work in progress:** parts are placed; traces are not routed yet. The GPIO map matches firmware 0.1.0.

| File | What it is |
| --- | --- |
| `FogMachineController.sch` | Schematic (EAGLE 9 format) with its parts library embedded |
| `FogMachineController.brd` | Matching 51.5 × 55.5 mm two-layer board, OSH Park design rules, GND pour on the bottom layer. 31 parts, 22 nets. Four M2 corner holes (2.4 mm) |
| `pcb-checklist.md` | Pre-order checks a professional designer would make, with status |
| `render_board.py` | Draws the `.brd` to `docs/images/board-placement.png` for a quick look without Fusion: `python3 hardware/render_board.py` (needs Pillow) |

Both open in Autodesk Fusion (upload them together so they stay linked) and import into KiCad.

The schematic uses net labels instead of drawn wires: every pin has a short stub labeled with its net name (GND, ZC, TRIG, and so on). It's electrically identical to a wired schematic.

| Ref | Part | Footprint |
| --- | --- | --- |
| U1 | Seeed XIAO ESP32-S3: solder it directly (on its own pin headers) **or** plug it into 2× 1×7 2.54 mm female headers soldered to the board | 2×7 through-hole per Seeed's `XIAO-ESP32-S3-DIP` footprint: 2.54 mm pitch, rows 15.24 mm apart, 21 × 17.8 mm module, USB-C overhangs the module by 1.5 mm. Pads 1.0 mm drill / 1.8 mm (Seeed: 0.889 / 1.524) so they take header pins and female-header tails. The module sits 1.5 mm in from the bottom edge so the USB-C face is flush with the board edge |
| J1 | Remote port, header option | 1×5 header: Zero, Con, Ready, 5V, Gnd (silkscreen Z C R 5 G). Sits just above J2, centred on it |
| J2 | Remote port, DIN socket option | TruConnect 20-0551 right-angle 5-pin DIN socket (datasheet layout, 1.5 mm holes), mouth on the bottom edge. Same five signals as J1. **Pin-to-signal mapping to confirm** after the cable readout; pads 6-8 (shield legs) unconnected for now. Fit J1 **or** J2 |
| Q1 | 2N2222A (what the perfboard uses) | TO-92, E-B-C |
| Q2 | BS170 | TO-92, D-G-S |
| D1 | 1N4148, optional, not used: empty spot, not in the shopping list | DO-35 |
| C1 | GPIO6 filter capacitor, optional, not used: empty spot, not in the shopping list | Radial, 5.08 mm |
| R1, R2 | 10k Zero base, 10k GPIO6 pull-up | Axial, 0.4" pitch (same for all resistors; values printed on the board) |
| R3, R4 | 1k BS170 gate, 10k gate pull-down | |
| R5, R6 | 5.1k / 10k Ready divider | |
| R7, R8 | 5.1k / 10k 5V sense divider | |
| R9–R13 | LED resistors: 330 red, 330 green, 100 blue, 330 yellow, 100 white | |
| TP1–TP6 | Test points: GND, 3V3, ZC (GPIO6), TRIG (GPIO7), RDY (GPIO8), 5VS (GPIO9), labelled on the board | 1.0 mm hole, 1.8 mm pad. Fits a Keystone 5000-series loop (optional) or a bare probe |
| LED1–LED5 | 5 mm LEDs: red, green, blue, yellow, white (silkscreen RED GRN BLU YEL WHT) | 2.54 mm pitch, leads bent 90° so the LED points past the top edge; + marks the anode, the bar the cathode (flat side) |

## Circuit validation (2026-10-28)

Checked against the netlist in `FogMachineController.sch`, the firmware's GPIO6 code, and the measurements in the Findings Log. Not bench-tested unless stated.

| Check | Result |
| --- | --- |
| Netlist matches README GPIO map | ✅ All 22 nets, 25 parts (J2 added 2026-10-28 on the same nets as J1) |
| Ready / 5V dividers (5.1k/10k) | ✅ ~3.3 V from 5.0 V; under the ESP32-S3's 3.6 V limit up to ~5.4 V in |
| Zero stage (R1 10k, Q1, R2 10k) | ✅ Q1 saturates above ~0.7 V in. Predicts the falling edge ~0.85 ms after the positive zero crossing; measured ~0.8 ms |
| D1 (1N4148, optional, not used) | Decision 2026-10-28: empty spot, not bought. Not needed: the negative peak is ~2.1 V (1.51 VAC × √2) against Q1's 6 V base–emitter rating. Harmless if fitted. Untested |
| C1 (optional, not used) | Decision 2026-10-28: empty spot, not bought. Not needed: the firmware's 1.5 ms lockout already handles glitches. C1 only slows the rising edge (through R2), which adds a constant ~14 µs per nF to the lobe width. Heater detection looks at steps, so it cancels. Untested |
| Internal pull-up on GPIO6 | None. The firmware uses `input: true` and the external 10k only |
| Con line (D of Q2) | No series resistor or clamp. It sits on an exposed DIN pin; fine at ~5 V, but a place for ESD protection |

### Part pinouts: check your exact part

- **Q1 (2N2222A):** the footprint is E-B-C. PN2222A and 2N3904 match. onsemi's P2N2222A is commonly C-B-E and would be wired backwards. Check the datasheet for the part you buy.
- **Q2 (BS170):** D-G-S. A 2N7000 looks identical but is S-G-D.

### Decisions (2026-10-28)

| Topic | Decision |
| --- | --- |
| Remote port connector | Both: pads for a DIN socket (J2) and a 1×5 header (J1) on the same five signals. Solder one. Board is now 76 × 44 mm |
| Static-shock (ESD) protection | Skipped for 0.1.0. The perfboard has run daily without it |
| 10 µF + 100 nF on 5V | Dropped. The board only senses the machine's 5V through a divider and draws no power from it; the XIAO runs from USB |
| Q1 part | 2N2222A stays. Check the leg order of the exact part you buy |

### Open: is the remote-port ground isolated from mains?

Unknown. The XIAO's USB ground is tied to the remote-port Gnd, so if the machine's low-voltage ground is not isolated, the USB port's metal could be live. Meter check: machine plugged in and on, meter on AC volts (VAC), one probe on the remote port's Gnd pin, the other in the outlet's round ground hole. Near 0 V is good; anything more than a few volts means do not connect USB and a computer or charger. The case needs an answer before it is finished.

### Not done yet

- J2 pin-to-signal mapping and whether its shield legs go to Gnd (DIN socket session).
- Routing.

### Placement (2026-10-29)

Rev 3, 51.5 × 55.5 mm (rev 1: 88 × 45, rev 2: 76 × 44).

- **Bottom edge:** J2 DIN socket on the left, J1 header just above it and centred on it. The XIAO sits just right of J2. Its module edge is on the board edge, so the USB-C face sticks out 1.5 mm. That's the most possible: Seeed's drawing puts the USB-C face only 1.5 mm past the module, and the module and its pins must stay on the board.
- **Resistor grid** above J1 and the XIAO, all horizontal on one grid, numbered top-down: R1-R8 in channel order (Zero, trigger, Ready, 5V; one row each), R9-R13 (LEDs) in the next column, then Q1, Q2, D1, C1.
- **LEDs** along the top edge, centred on the combined width of J2 and the XIAO.
- **Test points** TP1-TP6 in the strip right of the XIAO.
- **Strain relief:** two cable-tie holes ("TIE") for J1's wires, inside the J2 outline.
- **Title:** three rows, "Fog Machine Controller" / "by GizmoGoody" / "v0.1.0". The revision is also etched in copper beside it.

`render_board.py` checks for overlaps, screw-head keep-outs and parts past the edge (none; the USB-C overhang is intentional and drawn as an assembly outline). No GPIO changes were needed.

**Optional parts leave no gap.** D1 (Q1 base to Gnd) and C1 (GPIO6 to Gnd) each sit *across* a signal and ground, not in line with it. An empty spot is simply not there; nothing needs a wire link.
