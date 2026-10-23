# Chauvet DJ Home Assistant Fog Machine Controller

An ESPHome controller that plugs into the wired remote port of a **Chauvet DJ Hurricane 1600** fog machine and puts it into Home Assistant: monitoring (off, warming up, reheating, ready), control (burst, hold-to-fog, timer, continuous), safety interlocks, and variable fog output.

> [!NOTE]
> 🚧 **This is a work in progress.** I'm documenting as I build, so some sections are ahead of others. Check the [status](#status) table and [changelog](#changelog) to see where things stand.

<!-- PHOTO: hero shot of the finished controller plugged into the fog machine -->
_📷 Photo coming soon: the controller on the fog machine._

## Status

| Part | Status |
| --- | --- |
| Remote port reverse-engineering | ✅ Done |
| Firmware (ESPHome) | ✅ Working on my machine |
| Variable output | 🧪 Calibrating |
| Breadboard prototype | ✅ Done |
| Perfboard build | ✅ Done, in daily use |
| Circuit board (PCB) | 🛠️ Designing: parts placed, not yet routed |
| Case | 🛠️ Designing (will be on Printables) |
| Board ordering link | ⏳ After the PCB is tested |

## Changelog

| Date | Update |
| --- | --- |
| 2026-10-23 | Output Method options renamed Volumetric and FC-T; Linear Compensation added (calibration pending). FC-T comparison chart added |
| 2026-10-23 | Repo created. Firmware, Home Assistant files, schematic, and first PCB placement published |
| 2026-10-22 | Zero-cross input added; Volumetric and FC-T output methods built and smoke-tested |
| 2026-10-21 | Recorded and analyzed the FC-T remote's Output dial at every setting |
| 2026-10-18 | Moved from breadboard to perfboard |
| 2026-10-16 | Project started |

## Summary

The Hurricane 1600 comes with the FC-T timer remote. This replaces it with an ESP32 that Home Assistant can see and control:

- **Four ways to fog:** tap-to-burst, press-and-hold "deadman" (only fogs while held), timer, and continuous
- **Knows the machine's state:** off, warming up, reheating, or ready, read straight from the remote port
- **Fails safe:** fog stops the instant the machine isn't ready, loses power, or Home Assistant goes away too long
- **Variable output** (in testing): one Output % setting that applies to every mode, like the FC-T's Output dial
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

| FC-T label | Function | My cable's lead | Measured |
| --- | --- | --- | --- |
| Gnd | Ground | Green | |
| 5V | 5 V from the machine (low current; can't power an ESP32) | Black | ~5.0 V when the machine is on |
| Ready | High when the heater is ready | Blue | ~700 Ω source impedance |
| Con | Fog trigger | White | ~5 V at idle |
| Zero | Mains zero-cross reference | Red | ~1.4 VAC at 60 Hz, 0 VDC |

> [!TIP]
> Wire colors differ between cables (the FC-T's internal wires don't match mine). Always go by pin function.

**Con** is the trigger. The machine holds it at about 5 V; pull it to ground and the pump runs. A small MOSFET (BS170) does the pulling.

**Zero** is short for *zero-cross*. It's a small AC signal that follows the machine's mains power, so it marks the moments the mains voltage crosses zero volts, 120 times a second. On its own it does nothing. The FC-T uses it to *time* the Con line within each AC cycle, which is how its Output dial reduces fog. See [Variable output](#variable-output).

## Materials

| Part | Qty | Notes |
| --- | --- | --- |
| Seeed Studio XIAO ESP32-S3 | 1 | On female headers so it's removable |
| BS170 N-channel MOSFET | 1 | Pulls Con to ground |
| 2N2222A NPN transistor | 1 | Zero-cross input (2N3904 works too) |
| 10 kΩ resistor | 6 | |
| 5.1 kΩ resistor | 2 | |
| 1 kΩ resistor | 1 | |
| 330 Ω resistor | 3 | Red, green, yellow LEDs |
| 100 Ω resistor | 2 | Blue, white LEDs |
| 5 mm LEDs | 5 | Red, green, blue, yellow, white |
| 5-pin DIN cable | 1 | All 5 pins wired. Most MIDI cables only wire 3! |
| Perfboard | 1 | Until the PCB is ready |
| Diode (optional) | 1 | Across the 2N2222A base–emitter |

## Circuit

![Schematic](docs/images/schematic.svg)

| GPIO | XIAO pad | Function |
| --- | --- | --- |
| 1 | D0 | Red LED: heating |
| 2 | D1 | Green LED: trigger active |
| 3 | D2 | Blue LED: ready |
| 4 | D3 | Yellow LED: error |
| 5 | D4 | White LED: machine power |
| 6 | D5 | Zero-cross input |
| 7 | D8 | Trigger (BS170 gate) |
| 8 | D9 | Ready input |
| 9 | D10 | Power sense |

> [!WARNING]
> The XIAO's silkscreen uses D-numbers, not GPIO numbers. Check every wire against this table.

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

🛠️ **In progress.** Parts are placed on a 64 × 45 mm two-layer board; traces aren't routed yet.

![Board placement](docs/images/board-placement.png)

The design files are in [`hardware/`](hardware/) as EAGLE `.sch` and `.brd` files. They open in Autodesk Fusion and import into KiCad. Once the board is routed and tested, I'll add Gerbers, renders, and a link to order one.

## Case

🛠️ **In progress.** The case will be published on Printables, with its Fusion source, and linked here.

## Firmware

1. Copy [`firmware/fogmachinecontroller.yaml`](firmware/fogmachinecontroller.yaml) into ESPHome.
2. Add the values from [`firmware/secrets.example.yaml`](firmware/secrets.example.yaml) to your ESPHome secrets.
3. Flash it.

| Mode | Behavior |
| --- | --- |
| Manual Burst | One burst of Manual Burst Duration (0.5–15 s). Tap again to restart it |
| Manual Deadman | Fogs only while the dashboard button is held. 30 s cap |
| Timer | Fogs for Timer Duration, waits Timer Interval, repeats |
| Continuous | Fogs whenever the machine is ready |

**Safety:**
- **Ready interlock:** fog stops the instant the machine isn't ready, in every mode.
- **Power loss:** Mode returns to Manual, so it never resumes fogging on its own.
- **Home Assistant disconnect:** Mode returns to Manual after a configurable delay (10–600 s).
- **Boot:** always starts in Manual with the trigger off.

| LED | Meaning |
| --- | --- |
| White | Machine powered |
| Red | Heating (warming up or reheating), like the machine's red tank light |
| Blue | Ready, like the machine's blue tank light |
| Green | Fog trigger active |
| Yellow | Blinking: Home Assistant disconnected. Solid: the disconnect failsafe fired |

LED Brightness and per-color trims are in the device's Configuration section; LED Test is under Diagnostic.

## Variable output

🧪 **Calibrating.** The measured results and the compensation table will be filled in once the fluid-weighing test is done.

> [!NOTE]
> The firmware currently in this repo predates these settings: its Output Method options still use earlier names, and it has no Linear Compensation. Updated firmware will be published after calibration.

| Setting | Options | What it does |
| --- | --- | --- |
| **Output** | 10–100% in steps of 5. Default 100% | How much fog, as one global level for every mode. At 100% the trigger is plain on/off |
| **Output Method** | **Volumetric** (default) or **FC-T** | How output is reduced below 100% |
| **Linear Compensation** | On (default) or off. Volumetric only | Corrects Output % so it matches fluid volume |

Both methods time the trigger from the [Zero](#how-the-remote-port-works) signal. If it's missing, Output is ignored and the controller fogs at full output; the **Mains Frequency** sensor reading 0 shows when that's happening.

### Output methods

| | **Volumetric** (default) | **FC-T** |
| --- | --- | --- |
| Output % means | % of fluid volume | % of each stroke's drive; not calibrated to fluid |
| How | Lets through a share of the pump strokes, each at full strength, spread evenly | Every stroke, each one weaker (phase control), like the FC-T remote |
| Low settings | Every delivered stroke is a full one, so output should stay steady | Expected to be erratic, like the FC-T |
| Switching | Only at zero crossings | Mid-cycle, timed per half-cycle |
| Status | Being calibrated | Built, not tested on the machine |

![Output 25%](docs/images/output-methods-25.svg)
![Output 50%](docs/images/output-methods-50.svg)
![Output 75%](docs/images/output-methods-75.svg)

▶️ **[Try the interactive version](https://gizmogoody.github.io/chauvet-dj-home-assistant-fog-machine-controller/output-methods.html)** and drag the Output slider.

### Linear Compensation

The goal: **10% Output = a steady stream at 10% of the fluid rate at 100%**, and every setting in between in proportion.

- **On (default):** Output % is mapped to the share of strokes that delivers that % of fluid, using a calibration table measured on the machine.
- **Off:** Output % is the raw share of strokes. At 10%, one AC cycle in ten gets a stroke (6 strokes per second). If the pump moves more or less fluid per stroke when strokes are spaced out, the fluid delivered won't match the %. That's what compensation corrects.

**How it's calibrated:** a test sequence in the firmware runs exact-length 15-second bursts at 100%, 50%, 25%, and 10% Output, with the pump drawing fluid from a cup on a scale. The fluid used at each setting, compared with 100%, fills the table.

<!-- COMPENSATION TABLE: fill from the weighing test -->
| Output % | Raw stroke share (Compensation off) | Stroke share with Compensation on |
| --- | --- | --- |
| 100 | 100% | 100% |
| 50 | 50% | _pending_ |
| 25 | 25% | _pending_ |
| 10 | 10% | _pending_ |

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

| This controller (Volumetric, Compensation off) | Strokes per second | Pump running | Stroke strength |
| --- | --- | --- | --- |
| 100% | 60 | All the time | Full |
| 50% | 30 | Every other AC cycle | Full |
| 25% | 15 | Every fourth AC cycle | Full |
| 10% | 6 | Every tenth AC cycle | Full |

_Controller values are by design; measured results are below once the test is done._

What the recordings show about the FC-T:
- **It weakens strokes rather than skipping them.** The stroke rate stays at 60 per second while each stroke gets weaker, which points to phase control: switching on partway through each AC half-cycle, timed from the Zero line. Chauvet doesn't document this; it's my reading of the recordings.
- **Settings 9 through 15 are all full output.** The usable range is the bottom of the dial.
- **The low end is erratic,** which fits a vibratory pump being fed too little energy to stroke reliably.
- **The dial applies in every mode.** Chauvet's quick reference guide says Manual is always MAX output; in my testing, Manual follows the Output dial like Timer and Continuous.

### Measured results

<!-- RESULTS: fill from the weighing test -->
| Output % | Fluid in 15 s, Compensation off | Fluid in 15 s, Compensation on | % of the 100% rate |
| --- | --- | --- | --- |
| 100 | _pending_ | _pending_ | 100% |
| 50 | _pending_ | _pending_ | _pending_ |
| 25 | _pending_ | _pending_ | _pending_ |
| 10 | _pending_ | _pending_ | _pending_ |

## Home Assistant setup

- **Dashboard button:** [`homeassistant/fog-button-card.yaml`](homeassistant/fog-button-card.yaml) (needs `custom:button-card` from HACS). Tap for a burst; press and hold for deadman fog.
- **Recorder exclusions:** [`homeassistant/recorder.yaml`](homeassistant/recorder.yaml) keeps fast-changing entities out of history and the logbook.
- **Machine power (optional):** if the machine is on a smart plug, create a **Template switch** helper with the plug's on/off actions, set its state to `binary_sensor.fog_machine_controller_machine_powered`, and assign it to the Fog Machine Controller device.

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
5. **No zero-cross pin?** Monitoring and on/off control still work. Variable output won't: the firmware falls back to full output automatically.

</details>

## What's next

- [ ] Calibrate Volumetric output by weighing fluid, then publish the results and updated firmware
- [ ] Route, check, and order the PCB
- [ ] Design and print the case, then publish it on Printables
- [ ] Photos of the builds and Home Assistant screens

## Disclaimer

This works for me, but it's a hobby project. Modifying your equipment is at your own risk and may void its warranty. Don't run a fog machine dry, and don't leave one running unattended.

Not affiliated with or endorsed by Chauvet.

## License

Free for personal and other noncommercial use; commercial use requires my permission. Firmware is under [PolyForm Noncommercial 1.0.0](LICENSES/PolyForm-Noncommercial-1.0.0.md); hardware, docs, and images are under [CC BY-NC-SA 4.0](LICENSES/CC-BY-NC-SA-4.0.txt). See [LICENSE.md](LICENSE.md).
