# PCB checklist

The things a professional board designer would check before ordering. Started 2026-10-29. Update the status as each item is handled.

| # | Item | Status |
| --- | --- | --- |
| 1 | **Shield and chassis grounding.** Decide whether the DIN socket's shield legs (J2 pads 6-8) go to Gnd. Depends on the isolation check. | Open (DIN socket and isolation sessions) |
| 2 | **Case height.** The XIAO on female headers sits about 8.5 mm higher than soldered direct; the case and its USB-C opening must suit whichever you choose. The USB-C face sticks out 1.5 mm past the board edge. | Open (case design) |
| 3 | **Under the XIAO.** It has pads on its underside. When it's soldered flat, keep bare copper and vias out from under it. | Open (routing) |
| 4 | **Trace widths and clearances.** 0.25 mm signal traces are enough here. Keep copper about 0.5 mm from the board edge and clear of the M2 screw heads (2.5 mm keep-out). | Open (routing) |
| 5 | **Ground pour.** Use thermal-relief connections on ground pads so they're easy to hand-solder, and give the Zero stage (Q1 emitter) a short path to ground. | Open (routing) |
| 6 | **Test points.** TP1-TP6: GND, 3V3, ZC (GPIO6), TRIG (GPIO7), RDY (GPIO8), 5VS (GPIO9). 1.0 mm holes for Keystone 5000-series loops (optional) or a bare probe. | Done 2026-10-29 |
| 7 | **Strain relief.** Two 2.2 mm cable-tie holes ("TIE") for the wires on the J1 header. They sit inside the J2 outline, which is unused when J1 is fitted. | Done 2026-10-29 |
| 8 | **Parts list and assembly drawing.** Exact part numbers, D1 and C1 marked "do not fit", and a one-page assembly picture. | Open |
| 9 | **Fab files.** Run the design-rule check against OSH Park's rules, then check the Gerbers in their previewer before ordering. | Open (after routing) |
| 10 | **Revision on copper.** "v0.1.0" etched in the top copper layer, not connected, under solder mask, with a no-trace area around it. Survives worn silkscreen. | Done 2026-10-29 |
