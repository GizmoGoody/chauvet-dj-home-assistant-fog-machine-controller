# PCB checklist

The things a professional board designer would check before ordering. Started 2026-10-29. Update the status as each item is handled.

| # | Item | Status |
| --- | --- | --- |
| 1 | **Shield and chassis grounding.** DIN socket metal legs: the planned uxcell socket has no shield legs, only 2 metal front legs. They solder into plated holes that connect to no net, so they hold the socket down but stay isolated from the circuit (a cable that ties pin 2 to its shell can't short anything on the board). | Done 2026-11-01 (J2 pads S1/S2, no net) |
| 2 | **Case height.** The XIAO on female headers sits about 8.5 mm higher than soldered direct; the case and its USB-C opening must suit whichever you choose. The USB-C face sticks out 1.5 mm and the DIN socket's front face 1.4 mm past the board edge. LEDs: bend leads at least 2 mm from the body; solder them with an alignment comb; fix them in the case with clear epoxy, hot glue or 5 mm LED clips. | Open (case design) |
| 3 | **Under the XIAO.** It has pads on its underside. When it's soldered flat, keep bare copper and vias out from under it. | Done 2026-11-04: no vias under it; traces there are under solder mask |
| 4 | **Trace widths and clearances.** 0.25 mm signal traces are enough here. Keep copper about 0.5 mm from the board edge and clear of the M2 screw heads (2.5 mm keep-out). | Done 2026-11-04 (0.25 mm signals, 0.5 mm power, checked by `check_board.py`) |
| 5 | **Ground pour.** Use thermal-relief connections on ground pads so they're easy to hand-solder, and give the Zero stage (Q1 emitter) a short path to ground. | Done 2026-11-04: bottom pour with thermal reliefs, one piece; Q1's emitter sits in it |
| 6 | **Test points.** Added in rev 3, removed in rev 4: the J1 header pins already give the machine-side signals, and the XIAO's pins are reachable. | Dropped 2026-10-29 |
| 7 | **Strain relief.** Two pairs of milled 3.0 × 1.5 mm slots (TIE centred below each upper slot and above each lower slot) for standard 2.5 mm cable ties around a 6 mm MIDI cable on J1, 6.1 mm apart; the upper pair keeps about 0.6 mm of board from J2's pins 4 and 5. They sit inside the J2 outline, which is unused when J1 is fitted. (Rev 3's 2.2 mm round holes were too small: a 2.5 × 1 mm tie has a 2.7 mm diagonal.) | Done 2026-10-29 |
| 8 | **Parts list and assembly drawing.** Exact part numbers, D1 and C1 marked "do not fit", and a one-page assembly picture. | Open |
| 9 | **Fab files.** Run the design-rule check against OSH Park's rules, then check the Gerbers in their previewer before ordering. | Open: upload the `.brd` to OSH Park (it accepts EAGLE boards) |
| 10 | **Revision on copper.** The board revision ("Revision 8", replacing "v0.1.0" on 2026-11-04) etched in the top copper layer only (third row of the title), not connected, under solder mask, with a no-trace area around it. Survives worn silkscreen. | Placed 2026-11-04 |
| 12 | **Final board revision text.** Set the revision etched in copper (item 10) to its final value before the board is finalised and ordered. | Open |
| 13 | **Fluid level traces (LEVEL_IO, REFERENCE_IO, LEVEL_IN, REFERENCE_IN).** Touch inputs read tiny capacitance changes, so per Espressif's touch-sensor design guidance: keep them short and thin (0.2–0.25 mm), route them away from the LED, CON and Wi-Fi-antenna area, don't run them in parallel with other signals, and keep the ground pour and other copper back from them and from J3's LEVEL and REFERENCE pads (0.5 mm here: EAGLE net class "touch"). No vias in them. | Done 2026-11-04: 0.25 mm, 0.5 mm clearance, no vias, about 20 mm each |
| 11 | **Polarity marks.** D1 and the LEDs: square pad = cathode (pin 1, IPC-7351), plus a band or bar. C1 is ceramic and not polarised. Q1/Q2: flat-face outline. | Done 2026-10-29 |
