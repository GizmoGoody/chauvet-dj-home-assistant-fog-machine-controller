# Hardware files

🛠️ **Work in progress:** revision 8 (board Revision A) is routed in Fusion and ordered from OSH Park (2026-11-06); testing is next once it arrives. Preview it with `python3 hardware/render_board.py` and check it with `python3 hardware/check_board.py`.

> [!IMPORTANT]
> The circuit board's pins differ from the perfboard's. Rev 4 swapped the blue and green LEDs (IO2 (D1) **blue (Ready)**, IO3 (D2) **green (trigger)**). Revision 8 adds the fluid level strips on IO8 and IO9 and moves Ready to IO44 (D7) and power sense to IO43 (D6). The circuit-board firmware ([`firmware/fogmachinecontroller-pcb.yaml`](../firmware/fogmachinecontroller-pcb.yaml), 0.1.1) has the LED swap only; it still needs the revision 8 pins. The perfboard keeps firmware 0.1.0.

| File | What it is |
| --- | --- |
| `FogMachineController.sch` | Schematic (EAGLE 9 format) with its parts library embedded |
| `FogMachineController.brd` | Matching 50.0 × 50.0 mm two-layer board, OSH Park design rules, GND pour on the bottom layer. 30 parts, 28 nets. Four M2 corner holes (2.4 mm, 2.8 mm from the edges); two milled cable-tie slots |
| `pcb-checklist.md` | Pre-order checks a professional designer would make, with status |
| `freerouting.py` | Round trip to the FreeRouting autorouter: `export` writes a Specctra `.dsn` with the routing rules, `import` writes the routed `.ses` traces and vias back into the `.brd`. `link` adds a ground trace between two pads around locked copper, if the pour ever splits |
| `check_board.py` | Design-rule check of the routed board (script-built or exported from Fusion): clearances, connections, edge and screw keep-outs, tie slots, no vias under the XIAO, and the bottom ground pour in one piece. `python3 hardware/check_board.py hardware/FogMachineController.brd docs/images/board-bottom.png` also draws the bottom side with the pour |
| `render_board.py` | Draws the `.brd` to `docs/images/board-placement.png` for a quick look without Fusion, and reports overlaps, screw keep-outs and ratsnest crossings: `python3 hardware/render_board.py` (needs Pillow) |

Both open in Autodesk Fusion (upload them together so they stay linked) and import into KiCad.

The schematic uses net labels instead of drawn wires: every pin has a short stub labeled with its net name (GND, ZERO_IO, CON_IO, and so on). Supply rails use the + form (+5V, +3V3); POWER_IN runs from J4 to D2. Net names start with the FC-T pin word (ZERO, CON, READY, 5V, GND) or the J3 pin word (LEVEL, REFERENCE), with a suffix for where the net sits: _IN or _OUT at the remote port (CON_OUT drives the machine), _IO at the XIAO pin, _BASE / _GATE at a transistor, _ANODE at an LED (LED_RED_IO from the XIAO pin to R9, LED_RED_ANODE from R9 to the LED). It's electrically identical to a wired schematic.

| Ref | Part | Footprint |
| --- | --- | --- |
| U1 | Seeed XIAO ESP32-S3: solder it directly (on its own pin headers) **or** plug it into 2× 1×7 2.54 mm female headers soldered to the board | 2×7 through-hole per Seeed's `XIAO-ESP32-S3-DIP` footprint: 2.54 mm pitch, rows 15.24 mm apart, 21 × 17.8 mm module, USB-C overhangs the module by 1.5 mm. Pads 1.0 mm drill / 1.8 mm (Seeed: 0.889 / 1.524) so they take header pins and female-header tails. The module edge is on the board's bottom edge, so the USB-C face sticks out 1.5 mm (the most possible with the module and its pins on the board) |
| J1 | Remote port, header option | 1×5 header: ZERO, CON, READY, 5V, GND (FC-T names on the silkscreen). Sits just below the resistor grid, centred on J2. Two pairs of cable-tie slots below it, for a standard 2.5 mm tie around a 6 mm MIDI cable |
| J2 | Remote port, DIN socket option | uxcell 5-pin 180° right-angle DIN PCB socket (Amazon), footprint from the measured part. Its pin pattern matches the TruConnect 20-0551 datasheet. Pins 1-5: 1.4 mm holes, 2.4 mm pads (pins are 0.52 × 1.0 mm), rows 12.5 and 15.0 mm behind the face. Two metal front legs (0.9 × 0.22 mm): plated 1.2 mm holes, 2.0 mm pads, 10.0 mm apart, 3.0 mm behind the face, **no net** (they anchor the socket, isolated from the circuit). Body 19.84 wide × 15.2 deep × 19.75 high; opening ø14.0, centre 10.0 above the board. Front face 1.4 mm past the bottom edge (silkscreen body outline, overhang on the assembly layer, pins 1-5 numbered). Same five signals as J1, standard DIN numbering (cable test 2026-10-30): **1 5V, 2 Ready, 3 Zero, 4 Con, 5 Gnd**. Fit J1 **or** J2 |
| Q1 | 2N2222A (what the perfboard uses) | TO-92, E-B-C (pads lettered) |
| Q2 | BS170 | TO-92, D-G-S (pads lettered) |
| D1 | 1N4148, optional, not used: empty spot, not in the shopping list | DO-35. Polarised: square pad and heavy band = cathode (pin 1, IPC-7351) |
| C1 | GPIO6 filter capacitor, optional, not used: empty spot, not in the shopping list. Ceramic (C0G or X7R), not polarised | Radial, 5.08 mm |
| R5, R6 | 10k Zero base, 10k GPIO6 pull-up | Axial DIN0207, 0.4" pitch (same for all resistors; values printed on the board). Numbered by position: columns left to right, each bottom to top |
| R7, R8 | 1k BS170 gate, 10k gate pull-down | |
| R2, R4 | 5.1k / 10k Ready divider | |
| R1, R3 | 5.1k / 10k 5V sense divider | |
| R9–R13 | LED resistors: 330 red, 100 blue, 330 green, 330 yellow, 100 white | |
| R14, R15 | 330 Ω series resistors for the fluid level strips: R14 level strip (IO8), R15 reference strip (IO9). They protect the touch pins from static | Same axial footprint. Kept as R14/R15 outside the column numbering (decided 2026-11-04) |
| J4, D2 | Optional external 5V power in: J4 1×2 header (1 5V, 2 GND), D2 1N5817 Schottky diode (1 A) from J4 to the XIAO's 5V pad | J4: 1×2 2.54 mm header standing at the right edge beside the XIAO, so its wire exits the side. D2: DO-41, 10.16 mm pitch, 1.0 mm drill, standing right below J4 at the right edge; square pad and band = cathode (bottom). Power the board from J4 **or** USB-C. D2 keeps the two from back-feeding each other if both are connected (Seeed's guidance for powering a XIAO through its 5V pin). It drops about 0.3–0.45 V. Skip both parts if you use USB-C |
| J3 | Fluid level strips: 1 LEVEL, 2 REFERENCE, 3 GND | 1×3 2.54 mm header at the left edge. GND is optional: leave it empty. Only if DIN pin 5 alone proves too weak in use, run a wire from it to a ring terminal on a machine chassis screw (about 25% more signal in tests). Before ever fitting it, measure AC and DC volts between pin 5 and the chassis with the machine on (pin 5 to chassis measured about 3 MΩ unplugged) |
| LED1–LED5 | 5 mm LEDs, left to right: red, blue, green, yellow, white (labelled on the silkscreen) | 2.54 mm pitch. Square pad = cathode (pin 1, IPC-7351); + marks the anode, the bar the cathode (flat side). Leads bent 90° so the LED points past the top edge |

## Circuit validation (2026-10-28)

Checked against the netlist in `FogMachineController.sch`, the firmware's GPIO6 code, and the measurements in the Findings Log. Not bench-tested unless stated.

| Check | Result |
| --- | --- |
| Netlist matches README GPIO map | ✅ All 28 nets, 30 parts (J2 added 2026-10-28 on the same nets as J1; fluid level R14, R15, J3 and external 5V J4, D2 added 2026-11-04) |
| Ready / 5V dividers (5.1k/10k) | ✅ ~3.3 V from 5.0 V; under the ESP32-S3's 3.6 V limit up to ~5.4 V in |
| Zero stage (R5 10k, Q1, R6 10k) | ✅ Q1 saturates above ~0.7 V in. Predicts the falling edge ~0.85 ms after the positive zero crossing; measured ~0.8 ms |
| D1 (1N4148, optional, not used) | Decision 2026-10-28: empty spot, not bought. Not needed: the negative peak is ~2.1 V (1.51 VAC × √2) against Q1's 6 V base–emitter rating. Harmless if fitted. Untested |
| C1 (optional, not used) | Decision 2026-10-28: empty spot, not bought. Not needed: the firmware's 1.5 ms lockout already handles glitches. C1 only slows the rising edge (through R6), which adds a constant ~14 µs per nF to the lobe width. Heater detection looks at steps, so it cancels. Untested |
| Internal pull-up on GPIO6 | None. The firmware uses `input: true` and the external 10k only |
| Con line (D of Q2) | No series resistor or clamp. It sits on an exposed DIN pin; fine at ~5 V, but a place for ESD protection |

### Part pinouts: check your exact part

- **Q1 (2N2222A):** the footprint is E-B-C. PN2222A and 2N3904 match. onsemi's P2N2222A is commonly C-B-E and would be wired backwards. Check the datasheet for the part you buy.
- **Q2 (BS170):** D-G-S. A 2N7000 looks identical but is S-G-D.

### Decisions (2026-10-28)

| Topic | Decision |
| --- | --- |
| Remote port connector | Both: pads for a DIN socket (J2) and a 1×5 header (J1) on the same five signals. Solder one. Board is now 50 × 50 mm |
| Static-shock (ESD) protection | Skipped for 0.1.0. The perfboard has run daily without it |
| 10 µF + 100 nF on 5V | Dropped. The board only senses the machine's 5V through a divider and draws no power from it; the XIAO runs from USB |
| Q1 part | 2N2222A stays. Check the leg order of the exact part you buy |

### Is the remote-port ground isolated from mains? (checked 2026-10-30)

**Result: no direct connection to mains; only a weak leak, no measurable AC under load.** The USB-C shell is part of the XIAO and is tied to its GND, which is the same net as DIN Gnd, so the question mattered for the USB port. Measured on the author's machine (Hurricane 1600) through the remote cable's green Gnd lead and its bare wire, with a Fluke 117.

| Check | Setup | Result |
| --- | --- | --- |
| A: continuity | Machine unplugged and off; meter verified by touching probes together. Green lead and bare wire to the plug's ground pin, hot blade and neutral blade; green to bare wire | All open (OL) |
| B: normal AC volts | Machine plugged in and on, cable plugged in, no USB; probe in the round ground hole of a second socket (the machine's plug fills its own). Controller unplugged from the cable | Green 5.5–7.5 V drifting, bare 4.5–5.5 V drifting; a minute later 1.5 V on both |
| B: normal AC volts | Same, controller plugged onto the cable | Green about 35 V steady, bare about 18 V steady |
| B: LoZ (Fluke AUTO-V / LoZ) | Same, controller plugged on, machine on | Green 0.1 V (display showed DC), bare 0.0 V |

**What this shows:** the voltages on the normal high-impedance meter are ghost voltage, a weak capacitive leak through the machine's transformer or noise filter with almost no current behind it. The LoZ reading loads the wire with roughly 3 kΩ (per Fluke) and it collapsed to about 0 V, so the leak current is on the order of tens of microamps at most. The Gnd lead has no hard connection to mains.

**What is not proven:** the ~35 V steady reading with the controller attached was higher than expected and is unexplained. The test was one machine, one outlet, one state (machine on, probably not mid-heat), and the outlet's ground quality was assumed. A failed noise-filter part inside the machine could change this. Not tested: LoZ with the controller unplugged, with the heater on, or with the USB side attached to a computer or charger.

**Shield (2026-10-30):** the stock FC-T has no shield or drain wire; Chauvet's own remote runs all five signals unshielded. So the cable's bare drain wire (it goes only to the plug shell, not to Gnd) stays unconnected at the controller (trim or tape it off), and the DIN socket's metal housing and front legs stay mechanical only, not tied to Gnd. Tying them to Gnd could also connect to whatever the machine's own socket shell is wired to, which is unknown. If noise ever appears, try a small capacitor from shell to Gnd before a direct wire.

**User rule (decided 2026-10-30):** power the controller from a normal USB wall adapter, and don't connect a computer to its USB while it is plugged into the machine (unplug the remote cable first to flash; later updates are over Wi-Fi). A precaution, not a warning: the measured risk is low.

**Case and USB (decided 2026-10-30):** the USB-C port stays accessible on the case's bottom edge, and the docs do not recommend a USB isolator; the user rule above covers the one case where it would matter. If a bare reading above a few volts ever appears in LoZ mode (in this machine or another), treat Gnd as live and keep USB disconnected. A pad change cannot separate the USB shell from Gnd; any fix is at system level (isolated supply, USB isolator, no exposed USB in the case, or an isolating interface on the remote port).

Other machines: repeat the checks. Do not assume the same result.

### Not done yet

- Isolation check done 2026-10-30 (see above): no hard mains tie. Decided: USB-C stays accessible on the case's bottom edge; no USB isolator recommendation.
- Circuit-board firmware for revision 8: touch sensors on IO8 and IO9, Ready on IO44, power sense on IO43 (the LED pins match 0.1.1).
- The remaining checks in `pcb-checklist.md`: parts list, OSH Park's design-rule check and Gerber preview (upload the `.brd` to OSH Park; it accepts EAGLE boards and fills the ground pour itself).

### Placement (2026-10-29, fluid level 2026-11-04)

Revision 8, 50.0 × 50.0 mm with 2.8 mm rounded corners, concentric with the screw holes (rev 1: 88 × 45, rev 2: 76 × 44, rev 3: 51.5 × 55.5, rev 4-5: 50 × 50).

- **Bottom edge:**
  - The XIAO's USB-C face sticks out 1.5 mm. The J2 DIN socket's front face sticks out 1.4 mm (moved down 0.9 mm on 2026-11-01). That leaves 1.0 mm of board between its front-leg holes and the edge, with the pad copper 0.6 mm from the edge (OSH Park minimum 0.38 mm).
  - J1 sits just below the resistor grid, with the FC-T names (ZERO, CON, READY, 5V, GND) above its pins.
  - Under J1: two pairs of cable-tie slots (3.0 × 1.5 mm, milled; TIE centred below each upper slot and above each lower slot) for a 6 mm MIDI cable, 6 mm between the inner edges of each pair. The low pair sits about 2.8 mm above the edge; the upper pair is 6.1 mm higher (both moved down 0.9 mm with J2), just below J2's pins 4 and 5 with about 0.6 mm of board between slot and pad. Both pairs sit inside the J2 outline, which is empty when J1 is used.
- **Title:** rotated, left of J2: "Fog Machine Controller" / "by GizmoGoody" in silkscreen, and the board revision ("Revision A") etched in copper.
- **Parts:**
  - One resistor grid; Q1, D1, C1 and Q2 (bottom to top) sit evenly spaced in a column beside it, labels on the right. Transistor pads are lettered (Q1 E B C, Q2 D G S). D1's label is inside its outline.
  - Part arrangement as in rev 4 (rev 5's re-shuffle was undone). `render_board.py` counted 39 ratsnest crossings before routing (rev 7: 31, rev 3: 83).
  - **Numbering by position:** complete columns left to right, each column bottom to top: R1-R4, R5-R8, then R9-R13, which also match LED1-LED5.
  - **Fluid level (revision 8):** J3 at the left edge, labels LEVEL, REFERENCE, GND beside it; R14 (level) and R15 (reference) between J1 and J2. Their touch pins IO8 and IO9 are on the XIAO's side facing them, so the strip traces stay short and don't run under the XIAO.
  - **External 5V (revision 8, moved 2026-11-06):** D2 and J4 in one row just above the XIAO, D2's cathode at the XIAO's 5V corner; J4's labels 5V and GND above its pins, so the power wire leaves at the right edge. Q1 and D1 moved up to make room, and the title block moved up 0.6 mm.
  - **J2 and U1 are about 0.9 mm apart** (measured uxcell body, XIAO datasheet size).
  - Where a resistor connects better turned round, its two pins are swapped in the netlist instead. The copper is the same and every label is upright.
  - Resistor footprint: standard DIN0207 (0.8 mm drill, 1.6 mm pads, 10.16 mm pitch). The silkscreen outline matches the real 2.5 mm body; refdes and value are centred inside it, refdes on top, on a 3.7 mm row pitch.
- **LEDs** along the top edge, 8 mm apart, centred on J2 + XIAO, pads about 4 mm in from the edge. Refdes above the pads, colour names below. Left to right LED1-LED5: RED, BLUE, GREEN, YELLOW, WHITE.
- **Routing (2026-11-06):** Fusion Electronics autorouter, then checked here with `check_board.py` (0 problems). Both layers, 4 vias, about 600 mm of top and 124 mm of bottom traces, so the bottom ground pour stays nearly whole (77% of the board). 0.25 mm signals, 0.5 mm for +5V and POWER_IN, 0.2 mm clearance, 0.5 mm from the board edge and tie slots, nothing in the screw-head areas, no vias under the XIAO. The fluid level nets (net class "touch") are 0.25 mm, keep 0.5 mm from all other copper (each other and the pour included) and have no vias, about 9–10 mm per segment. GND is the bottom pour (0.3 mm isolation, thermal reliefs), in one piece. The XIAO ESP32-S3 uses its external U.FL antenna, so there's no antenna keep-out.
- **Rules in the files:** the `.brd` and `.sch` carry every routing rule, so Fusion's autorouter and DRC follow them: net classes default (0.25 mm, 0.2 mm clearance), touch (0.25 mm, 0.5 mm to everything) and power (0.5 mm, 0.5 mm to touch); copper 0.5 mm from the edge; restrict areas (keep-outs): tRestrict + bRestrict discs of 2.5 mm radius at the four screws and 0.5 mm around each tie slot, tRestrict over the copper revision text, vRestrict under the XIAO. One rule Fusion can't hold: no vias on the touch nets; `check_board.py` checks it.
- **Earlier route:** FreeRouting via `freerouting.py` (2026-11-04, old placement): 5 vias, 246 mm top, 480 mm bottom, pour 67%. Replaced by the Fusion route for fewer vias and a fuller ground pour. `freerouting.py` stays as the alternative router.

**Optional parts leave no gap.** D1 (Q1 base to Gnd) and C1 (GPIO6 to Gnd) each sit *across* a signal and ground, not in line with it. An empty spot is simply not there; nothing needs a wire link.
