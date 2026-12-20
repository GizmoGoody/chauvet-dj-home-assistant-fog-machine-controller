# Fog Machine Controller: project rules

ESPHome controller (Seeed XIAO ESP32-S3) for a Chauvet DJ Hurricane 1600 fog machine. It plugs into the machine's 5-pin DIN remote port and integrates with Home Assistant.

**Status:** firmware 0.2.10 runs on the Revision A board on the owner's machine. It is ESPHome packages in `firmware/fog-machine-controller/` (`core.yaml`, `fluid-gauge.yaml`, `fluid-estimate.yaml`); `firmware/fogmachinecontroller.yaml` is the device config that fetches them from GitHub. The perfboard and its firmware are archived (`firmware/archive/`). Last release v0.1.0 (perfboard). Case in progress.

## Read first

1. This repo: `README.md`, `firmware/`, `homeassistant/`, `src/` (dashboard card 0.5.0, TypeScript + Lit, built with Rollup; a wrapped tile card with `custom:fog-machine-*` features; `npm run build` makes the `-next` test build, `dist/fog-machine-card-next.js`; checks: `npm run typecheck`, `npm test` (Vitest, `tests/unit/`), `npm run test:browser` (`tests/card/next.html` in headless Chrome), all run by `.github/workflows/ci.yaml` before each pre-release), `dist/fog-machine-card.js` (an older release build; the Marketplace installs the pre-release asset), `hardware/` (`.sch` / `.brd`, 30 parts, 50 × 50 mm, placed and routed (Fusion autorouter 2026-11-06; `freerouting.py` is the alternative; checked by `check_board.py`); `render_board.py` previews and checks it; `pcb-checklist.md` tracks pre-order checks), `docs/`.
2. **Findings Log** (Claude Docs): https://claude.ai/artifact/5Sn3kTdLt2LpT6ntSge2MV
   - Read the **Findings (0.1.0)** tab only. **Archive** is the old development log, kept word for word; don't read or edit it.
   - Findings holds every current measurement, decision, the 0.1.0 schematic, PCB requirements P1–P6, open items, and the Publishing inputs Log.
   - Uploads (charts, CSVs, recordings, the Printables draft) are listed there by upload id.
3. **Perfboard Layout Worksheet** (Design artifact): https://claude.ai/artifact/LsjfovDwos7z8HTuVtFPhV. Updated to the 0.1.0 circuit. Any circuit change must land here too.

### Reading and writing the Findings Log

- The Findings tab is file `b7424bce-6eb3`, content node `a18950cd-89b0`. Read it with the Claude Docs `read` tool (`ref` = node, `container` = project `5Sn3kTdLt2LpT6ntSge2MV`).
- The result is about 80k characters of XML wrapped in JSON and is saved to a file. Flatten it with `python3 -I` (turn `</row>` into newlines, `</cell>` into ` | `, strip tags) before reading.
- Load the Docs `guide` (`topic.index`) before any write.
- A claude.ai artifact link is not a web page. Never fetch it with WebFetch or curl.

## Rules

- **No backwards compatibility while in development.** Old keys and alternative syntaxes are removed, not migrated or aliased.
- **Publishing log.** Whenever something worth publishing changes (a decision, a measured result, a new file version), add a dated row to the Log in Findings (0.1.0) › Publishing inputs. Don't wait until the end.
- **Where files go.** GitHub holds firmware, Home Assistant files, schematic and board files, diagrams and the write-up. Printables holds the case (Fusion source, STL, 3MF, print settings). Never duplicate files between them; link instead. The Printables draft lives in the Findings Log, not in GitHub.
- **No audio recordings** on GitHub or Printables.
- **Output Method names:** Volumetric (default, calibrated), Stroke (uncalibrated), Phase (untested, not verified to match the FC-T). Never "Linear Compensation", "Stroke Skip" or "FC-T" as a method name.
- **One global Output level** for every mode, default 100%. Never per-mode.
- **License:** PolyForm Noncommercial 1.0.0 (code) + CC BY-NC-SA 4.0 (hardware, docs, images). Only the owner may use this commercially.
- **Nothing on the owner's laptop.** Everything lives in this repo or in the Claude artifacts.
- **The repo is public** (owner's decision, 2026-12-14). Never commit secrets: tokens, passwords and the owner's own device config stay out of it.

## How the owner works

- Often on a phone: short, scannable messages.
- Direct and technically precise. No hedging, no restating what's settled.
- Advanced Home Assistant user, not a programmer. Prefer paste-ready YAML and UI-based setup over explanations of how to code or use the Linux CLI.
- When code changes, give whole sections, not fragments.
- Ask before long iterative test loops.
- Circuit, BOM and footprint changes are the owner's call: give a recommendation and ask.

## Environment

- Single branch: commit and push straight to `main`. Don't leave extra branches or open PRs.
- The session proxy blocks tag pushes and release creation. The owner creates releases from GitHub's Releases page on `main`; the next baseline release comes when the boards are ordered. The README's `releases/tag/v0.1.0` links are dead until then.
- Don't put model names or IDs in commits, code, or docs.
- Check the firmware with a local test config that `!include`s the package files (the real device config fetches from GitHub): `esphome config`, and `esphome compile` before pushing, with and without `fluid-gauge.yaml` (copy `secrets.example.yaml` to `secrets.yaml` first; never commit it). ESPHome isn't installed by default; the system pip can't build it, so use a venv: `python3 -m venv esp && esp/bin/pip install -U pip setuptools wheel && esp/bin/pip install esphome`.
- **Dashboard card releases:** `.github/workflows/card-prerelease.yaml` builds the release build from `src/` and publishes it as a pre-release `v0.5.0-alpha.N` (asset `fog-machine-card.js`) on every push to `main` that changes the card. The owner installs it from the Marketplace with Pre-release on (the repo is public, so the Marketplace can see it). `hacs.json` names the asset.
- **Firmware updates (from 2026-12-14):** the Firmware updates session changes the package files, compiles them and pushes to `main`; the owner installs from ESPHome Builder (the device config fetches the packages, `refresh: 0s`). Versions go up per change (0.2.3, 0.2.4, …), with no other suffix, in `core.yaml`'s project version. The core package must work without the fluid packages. ESPHome 2026.11+ needs `relation: via` on each sub-device; 2026.12+ needs `esp_driver_gptimer` in `include_builtin_idf_components` (core.yaml). Build with the ESPHome version the owner's Builder runs. The owner's own device config keeps the static IP block active; the repo copy is generic. No GitHub token is needed now that the repo is public.

## Open items (not started)

- PCB: circuit and placement are final (board revision 8, 2026-11-04: fluid level R14, R15, J3; optional external 5V J4 + D2 1N5817; touch on IO8/IO9, Ready on IO44, power sense on IO43; copper revision text "Revision A", set 2026-11-04). J2 DIN pin mapping done 2026-10-30 (1 5V, 2 Ready, 3 Zero, 4 Con, 5 Gnd). J2 footprint redrawn for the measured uxcell socket 2026-11-01. Placement updated and routed in Fusion 2026-11-06 (D2/J4 above the XIAO, Q1/D1 up; 4 vias; all routing rules now in the files). Ordered from OSH Park 2026-11-06 (Gerbers from Fusion's CAM Processor; 3 boards). Built 2026-12-11 (D1, C1, D2, J4 empty). Fluid gauge recalibrated 2026-12-20 (Swamp Juice, full tank). Next: test on the machine. (optional) Share the Gerbers (repo and/or PCBWay shared project): not until the owner says so.
- Fog Through Reheat
- Perceived output curve
- Phase quick check
- (optional) Re-verify the calibration table
- (Re)design the case and post to Printables
- (lowest priority) Monitor three feature requests: ESPHome discussions 3920 and 3921, Home Assistant discussion 5307. Details are under Open items in the Findings Log.
