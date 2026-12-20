# Chauvet DJ Home Assistant Fog Machine Controller

An ESPHome controller that plugs into the wired remote port of a **Chauvet DJ Hurricane 1600** fog machine and puts it into Home Assistant: monitoring (off, warming up, reheating, ready, heater on), control (burst, hold-to-fog, timer, continuous), safety interlocks, and calibrated variable fog output.

> [!NOTE]
> 🚧 **Firmware 0.2.10 runs on the circuit board (Revision A) on my machine; the case is still a work in progress.** The perfboard build is archived. The fluid level gauge is on the board and being recalibrated. Check the [status](#status) table and [changelog](#changelog) to see where things stand.

<!-- PHOTO: hero shot of the finished controller plugged into the fog machine -->
_📷 Photo coming soon: the controller on the fog machine._

## Status

| Part | Status |
| --- | --- |
| Remote port reverse-engineering | ✅ Done |
| Firmware (ESPHome) | ✅ 0.2.10 on the circuit board, running on my machine (last release: [v0.1.0](https://github.com/GizmoGoody/chauvet-dj-home-assistant-fog-machine-controller/releases/tag/v0.1.0)) |
| Dashboard card | ✅ 0.5.0 (pre-release) ([Dashboard card](#dashboard-card)) |
| Variable output | ✅ Calibrated (Volumetric, default table) |
| Heater detection | ✅ Working |
| Breadboard prototype | ✅ Done |
| Perfboard build | ✅ Done; archived 2026-12-14 (replaced by the circuit board) |
| Circuit board (PCB) | 🛠️ Revision A built 2026-12-11, testing on the machine |
| Fluid level gauge | 🛠️ On the circuit board; recalibrating for the board's strips |
| Case | 🛠️ Designing (will be on Printables) |
| Board ordering link | ⏳ After the PCB is tested |

## Changelog

| Date | Update |
| --- | --- |
| 2026-12-20 | **Firmware 0.2.10**: built-in Freezin' Fog curve derived from the new Swamp Juice curve (scaled by the two fluids' Nov 3 ratio; not measured, roughest below about 300 mL). Calibrate Freezin' Fog to replace it |
| 2026-12-20 | **Firmware 0.2.9**: built-in Swamp Juice curve replaced with the full-tank Revision A run (31 points to 2,416 mL, EMPTY at 163 mL); 100% now comes from the selected fluid's own full-tank curve when it has one |
| 2026-12-20 | **Firmware 0.2.8**: strip check fix (a reading dropping on the other strip no longer counts as a response) |
| 2026-12-20 | **Firmware 0.2.7**: level curve calibration starts with a strip check (touch each strip) that catches unplugged or swapped strip leads; strip problems during a run send a notification, and a run with them isn't saved |
| 2026-12-20 | **Firmware 0.2.6**: level curve calibration takes the scale reading itself (tank out of the machine, on the scale, lid off) instead of the weight of each pour; the empty point also saves the tank's empty weight |
| 2026-12-19 | **Firmware 0.2.5**: builds on ESPHome 2026.12 (it leaves out the timer driver the zero-cross output needs, so the firmware now asks for it). Needs ESPHome 2026.12 or later |
| 2026-12-19 | **Firmware 0.2.4** (fluid gauge): **Set current volume**, **Set current percentage** and **Set current weight** re-anchor the gauge at any fill level, e.g. after moving the machine (weight: the whole jug on a scale, minus the new **Tank empty weight**). **Set empty** is now **Set drained**; Set full is gone |
| 2026-12-15 | **Firmware 0.2.3**: **Failsafe** (Fog Machine Controller, diagnostic, device class Problem) is on while the board shows solid yellow: Home Assistant was gone longer than Disconnect Failsafe Delay and Mode was dropped to Manual. It clears when a Mode is set again |
| 2026-12-14 | **Fluid curve chart**: a template sensor and two dashboard cards (ApexCharts or Plotly) in [`homeassistant/`](homeassistant/) that plot the selected fluid's calibration curve, with EMPTY, LOW and FULL lines and the current level |
| 2026-12-14 | **Dashboard card 0.5.0 (alpha)**: back to the earlier card's look and options on Home Assistant's own controls: Brand matte black over any theme; Console raised keys; Mode and Output Method buttons with `icons` / `labels` (icon-only buttons take half a row); the selected mode's icon in the mode's color; captions under number values |
| 2026-12-14 | **Dashboard card 0.5.0 (next)**: works with firmware 0.2.2 (Zero, Fogging, Countdown, as 0.4.3); published as pre-releases (`v0.5.0-alpha.N`) by a GitHub workflow on every card change |
| 2026-12-14 | **Dashboard card 0.4.3** (for firmware 0.2.x): finds **Zero**, **Fogging** and **Countdown**; Output Method and Output hide unless Zero is Connected; the fog and the green LED follow Fogging; Countdown in State content; the Last changed workaround is gone (Status no longer ticks) |
| 2026-12-14 | **Firmware 0.2.2**: split into packages ([`firmware/fog-machine-controller/`](firmware/fog-machine-controller/)): core, fluid gauge, fluid estimate; your device config ([`fogmachinecontroller.yaml`](firmware/fogmachinecontroller.yaml)) fetches them from GitHub. Without the fluid gauge package there are no fluid devices or entities |
| 2026-12-14 | **Firmware 0.2.1**: Powered comes on with the Zero signal as well as the 5V (within about a second of mains on); **Power switch** setting and **Power** entity for a smart plug; no fog while the gauge reads empty (Status "Fluid Empty"); Fluid low and Fluid empty notifications (on by default); stroke-count fluid estimate for comparison with the gauge |
| 2026-12-12 | **Circuit-board firmware 0.2.0** ([`fogmachinecontroller.yaml`](firmware/fogmachinecontroller.yaml)): the perfboard firmware 0.2.0 with the Revision A pins (blue/green LEDs swapped, Ready on GPIO44, power sense on GPIO43, logs on USB) and the fluid level gauge (touch strips on GPIO8 and GPIO9, three new devices). Builds on ESPHome 2026.11. The perfboard firmware is archived in [`firmware/archive/`](firmware/archive/) |
| 2026-11-02 | **Perfboard firmware 0.2.0**: Status no longer counts down in Timer mode; new **Countdown** (when the current Timer fogging or interval, or Manual Burst, ends) and **Fogging** (trigger active); Zero-Cross Signal is now **Zero** and keeps its last reading while the machine is off; Zero-Cross Rejected Edges is now **Zero Rejected Edges**; Output and Output Method read Unknown while Zero is Disconnected |
| 2026-11-01 | **Dashboard card 0.4.2**: the tap note is the description of Interactions; the icon no longer grows while pressed; the editor keeps a Transparent caret default when its last range is removed, and Ring opacity with no rings; editor regression test (`tests/card/keep.cjs`) |
| 2026-11-01 | **Dashboard card 0.4.1**: Expanded on load sets the state at each page load (taps no longer stored in the browser); Power is Home Assistant's sliding switch; fog `text` kept when the effect is turned off; the tap note is the Fog Machine section's description |
| 2026-11-01 | **Dashboard card 0.4.0**: Power feature (a switch's on and off, second after LEDs); Output Method and Output hide unless Zero-Cross Signal is Connected or last read Connected (it reads Unknown while the machine is off); Transparent for every color, a thin white outline on carets and rings; the caret no longer blocks presses on the icon; Last changed ignores countdown ticks; editor: "header" for the always-visible row, Fog text is Text, helper text, note that a tap shows or hides the features; entities found by entity ID only; needs Home Assistant 2025.10 |
| 2026-11-01 | **Dashboard card 0.3.3**: Wind direction and Wind speed pickers list only weather entities that report it and sensors of that device class; helpers reworded |
| 2026-11-01 | **Dashboard card 0.3.2**: Fog and Wind are sections inside Fog Machine in the editor, laid out as Home Assistant's own (nested sections, helpers, features-list rows and Add buttons); smaller caret; thinner outline on a transparent caret; clearer Wind direction and Wind speed helpers |
| 2026-11-01 | **Dashboard card 0.3.1**: editor back to the tile card's own sections plus two of the card's: Fog Machine (style, display and fog options) and Wind |
| 2026-11-01 | **Dashboard card 0.3.0**: `fog` group (`effect`, `opacity`, `text`, `drift`) replaces `fog_effect` and `fog_text`; `wind.align` (card or true north); later ranges override earlier ones; ranges reorder by dragging; transparent caret is a white outline, other colors solid; tighter rings and caret; Wind Direction and Wind Speed in State content; Output and Output Method show Not compatible without the Zero lead; Wind in its own editor section; Brand is plain matte black; with the machine off the Mode button stays selected but uncolored |
| 2026-11-01 | **Dashboard card 0.2.3**: with the machine off, the mode letter hides and no Mode button shows as selected |
| 2026-11-01 | **Dashboard card 0.2.2**: Wind editor: numbers only (entities in YAML), Default color above the ranges, directions wrap 0 to 359 |
| 2026-11-01 | **Dashboard card 0.2.1**: caret shows only when configured (`default` alone colors every speed); `rings` takes `opacity` and `ranges`; fog drifts from a quarter of the way across; mode letter stays put |
| 2026-10-31 | **Dashboard card 0.2.0**: [Wind](#wind): caret colored by speed, direction rings, fog that drifts with the wind; optional mode badge |
| 2026-10-31 | **Dashboard card 0.1.2**: Mode taps no longer get lost while Status counts down; mode letter tucked onto the icon; number captions in Title Case (short with Active mode features only), none on sliders (the name shows while dragging); WiFi Signal in State content |
| 2026-10-31 | **Dashboard card 0.1.1**: the card keeps the device's Status as `entity` (readable; missing gives the tile card's "Specify an entity"); mode letter on the icon; full entity names on hover; captions under number values; new defaults |
| 2026-10-31 | **Dashboard card 0.1.0** ([`dist/fog-machine-card.js`](dist/fog-machine-card.js)): a tile card for the Fog Machine device with the controller's LEDs, Mode, Manual (Burst and hold-to-fog Deadman), Timer and Output features, a Brand style and a fog animation |
| 2026-10-29 | **Circuit-board firmware 0.1.1** ([`fogmachinecontroller-pcb.yaml`](firmware/fogmachinecontroller-pcb.yaml)): blue and green LED pins swapped to match the board. The perfboard firmware stays 0.1.0. Board placement final (50 × 50 mm) |
| 2026-10-27 | **Firmware 0.1.0.** Three Output Methods (Volumetric, Stroke, Phase) with a calibration table and an in-firmware calibration run; heater detection from mains sag; three devices in Home Assistant; no-Zero fallback with a notification |
| 2026-10-23 | Repo created. Firmware, Home Assistant files, schematic, and first PCB placement published |
| 2026-10-22 | Zero-cross input added; first variable-output build |
| 2026-10-21 | Recorded and analyzed the FC-T remote's Output dial at every setting |
| 2026-10-18 | Moved from breadboard to perfboard |
| 2026-10-16 | Project started |

## Summary

The Hurricane 1600 comes with the FC-T timer remote. This replaces it with an ESP32 that Home Assistant can see and control:

- **Four ways to fog:** tap-to-burst, press-and-hold "deadman" (only fogs while held), timer, and continuous
- **Knows the machine's state:** off, warming up, reheating, or ready, read from the remote port, plus whether the heater is on, read from the sag it causes on the mains
- **Fails safe:** fog stops the instant the machine isn't ready, loses power, or Home Assistant goes away too long
- **Calibrated variable output:** one Output % setting for every mode, where 10% means 10% of the fluid
- **Five status LEDs** that mirror the machine's own tank lights, plus trigger, power, and error

Everything here is 5 V or less. Nothing touches the machine's mains wiring; the controller plugs into the same port the stock remote uses.

## Definitions

| Term | Meaning |
| --- | --- |
| **Remote port** | The 5-pin DIN "Manual Remote" socket on the back of the machine |
| **Ready** | The heater is hot enough to make fog (blue tank light) |
| **Con** | The remote port's trigger line |
| **Zero** | The remote port's zero-cross reference: a low-voltage copy of the mains AC wave |
| **Stroke** | One push of the fluid pump. It makes one per AC cycle, 60 per second |
| **Deadman** | A control that only works while you're actively holding it |

## How the remote port works

I couldn't find a pinout anywhere, so I worked it out with a multimeter, then confirmed the names from the labels printed on the FC-T remote's circuit board.

| DIN pin | FC-T label | Function | My cable's lead | Measured |
| --- | --- | --- | --- | --- |
| 1 | 5V | 5 V from the machine (low current; can't power an ESP32) | Black | ~5.0 V when the machine is on |
| 2 | Ready | High when the heater is ready | Blue | ~700 Ω source impedance |
| 3 | Zero | Mains zero-cross reference | Red | 1.51 VAC unloaded, 1.37 VAC into 10k, 60 Hz, 0 VDC |
| 4 | Con | Fog trigger | White | ~5 V at idle |
| 5 | Gnd | Ground | Green | |

DIN pin numbers are the standard 5-pin 180° numbering (as on a MIDI cable). With the notch up:

```
Plug, looking at the pins:      1   4   2   5   3
Socket, looking into the holes: 3   5   2   4   1
```

A plug face is the mirror image of a socket face. A normal straight-through MIDI cable connects pin 1 to pin 1 and so on, so both of its plugs read the same.

> [!TIP]
> Wire colors differ between cables (the FC-T's internal wires don't match mine). Always go by pin number.

> [!IMPORTANT]
> Use a cable with all 5 pins wired. Known good: [Cable Matters 5-pin DIN MIDI cable](https://a.co/d/002A4YY9) (each pin has its own wire, and the shield goes to the plug shell, not to pin 2). If Ready never turns on with a MIDI cable, try a different cable. That's harmless: Ready just reads "not ready" and nothing fogs.

![Inside the FC-T remote: its circuit board's silkscreen labels the five pins Zero, Con, Ready, 5V and Gnd](docs/images/fct-board-pinout.jpg)

_The FC-T's circuit board, with the pin names printed on it._

**Con** is the trigger. The machine holds it at about 5 V; pull it to ground and the pump runs. A small MOSFET (BS170) does the pulling.

**Zero** is short for *zero-cross*. It's a small AC signal that follows the machine's mains power, so it marks the moments the mains voltage crosses zero volts, 120 times a second. On its own it does nothing. The FC-T uses it to *time* the Con line within each AC cycle, which is how its Output dial reduces fog. This controller uses it the same way for [variable output](#variable-output), and also for [heater detection](#heater-detection).

## Materials

| Part | Qty | Notes |
| --- | --- | --- |
| Seeed Studio XIAO ESP32-S3 | 1 | On female headers so it's removable |
| BS170 N-channel MOSFET | 1 | Pulls Con to ground |
| 2N2222A NPN transistor | 1 | Zero-cross input (2N3904 works too). Check the leg order is E-B-C for your exact part |
| 10 kΩ resistor | 5 | |
| 5.1 kΩ resistor | 2 | |
| 1 kΩ resistor | 1 | |
| 330 Ω resistor | 3 (5 on the circuit board) | Red, green, yellow LEDs. The circuit board uses two more for the fluid level strips (R14, R15) |
| 100 Ω resistor | 2 | Blue, white LEDs |
| 5 mm LEDs | 5 | Red, green, blue, yellow, white |
| 5-pin DIN cable | 1 | All 5 pins wired. Most MIDI cables only wire 3! Known good: [Cable Matters 5-pin DIN MIDI cable](https://a.co/d/002A4YY9) |
| 1×5 female header (or 5-pin DIN socket) | 1 | Remote port connection on the circuit board. You solder whichever suits you. The DIN footprint fits the uxcell "5 Pcs DIN 5 Pin PCB Mounting Female Sockets" (Amazon): right-angle, 5 pins + 2 metal front legs |
| 1×3 male header (circuit board, fluid level) | 1 | J3: LEVEL, REFERENCE, GND to the copper strips on the tank. GND is the optional chassis wire, left empty by default |
| 1×2 male header + 1N5817 diode (circuit board, optional) | 1 each | J4 and D2: external 5V power in instead of USB-C. Skip both if you use USB-C |
| Cable tie, 2.5 mm wide (optional) | 1 | Strain relief for the wires on the 1×5 header |
| Perfboard | 1 | Until the PCB is ready |

## Circuit

![Schematic](docs/images/schematic.svg)

| GPIO | XIAO pad | Perfboard (archived) | Circuit board (Revision A, board revision 8) |
| --- | --- | --- | --- |
| 1 | D0 | Red LED: heater on | same |
| 2 | D1 | Green LED: trigger active | **Blue LED: ready** |
| 3 | D2 | Blue LED: ready | **Green LED: trigger active** |
| 4 | D3 | Yellow LED: error | same |
| 5 | D4 | White LED: machine power | same |
| 6 | D5 | Zero-cross input | same |
| 7 | D8 | Trigger (BS170 gate) | same |
| 8 | D9 | Ready input | **Fluid level: level strip (touch)** |
| 9 | D10 | Power sense | **Fluid level: reference strip (touch)** |
| 43 | D6 | not used | **Power sense** |
| 44 | D7 | not used | **Ready input** |

The firmware ([`firmware/fogmachinecontroller.yaml`](firmware/fogmachinecontroller.yaml)) uses the circuit-board column. The archived perfboard firmware ([`firmware/archive/fogmachinecontroller-perfboard.yaml`](firmware/archive/fogmachinecontroller-perfboard.yaml)) uses the perfboard column.

> [!WARNING]
> The XIAO's silkscreen uses D-numbers, not GPIO numbers. Check every wire against this table.

**Zero input stage:** red lead → 10k → 2N2222A base; emitter → ground; collector → GPIO6 with a 10k pull-up to 3.3 V. A voltage divider can't work here: the signal is AC, about ±2 V peak. GPIO6 reads low during the positive half of each cycle and averages about 1.94 V at 60 Hz with the machine on.

> [!NOTE]
> On my perfboard the Zero transistor's emitter borrows the green LED's ground, so the green LED is disconnected for now. On the circuit board the emitter ties into the ground pour like every other ground, and every LED has its own ground pad.

### Breadboard prototype

<img src="docs/images/breadboard-1.jpg" width="49%" alt="Breadboard prototype, XIAO end"> <img src="docs/images/breadboard-2.jpg" width="49%" alt="Breadboard prototype, LED end">

### Perfboard build

The XIAO and LEDs sit in female headers on top; the resistors and wiring are on the bottom.

<img src="docs/images/perfboard-top.jpg" width="49%" alt="Perfboard build, top"> <img src="docs/images/perfboard-bottom.jpg" width="49%" alt="Perfboard build, bottom">

<details>
<summary><b>Why each part is there</b></summary>

- **Ready and 5V dividers (5.1k/10k):** scale the machine's ~5 V signals to a safe ~3.3 V for the ESP32.
- **BS170 + 1k + 10k:** the 1k limits gate current; the 10k holds the MOSFET off while the ESP32 boots, so the machine never puffs at power-up.
- **2N2222A + 10k + 10k:** turns the ±2 V Zero signal (too small and partly negative for a GPIO) into a clean 0–3.3 V square wave.
- **LED resistors:** 330 Ω for red, green, yellow; 100 Ω for blue and white, which need more voltage to light from 3.3 V.

</details>

## Circuit board

🛠️ **Built, testing on the machine.** Revision A: a 50 × 50 mm two-layer board, matching the GPIO map above (circuit-board column); routed in Fusion 2026-11-06, built 2026-12-11. It includes the Zero input stage and the fluid level strip inputs.

- **Layout:** USB-C and the remote port face the bottom edge; the five LEDs sit along the top edge with their leads bent 90° so they point up. M2 screws in the four corners. The XIAO can be soldered straight to the board or plugged into female headers; its USB-C port sticks out 1.5 mm past the edge and the DIN socket 1.4 mm.
- **LEDs on the board:** red, blue, green, yellow, white, left to right. Blue and green are swapped compared with the perfboard; the firmware ([`firmware/fogmachinecontroller.yaml`](firmware/fogmachinecontroller.yaml)) matches the board.
- **Extras:** two pairs of cable-tie slots that hold the remote cable (a standard 2.5 mm tie around a 6 mm MIDI cable) when the header is used, and the revision etched in copper.
- **Fitting the LEDs:** bend the leads at least 2 mm from the LED body and solder the LEDs with a printed alignment comb that holds them straight and evenly spaced. Then mount the board and fix each LED in its case hole with clear epoxy or hot glue; superglue can fog clear LEDs. Optional: snap-in 5 mm LED clips in the case wall instead of glue.
- **Remote port:** the board has pads for both a 1×5 pin header and a 5-pin DIN socket (right-angle), wired to the same five signals in the standard pin order above. Solder one or the other, not both. The DIN socket needs a fully wired 5-pin cable. The footprint fits the uxcell 5-pin DIN PCB socket (Amazon), drawn from a measured part; the TruConnect 20-0551 (Rapid, UK) has the same pin pattern but rear legs this board has no holes for.
- **Optional spots, left empty and not used:** a 1N4148 across the transistor's base–emitter (D1) and a small filter capacitor on GPIO6 (C1). Neither was needed in testing.
- **Left out for 0.1.0:** static-shock protection on the remote port pins (my perfboard has run daily without it) and capacitors on the machine's 5V line (the board only senses that pin, it takes no power from it).

The routed board, rendered from the `.brd` by `hardware/render_board.py` (top: red = top traces, blue = bottom traces) and `hardware/check_board.py` (bottom side, mirrored, with the ground pour):

![Circuit board, top side](docs/images/board-placement.png)

![Circuit board, bottom side with the ground pour (mirrored, as seen from below)](docs/images/board-bottom.png)

The design files are in [`hardware/`](hardware/) as EAGLE `.sch` and `.brd` files. They open in Autodesk Fusion and import into KiCad. Once the board is tested, I'll add Gerbers and a link to order one.

## Case

🛠️ **In progress.** The case will be published on Printables, with its Fusion source, and linked here.

## Firmware

**Current version: 0.2.10**, for the circuit board (Revision A). Built with ESPHome 2026.12.1; ESPHome 2026.12 or later is needed. The last release is [v0.1.0](https://github.com/GizmoGoody/chauvet-dj-home-assistant-fog-machine-controller/releases/tag/v0.1.0) (perfboard).

The firmware comes as ESPHome packages in [`firmware/fog-machine-controller/`](firmware/fog-machine-controller/):

| Package | What it adds | Include it |
| --- | --- | --- |
| `core.yaml` | Everything except fluid level | Always |
| `fluid-gauge.yaml` | Fluid level from two copper strips on the tank, calibration, fluids and tanks, fluid notifications, no fog while empty | Only with the strips |
| `fluid-estimate.yaml` | A fluid estimate from the stroke timing, shown next to the gauge for comparison | Optional, needs the gauge |

Your device config, [`firmware/fogmachinecontroller.yaml`](firmware/fogmachinecontroller.yaml), holds the name, Wi-Fi and the list of packages; ESPHome fetches the packages from GitHub on every install. To leave a package out, delete or comment its line.

The perfboard firmware (0.2.0, its pins in the perfboard column above, no fluid level) is archived in [`firmware/archive/`](firmware/archive/).

1. Copy `fogmachinecontroller.yaml` into ESPHome and keep the package lines you want.
2. Add the values from [`firmware/secrets.example.yaml`](firmware/secrets.example.yaml) to your ESPHome secrets.
3. Flash it, then adopt the device in Home Assistant.
4. In the ESPHome integration's options, turn on **Allow the device to perform Home Assistant actions**. The no-Zero notification and calibration results need it.

Home Assistant shows it as **Fog Machine Controller by GizmoGoody**, firmware 0.2.10.

### Devices in Home Assistant

The firmware creates one main device and two sub-devices, plus three more with the fluid gauge package. The sub-devices show "Connected via Fog Machine Controller".

| Device | What's on it |
| --- | --- |
| **Fog Machine Controller** (the board) | LED Test, LED Brightness, LED Trim (one per color), Disconnect Failsafe Delay, Failsafe, WiFi Signal, Device Info, Reset Reason, Board, Restart |
| **Fog Machine** | Powered, Ready, Heater, Zero, Fogging, Status, Countdown, Mode, Output, Output Method, Timer Duration, Timer Interval, Manual Burst, Manual Burst Duration, Manual Deadman Heartbeat, Make, Model, Mains Frequency, Zero Rejected Edges, Power switch, Power (disabled by default); with the fluid gauge package: Fluid, Tank, Fluid level, Fluid volume, Fluid low, Fluid empty, Fluid status, Fluid low threshold, Fluid report threshold, Fluid level strip raw, Fluid reference strip raw, Fluid low notification, Fluid empty notification; with the fluid estimate package: Fluid volume (estimate) |
| **Fog Machine Calibration** | Start, Next, Abort, Scale Reading, Air Temperature, Temperature Entity, Apply Calibration, Reset Calibration, Table, Log. Disable this device in Home Assistant when you're not calibrating |
| **Fog Machine Tank Level Calibration** | Fluid level calibration with a kitchen scale: Measure (Level curve / Density), Start, Next, Undo last point, Abort, Scale reading, Total added, Step, Set drained, Current volume / percentage / weight with Set current volume / percentage / weight, Settle timeout, Log, Export calibration |
| **Fog Machine Fluids and Tanks** | Edit the fluid and tank lists: Name, Capacity, Tank empty weight, Add fluid, Add tank, Change capacity, Remove selected fluid, Remove selected tank, Reset selected fluid to default, Show fluids, Show tanks, Density, Calibration, Status |
| **Fog Machine Tank Level Noise Test** | Gauge noise test. Disable this device in Home Assistant when not needed |

**Make** and **Model** are editable text entities (defaults Chauvet DJ and Hurricane 1600), because ESPHome sub-devices can't carry their own manufacturer and model. Sub-devices also inherit the board's firmware version; see [feature requests](#feature-requests).

### Machine state

| Entity | Device class | Machine on | Machine off | Controller off |
| --- | --- | --- | --- | --- |
| Powered | Power | On / Off | Off | Unavailable |
| Ready | None | On / Off | Unknown | Unavailable |
| Heater | Heat | Hot / Normal | Unknown | Unavailable |
| Zero | Connectivity | Connected / Disconnected | Last reading (Unknown only until its first reading, 5 s after power-on) | Unavailable |
| Fogging | Running | Running / Not running | Not running | Unavailable |

Ready and Heater read **Unknown** while the machine is off, because nothing can be measured then. Zero keeps its last reading. Icons follow Home Assistant's device-class defaults, so they change with the state.

**Status** reads Off, Warming Up, Reheating, Ready, or Ready (Heating) while idle, and shows what's happening while fogging (for example "Timer Fogging"). It changes only when the state changes, never every second. **Countdown** is a timestamp: when the current Timer fogging or interval, or Manual Burst, ends. Home Assistant counts down from it. It reads Unknown otherwise (Deadman, Continuous, idle).

### Modes

| Mode | Behavior |
| --- | --- |
| Manual: **Manual Burst** | One burst of Manual Burst Duration (0.5–15 s, default 1.5 s). Tapping again restarts it |
| Manual: **Manual Deadman Heartbeat** | 750 ms of fog per press, so a held dashboard button that repeats the press keeps fogging. 30 s cap; release for 1 s to re-arm |
| **Timer** | Fogs for Timer Duration (0.5–15 s), waits Timer Interval (10–300 s), repeats. Changing either mid-phase keeps the time already elapsed |
| **Continuous** | Fogs whenever the machine is ready |

### Safety

- **Ready interlock:** fog stops the instant Ready drops, in every mode. The machine drops Ready on a 60–70 s thermostat cycle and briefly while fogging, so long Timer or Continuous runs come out as about 1 s puffs every ~11 s until the heater block recovers. The FC-T fogs through these reheats; this controller doesn't (see [What's next](#whats-next)).
- **Power loss:** Mode returns to Manual, so fogging never resumes on its own.
- **Home Assistant disconnect:** Mode returns to Manual after Disconnect Failsafe Delay (10–600 s, default 60 s).
- **Boot:** always starts in Manual with the trigger off.
- **USB:** power the controller from a normal USB wall adapter. Don't connect a computer to its USB port while it is plugged into the fog machine; unplug the remote cable first to flash or read logs, then reconnect. On my Hurricane 1600 the remote-port ground has no direct connection to mains (only a weak leak, about 0 V under load; [details](hardware/README.md#is-the-remote-port-ground-isolated-from-mains-checked-2026-10-30)), but the controller's USB ground is the machine's ground, and I can't vouch for other machines. After the first flash, updates go over Wi-Fi.

### LEDs

| LED | Meaning |
| --- | --- |
| White | Machine powered |
| Red | Heater on ([detected from mains sag](#heater-detection)) |
| Blue | Ready, like the machine's blue tank light |
| Blue + red | Ready while the heater is on, like the machine's purple tank light |
| Green | Fog trigger active |
| Yellow | Blinking: Home Assistant disconnected. Solid: the disconnect failsafe fired (also the **Failsafe** entity) |

LED Brightness × the per-color trim sets each LED, gamma corrected. LED Test offers All On, Sequence Steady and Sequence Blinking, and turns itself off after 5 minutes.

## Variable output

**Output** sets how much fog, from 10% to 100% in steps of 5 (default 100%). It's one global level for every mode and is restored after a reboot. At 100%, every method simply holds the trigger on.

**Output Method** sets how the controller gets below 100%:

| Output Method | Output % means | How |
| --- | --- | --- |
| **Volumetric** (default) | % of fluid (calibrated) | Whole, full-strength pump strokes, spread evenly across AC cycles. A calibration table picks the share of strokes that delivers that % of fluid |
| **Stroke** | % of pump strokes fired (uncalibrated) | The same stroke skipping, without the table |
| **Phase** | Weaker strokes at the full 60 per second | Phase control timed from the zero crossing. Untested, and not verified to match the FC-T |

All three time the trigger from the [Zero](#how-the-remote-port-works) signal. Without it, see [Without the Zero lead](#without-the-zero-lead).

![One second of pump strokes at Output 25% for Volumetric, Stroke and Phase](docs/images/output-methods-25.svg)

▶️ **[Try the interactive version](https://gizmogoody.github.io/chauvet-dj-home-assistant-fog-machine-controller/output-methods.html)** and drag the Output slider.

### Why Volumetric needs a calibration table

The pump moves more fluid per stroke when strokes are spaced out: about 48 mg per stroke back to back, 105 mg every ~4th cycle, 180 mg every ~10th, and 234 mg every ~25th. So halving the strokes cuts the fluid by far less than half.

![Fluid pumped vs. strokes fired](docs/images/fluid-vs-strokes.png)

With the **Stroke** method, the slider overshoots: firing 10% of the strokes delivers about 37% of the fluid. **Volumetric** inverts the measured curve so the slider lands on target.

![Fluid delivered vs. Output setting, Stroke vs. Volumetric](docs/images/slider-vs-fluid.png)

The result is Volumetric's calibration table: at 10% it fires only 2% of the strokes, and at 50% about a fifth.

![Volumetric's calibration table: strokes fired vs. Output setting](docs/images/slider-vs-strokes-table.png)

### What each setting does

Volumetric with the default table:

| Output | Strokes fired | Strokes per second | Fluid (target) | Sound |
| --- | --- | --- | --- | --- |
| 100% | 100% | 60 | 100% (3.3–3.7 g/s on my machine) | Steady deep hum |
| 50% | 21.3% | ~13 | 50% | Rapid, separate strokes |
| 25% | 5.8% | ~3.5 | 25% | Distinct thumps |
| 10% | 2.0% | ~1.2 | 10% | About one thump per second ("chuffing") |

- **Volumetric targets fluid per second averaged over a few seconds,** not fluid per stroke. At low Output the fluid comes in pulses, not a continuous stream.
- **Fog lags the pump** by 1–2 s, as fluid already in the heater block boils off.
- **How each setting looks** (whether 10/25/50/100% look evenly spaced) hasn't been measured yet.

> [!NOTE]
> The default table comes from one clean weighing run (2026-10-25, 63 °F) and was adopted without a separate re-verification run. A calibration run without Apply re-verifies it at any time.

### Calibration

Your machine's pump may differ from mine, so the firmware can measure it and propose its own table. One run both checks the current table and proposes a new one.

**You need:** the machine on, Mode set to Manual, the Zero lead connected, a kitchen scale, and about 115 g of fog fluid.

1. **Enable the Fog Machine Calibration device** in Home Assistant and press **Start**. The **Status** entity walks you through every step: enter each value, then press **Next**.
2. **Set up the weighing.** Zero the empty scale, then set the machine's own fluid jug on it, with the pickup tube and hose attached and the hose supported clear of the jug and scale. Leave both alone until the end; lifting the jug between weighings shifted my readings by 10–20 g. Enter each reading in **Scale Reading** when asked. Status also suggests a phone voice memo at each step, so you can check the stroke pattern by ear later.
3. **The run** fires the slider's 100 / 50 / 25 / 10% through the current table as exact 15-second bursts of 900 AC cycles (1, 1, 2 and 4 bursts). Fluid is counted per pumped cycle, so reheat pauses don't skew it. Each run measures its own 100% rate, since mine varied about 10% between runs.
4. **At the end,** lift the jug off and enter the empty-scale reading; anything but zero flags the run. Then put the pickup tube back.
5. **Read the results** in the **Log** entity and a Home Assistant notification. Each setting is PASS (within 20% of target) or MISS, for example "10% setting: measured 9.4% of full fluid (fired 2.0% of strokes) PASS".
6. **Apply Calibration** saves the proposed table; **Reset Calibration** restores the default. The **Table** entity shows the table in use, for example "Strokes fired at 10%: 2.0%, 25%: 5.8%, 50%: 21.3%".

**Air temperature** is logged with each run for comparison only; it doesn't change the table. It comes from the Home Assistant entity named in **Temperature Entity** (default `weather.forecast_home`; a change applies after a restart), and you confirm or edit it at the first prompt.

### Compared with the FC-T remote

I recorded the pump at the FC-T's Output dial settings (phone on the machine housing) and analyzed the pump's hum. The two devices use different scales, so this compares how each behaves across its own range: how often the pump strokes, and how strong each stroke is.

![FC-T vs. this controller: strokes per second and stroke strength across each device's range](docs/images/fct-vs-controller.svg)

| FC-T dial | Strokes per second | Pump running | Stroke strength vs. full |
| --- | --- | --- | --- |
| 9–15 | 60 | All the time | Full (within 1 dB) |
| 6 | 60 while running (about 39 on average) | About 65% of the time, with short dropouts | About 9 dB weaker |
| 4 | Not resolvable | Mostly, faintly | About 21 dB weaker |
| 2–3 | Not resolvable | Short irregular pulses, about 30% of the time | About 22–24 dB weaker |
| 1 | Not recorded | Barely anything | — |

What the recordings show about the FC-T:
- **It weakens strokes rather than skipping them.** The stroke rate stays at 60 per second while each stroke gets weaker, which points to phase control: switching on partway through each AC half-cycle, timed from the Zero line. Chauvet doesn't document this; it's my reading of the recordings.
- **Settings 9 through 15 are all full output.** The usable range is the bottom of the dial.
- **The low end is erratic,** which fits a vibratory pump being fed too little energy to stroke reliably. Volumetric avoids this: every stroke it fires is a full one.
- **The dial applies in every mode.** Chauvet's quick reference guide says Manual is always MAX output; in my testing, Manual follows the Output dial like Timer and Continuous.

### Zero-cross handling

The firmware reads GPIO6 in an interrupt, once per AC cycle. Switching the pump couples noise into the Zero input, so an edge that arrives more than 1.5 ms before the next expected cycle is ignored and counted in **Zero Rejected Edges** (about 9 per 15 s burst at 100%, 80–400 at partial output). Without this lockout, partial output switches on false edges. Each fired cycle releases the trigger 1.5 ms before the next positive zero crossing, so it gives exactly one pump stroke. If no edges arrive for 100 ms, the trigger falls back to plain on/off.

## Heater detection

The machine's Ready line says when it's hot enough, but not when the heater is running: the heater also runs for long stretches while Ready is high, which is likely the tank's undocumented purple light. The 1.5 kW heater sags the mains enough to shorten the Zero signal's positive half by 120–150 µs, so the firmware measures that width on every cycle and averages it each second.

- **Heater on:** the 1 s average drops at least 70 µs compared with 3 s earlier.
- **Heater off:** it rises 70 µs above the heater-on level. Each change holds for 3 s.
- **Ready low** for 600 ms always counts as heating.

The pump's own sag is only 10–15 µs, so detection works while fogging, in every Output Method. Slow mains drift (up to ~120 µs over 18 minutes) is why it looks for steps rather than a fixed threshold. I validated it against mains-sag logs: every Ready-low period had the heater on, and the heater also ran during long Ready-high stretches.

> [!NOTE]
> My machine has its circuit to itself. Another high-current appliance on the same circuit could cause false heater steps.

## Without the Zero lead

The Zero (red) lead is needed for everything below 100% Output, for heater detection and for calibration. Without it (lead disconnected, or a machine that doesn't have one):

- **Output is full only.** The controller fogs at full on/off whatever Output is set to.
- **Heater follows Ready alone,** so Status never shows Ready (Heating).
- **Calibration won't start.**
- **Mains Frequency reads 0** and **Zero** reads Disconnected.
- **Output and Output Method read Unknown** while Zero is Disconnected, because they do nothing without it. Their settings are kept and come back with the signal. (ESPHome can't mark a single entity Unavailable.)
- **One Home Assistant notification** ("Fog Machine: no zero-cross signal") appears only while Output is below 100%, and clears itself when the signal returns or Output goes back to 100%. At 100%, only the Zero entity shows it.

## Dashboard card

A tile card for the Fog Machine device. It is Home Assistant's own tile card, wrapped, so every tile card option works the same way; the card adds the machine's LEDs and controls as tile features, an icon color that follows the machine, and a fog animation.

<!-- PHOTO: the card, open and closed -->

### Install

**Marketplace (Home Assistant 2026.11 and later).** The card is published as alpha pre-releases (`v0.5.0-alpha.N`, one per change), so the Marketplace offers it once its **Pre-release** switch is on:

1. **Settings › Marketplace** › ⋮ › **Add from link**. Enter `GizmoGoody/chauvet-dj-home-assistant-fog-machine-controller`; if asked for a type, choose **Dashboard**. Select **Add**.
2. **Settings › Devices & services › Marketplace** › open **Fog Machine Card**, enable its **Pre-release** entity and turn it on.
3. Install the card from its page under **Settings › Marketplace**, then reload the browser.

Each new alpha then shows up as an update.

**By hand:** download `fog-machine-card.js` from the newest [release](https://github.com/GizmoGoody/chauvet-dj-home-assistant-fog-machine-controller/releases), copy it to `/config/www/`, and add it under **Settings › Dashboards › ⋮ › Resources** as `/local/fog-machine-card.js` (JavaScript module).

Needs Home Assistant 2025.10 or later.

### Add it

Edit a dashboard, **Add card**, and pick **Fog Machine**. Choose the Fog Machine device; the card keeps the device's **Status** as its `entity` and finds the rest by the names the firmware gives them.

```yaml
type: custom:fog-machine-card
entity: sensor.fog_machine_status
state_content:
  - state
  - last_changed
features:
  - type: custom:fog-machine-leds
  - type: custom:fog-machine-power
  - type: custom:fog-machine-mode
    style: buttons
    icons: true
    labels: false
  - type: custom:fog-machine-manual
    button_icons: true
    button_labels: false
  - type: custom:fog-machine-timer
    styles:
      duration: buttons
      interval: slider
  - type: custom:fog-machine-output-method
    style: buttons
    icons: true
    labels: false
  - type: custom:fog-machine-output
features_position: inline
style: brand
features_style: console
fog:
  text: color
```

- **Tap the card** to show or hide the features (this takes the place of Tap behavior; the other behaviors under Interactions work as on a tile card). The icon opens Status.
- **State content:** Countdown (seconds left in the current Timer phase or Manual Burst), the controller's WiFi Signal, and Wind Direction and Wind Speed (with [Wind](#wind) set), can be added to **State content** (they're offered there as attributes of Status).
- **Mode letter** on the icon: green **M** (Manual), yellow **T** (Timer), red **C** (Continuous). The selected Mode button's icon takes the same color. With the machine off, the letter hides and the selected Mode button's icon isn't colored.
- **Icon color** follows the machine: green fogging, purple Ready and heating, blue Ready, red heating, amber when it needs you (Deadman limit, a calibration step), grey off.
- **Burst** fires when pressed. **Deadman** fogs only while held (it sends the heartbeat every 250 ms; the controller stops 750 ms after the last one, and after 30 s).
- **Output Method** and **Output** hide unless Zero is Connected (Zero Disconnected, or no reading yet after a controller restart: hidden). In the editor they show as Not compatible, with a note on their Feature editor page.

### Card options

| Option | Values | Default |
| --- | --- | --- |
| `entity` | the Fog Machine device's Status (the editor's Device picker sets it) | required |
| `style` | `none` (your theme), `brand` (plain matte black, with the machine's output port as the icon unless `icon` is set) | `none` |
| `features_style` | `match` (controls on the card's style), `flat`, `console` | `match` |
| `expanded` | features shown when the page loads; a tap shows or hides them until the page reloads | `false` |
| `show_chevron` | a chevron at the top right that shows or hides the features | `false` |
| `active_mode_only` | Manual and Timer show only in their own mode | `true` |
| `fog` | `effect`: fog across the header while the machine fogs, always straight to the right (Wind `align` doesn't apply) (`true`); `opacity`: how opaque each puff is, 0 to 1 (`1`); `text`: `halo` or `color`, how the name and state stay readable under the fog (`halo`); `drift`: the fog drifts with the [wind](#wind) (`true`). The amount of fog follows Output while Zero is Connected. | as listed |
| `mode_badge` | the M / T / C letter on the icon | `true` |
| `wind` | wind on the icon, and fog that drifts with it ([Wind](#wind)) | none |

The rest are the tile card's options. The default icon is `mdi:dots-circle`. The card is full width by default.

### Wind

Wind can make or break a fog display. With `wind` set, a caret on the icon's edge shows where the wind comes from, colored by its speed, and from a quarter of the way across the card the fog drifts the way it blows. Everything is drawn relative to the machine: the fog always leaves the icon to the right.

```yaml
wind:
  direction: weather.forecast_home   # a weather entity, or a sensor
  speed: weather.forecast_home
  machine: 90                        # compass direction the fog leaves the machine
  align: card                        # card or north
  caret:
    default: transparent             # any speed outside the ranges
    ranges:
      - from: 0
        to: 5
        color: green
      - from: 5
        to: 10
        color: yellow
      - from: 10
        color: red
  rings:
    opacity: 0.5
    ranges:
      - from: 180
        to: 300
        color: green
```

- **Directions** are in degrees true, the direction the wind comes from (as Home Assistant's weather entities report it). Measure the machine's direction with true north too (iPhone Compass: Settings › Compass › Use True North).
- **Speeds** are in the unit your wind speed entity shows (your Home Assistant setting).
- `machine` and every `from` and `to` take a number, or (in YAML only) an `input_number` / `number` entity. Directions run 0 to 359. Ranges are inclusive; where they overlap, the later one wins (list higher ranges after lower ones); a missing `from` or `to` has no limit.
- **Align:** `card` (default) draws the caret and rings relative to the machine, with the fog's direction to the right. `north` puts true north at the top. The fog effect and its drift are always relative to the card.
- **Caret:** the range the speed falls in gives its color, otherwise `default`. Only `default`: one color for every speed. Neither (or no `caret`): no caret. Colors are Home Assistant's color names, `transparent`, or any CSS color.
- **Transparent** (caret or ring): a thin white outline only.
- **Rings:** arcs around the icon for direction ranges (such as where the wind helps), with one `opacity` for all (default 0.5). None by default. Each ring's inside edge touches the icon.
- The mode letter stays at the lower right, over the caret if they meet.

### Features

These also work in a plain tile card for the device's Status entity.

| Feature | Options |
| --- | --- |
| `custom:fog-machine-leds` | `leds`: which LEDs and their order (`red`, `blue`, `green`, `yellow`, `white`) |
| `custom:fog-machine-power` | `entity`: the switch to turn on and off (default: the Fog Machine device's Power switch, see [Machine power](#home-assistant-setup)) |
| `custom:fog-machine-mode` | `style`: `dropdown` or `buttons`; with buttons, `icons` and `labels` |
| `custom:fog-machine-manual` | `controls`: `buttons`, `burst_duration`; `buttons`: `burst`, `deadman` (order); `button_icons`, `button_labels`; `styles: { burst_duration: slider }` |
| `custom:fog-machine-timer` | `controls`: `duration`, `interval`; `styles: { duration: slider, interval: slider }` |
| `custom:fog-machine-output-method` | as Mode |
| `custom:fog-machine-output` | `style`: `buttons` or `slider` |

Numbers default to minus and plus buttons. Selector buttons with labels take the full width; icons alone fit half.

The LEDs mirror the controller's, at its LED Brightness and trims. While Home Assistant can't reach the controller, Yellow blinks and the others show as unknown. After a fired failsafe, Yellow is solid, as on the controller (needs firmware 0.2.3 or later).

## Home Assistant setup

- **Dashboard:** the [Dashboard card](#dashboard-card). Without it, [`homeassistant/fog-button-card.yaml`](homeassistant/fog-button-card.yaml) is a single button (needs `custom:button-card` from HACS): tap for a burst; press and hold for deadman fog.
- **Recorder exclusions:** [`homeassistant/recorder.yaml`](homeassistant/recorder.yaml) keeps fast-changing entities out of history and the logbook.
- **Fluid curve chart (fluid gauge package):** a chart of the selected fluid's calibration curve, with EMPTY, LOW and FULL lines and a dot for the fluid in the tank now. Add the sensor in [`homeassistant/fluid-curve-template.yaml`](homeassistant/fluid-curve-template.yaml) (a trigger-based template sensor, YAML only), then one of two cards: [`fluid-curve-apex-card.yaml`](homeassistant/fluid-curve-apex-card.yaml) (needs `apexcharts-card` from HACS; styled like Home Assistant's own charts) or [`fluid-curve-plotly-card.yaml`](homeassistant/fluid-curve-plotly-card.yaml) (needs `plotly-graph` from HACS).
- **Machine power (optional):** if the machine is on a smart plug, type the plug's entity ID into **Power switch** (Fog Machine, Configuration), press **Restart** (Fog Machine Controller), then enable the **Power** entity. Power turns the plug on and off and follows its state. If Home Assistant has no such entity, you get one notification a minute after the restart. **Powered** comes on within about a second of mains on, from the Zero signal; the machine's 5V follows 30 or 60 seconds later (measured on a Hurricane 1600).
- **Entity IDs:** the files use the IDs firmware 0.2.2 creates.

### Feature requests

These would remove workarounds in the firmware:

- [ESPHome: device info fields for sub-devices](https://github.com/orgs/esphome/discussions/3920) (so Fog Machine can carry its own make, model and firmware instead of the Make and Model entities)
- [ESPHome: per-state icons](https://github.com/orgs/esphome/discussions/3921)
- [Home Assistant: a readiness device class for binary sensors](https://github.com/orgs/home-assistant/discussions/5307) (Ready gets it when it ships)

<!-- PHOTO: Home Assistant device page and dashboard card -->
_📷 Screenshots coming soon._

## Other fog machines

This is built and tested only for the Chauvet DJ Hurricane 1600.

<details>
<summary><b>Adapting it to another machine</b></summary>

> [!CAUTION]
> Some fog machines' remote ports carry **mains voltage** (Lite F/X's 3-pin remotes, for example). Never connect this board until you've measured every pin with the machine plugged in.

1. **Measure every pin** against ground with a multimeter on both VDC and VAC, with the machine off, warming up, and ready. Look for:
   - a steady supply (like 5V),
   - a pin that changes when the machine becomes ready,
   - a pin sitting high that fogs when briefly pulled to ground through a resistor (the trigger),
   - a small AC signal with no DC (a zero-cross reference).
2. **Check the stock remote's circuit board** for printed pin labels. That's how I confirmed this pinout.
3. **Scale the inputs** to 3.3 V with dividers sized for your voltages, and confirm the trigger's idle voltage and current before choosing a transistor.
4. **Update the GPIO pins** and any inverted logic in the firmware.
5. **No zero-cross pin?** Monitoring and on/off control still work. Variable output, heater detection and calibration won't; see [Without the Zero lead](#without-the-zero-lead).
6. **Calibrate.** Pump behavior varies, so run a [calibration](#calibration) before trusting Volumetric's Output %.

</details>

## What's next

- [x] **Isolation check:** the machine's remote-port ground has no direct connection to mains; only a weak leak, about 0 V in LoZ mode ([details](hardware/README.md#is-the-remote-port-ground-isolated-from-mains-checked-2026-10-30)). Decided: USB-C stays accessible on the case's bottom edge; no USB isolator recommendation
- [x] Confirm the DIN socket's pin-to-signal mapping against my cable
- [x] Measure the uxcell DIN socket and fit the board's footprint to it
- [x] Route, check, and order the PCB (ordered 2026-11-06)
- [ ] Design and print the case, then publish it on Printables
- [ ] Photos of the finished build and Home Assistant screens
- [ ] **Fog through reheat** (maybe): keep fogging through Ready drops like the FC-T, if the machine and the fog quality allow it
- [ ] **Perceived output:** check whether 10/25/50/100% look evenly spaced
- [ ] **Phase:** a quick audio check of whether it behaves like the FC-T

## Disclaimer

This works for me, but it's a hobby project. Modifying your equipment is at your own risk and may void its warranty. Don't run a fog machine dry, and don't leave one running unattended.

Not affiliated with or endorsed by Chauvet.

## License

Free for personal and other noncommercial use; commercial use requires my permission. Firmware is under [PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.md); hardware, docs, and images are under [CC BY-NC-SA 4.0](LICENSES/CC-BY-NC-SA-4.0.txt). See [LICENSE.md](LICENSE.md).
