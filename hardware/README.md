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
