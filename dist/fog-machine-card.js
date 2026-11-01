/**
 * Fog Machine card for Home Assistant, for the Fog Machine Controller
 * (https://github.com/GizmoGoody/chauvet-dj-home-assistant-fog-machine-controller).
 *
 * custom:fog-machine-card is Home Assistant's tile card, wrapped: the tile card
 * still draws the name, state, actions and features, so every tile card option
 * works the same way. The card adds:
 * - a Device option in place of the entity (the card uses the device's Status),
 * - an icon color that follows the machine, like the controller's LEDs,
 * - a Brand style (matte black, the machine's output port as the icon),
 * - features that hide and show with a tap on the card (or a chevron),
 * - a fog animation across the header while the machine fogs.
 *
 * Tile features (they also work in a plain tile card for the device's Status):
 * - custom:fog-machine-leds           the controller's five LEDs
 * - custom:fog-machine-mode           Mode, as a dropdown or buttons
 * - custom:fog-machine-manual         Burst, Deadman (hold to fog) and Manual Burst Duration
 * - custom:fog-machine-timer          Timer Duration and Timer Interval
 * - custom:fog-machine-output-method  Output Method, as a dropdown or buttons
 * - custom:fog-machine-output         Output
 * Each finds its entities on the same device as the card's entity.
 *
 * Every corner, color, font and size not set by the card's own style comes
 * from the theme's variables.
 *
 * Copyright (c) 2026 GizmoGoody (https://github.com/GizmoGoody)
 * PolyForm Noncommercial 1.0.0 (see LICENSES/PolyForm-Noncommercial-1.0.0.md)
 */

const VERSION = "0.4.2";
const CARD_TYPE = "fog-machine-card";
const EDITOR_TYPE = "fog-machine-card-editor";
const TILE_EDITOR_TYPE = "fog-machine-tile-card-editor";
const FEATURE_EDITOR_TYPE = "fog-machine-feature-editor";

// Material Design Icons (Pictogrammers, Apache 2.0) used by the card
const ICON = {
  power: "M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13",
  powerOff: "M12,3A9,9 0 0,0 3,12A9,9 0 0,0 12,21A9,9 0 0,0 21,12A9,9 0 0,0 12,3M12,19A7,7 0 0,1 5,12A7,7 0 0,1 12,5A7,7 0 0,1 19,12A7,7 0 0,1 12,19Z",
  dotsCircle: "M12 19C13.1 19 14 19.9 14 21S13.1 23 12 23 10 22.1 10 21 10.9 19 12 19M12 1C13.1 1 14 1.9 14 3S13.1 5 12 5 10 4.1 10 3 10.9 1 12 1M6 16C7.1 16 8 16.9 8 18S7.1 20 6 20 4 19.1 4 18 4.9 16 6 16M3 10C4.1 10 5 10.9 5 12S4.1 14 3 14 1 13.1 1 12 1.9 10 3 10M6 4C7.1 4 8 4.9 8 6S7.1 8 6 8 4 7.1 4 6 4.9 4 6 4M18 16C19.1 16 20 16.9 20 18S19.1 20 18 20 16 19.1 16 18 16.9 16 18 16M21 10C22.1 10 23 10.9 23 12S22.1 14 21 14 19 13.1 19 12 19.9 10 21 10M18 4C19.1 4 20 4.9 20 6S19.1 8 18 8 16 7.1 16 6 16.9 4 18 4Z",
  chevronDown: "M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",
  menuDown: "M7,10L12,15L17,10H7Z",
  minus: "M19,13H5V11H19V13Z",
  plus: "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",
  tune: "M3,17V19H9V17H3M3,5V7H13V5H3M13,21V19H21V17H13V15H11V21H13M7,9V11H3V13H7V15H9V9H7M21,13V11H11V13H21M15,9H17V7H21V5H17V3H15V9Z",
  waveform: "M22 12L20 13L19 14L18 13L17 16L16 13L15 21L14 13L13 15L12 13L11 17L10 13L9 22L8 13L7 19L6 13L5 14L4 13L2 12L4 11L5 10L6 11L7 5L8 11L9 2L10 11L11 7L12 11L13 9L14 11L15 3L16 11L17 8L18 11L19 10L20 11L22 12Z",
  sineWave: "M16.5,21C13.5,21 12.31,16.76 11.05,12.28C10.14,9.04 9,5 7.5,5C4.11,5 4,11.93 4,12H2C2,11.63 2.06,3 7.5,3C10.5,3 11.71,7.25 12.97,11.74C13.83,14.8 15,19 16.5,19C19.94,19 20.03,12.07 20.03,12H22.03C22.03,12.37 21.97,21 16.5,21Z",
  handPointingUp: "M14,3V13L17.2,11.31L17.42,11.28C17.71,11.28 17.97,11.4 18.16,11.6L18.9,12.37L14,16.57C13.74,16.84 13.39,17 13,17H6.5C5.73,17 5,16.3 5,15.5V11.14C5,10.53 5.35,10 5.85,9.8L10.79,7.6L12,7.47V3A1,1 0 0,1 13,2A1,1 0 0,1 14,3M5,19H13V22H5V19Z",
  timerOutline: "M12,20A7,7 0 0,1 5,13A7,7 0 0,1 12,6A7,7 0 0,1 19,13A7,7 0 0,1 12,20M19.03,7.39L20.45,5.97C20,5.46 19.55,5 19.04,4.56L17.62,6C16.07,4.74 14.12,4 12,4A9,9 0 0,0 3,13A9,9 0 0,0 12,22C17,22 21,17.97 21,13C21,10.88 20.26,8.93 19.03,7.39M11,14H13V8H11M15,1H9V3H15V1Z",
  infinity: "M18.6,6.62C21.58,6.62 24,9 24,12C24,14.96 21.58,17.37 18.6,17.37C17.15,17.37 15.8,16.81 14.78,15.8L12,13.34L9.17,15.85C8.2,16.82 6.84,17.38 5.4,17.38C2.42,17.38 0,14.96 0,12C0,9.04 2.42,6.62 5.4,6.62C6.84,6.62 8.2,7.18 9.22,8.2L12,10.66L14.83,8.15C15.8,7.18 17.16,6.62 18.6,6.62M7.8,14.39L10.5,12L7.84,9.65C7.16,8.97 6.31,8.62 5.4,8.62C3.53,8.62 2,10.13 2,12C2,13.87 3.53,15.38 5.4,15.38C6.31,15.38 7.16,15.03 7.8,14.39M16.2,9.61L13.5,12L16.16,14.35C16.84,15.03 17.7,15.38 18.6,15.38C20.47,15.38 22,13.87 22,12C22,10.13 20.47,8.62 18.6,8.62C17.69,8.62 16.84,8.97 16.2,9.61Z",
  beakerOutline: "M3,3H21V5A2,2 0 0,0 19,7V19A2,2 0 0,1 17,21H7A2,2 0 0,1 5,19V7A2,2 0 0,0 3,5V3M7,5V7H12V8H7V9H10V10H7V11H10V12H7V13H12V14H7V15H10V16H7V19H17V5H7Z",
  pump: "M2 21V15H3.5C3.18 14.06 3 13.05 3 12C3 7.03 7.03 3 12 3H22V9H20.5C20.82 9.94 21 10.95 21 12C21 16.97 16.97 21 12 21H2M5 12C5 13.28 5.34 14.47 5.94 15.5L9.4 13.5C9.15 13.06 9 12.55 9 12C9 11.35 9.21 10.75 9.56 10.26L6.3 7.93C5.5 9.08 5 10.5 5 12M12 19C14.59 19 16.85 17.59 18.06 15.5L14.6 13.5C14.08 14.4 13.11 15 12 15L11.71 15L11.33 18.97L12 19M12 9C13.21 9 14.26 9.72 14.73 10.76L18.37 9.1C17.27 6.68 14.83 5 12 5V9M12 11C11.45 11 11 11.45 11 12C11 12.55 11.45 13 12 13C12.55 13 13 12.55 13 12C13 11.45 12.55 11 12 11Z",
  weatherWindy: "M4,10A1,1 0 0,1 3,9A1,1 0 0,1 4,8H12A2,2 0 0,0 14,6A2,2 0 0,0 12,4C11.45,4 10.95,4.22 10.59,4.59C10.2,5 9.56,5 9.17,4.59C8.78,4.2 8.78,3.56 9.17,3.17C9.9,2.45 10.9,2 12,2A4,4 0 0,1 16,6A4,4 0 0,1 12,10H4M19,12A1,1 0 0,0 20,11A1,1 0 0,0 19,10C18.72,10 18.47,10.11 18.29,10.29C17.9,10.68 17.27,10.68 16.88,10.29C16.5,9.9 16.5,9.27 16.88,8.88C17.42,8.34 18.17,8 19,8A3,3 0 0,1 22,11A3,3 0 0,1 19,14H5A1,1 0 0,1 4,13A1,1 0 0,1 5,12H19M18,18H4A1,1 0 0,1 3,17A1,1 0 0,1 4,16H18A3,3 0 0,1 21,19A3,3 0 0,1 18,22C17.17,22 16.42,21.66 15.88,21.12C15.5,20.73 15.5,20.1 15.88,19.71C16.27,19.32 16.9,19.32 17.29,19.71C17.47,19.89 17.72,20 18,20A1,1 0 0,0 19,19A1,1 0 0,0 18,18Z",
  delete: "M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",
  weatherFog: "M3,15H13A1,1 0 0,1 14,16A1,1 0 0,1 13,17H3A1,1 0 0,1 2,16A1,1 0 0,1 3,15M16,15H21A1,1 0 0,1 22,16A1,1 0 0,1 21,17H16A1,1 0 0,1 15,16A1,1 0 0,1 16,15M1,12A5,5 0 0,1 6,7C7,4.65 9.3,3 12,3C15.43,3 18.24,5.66 18.5,9.03L19,9C21.19,9 22.97,10.76 23,13H21A2,2 0 0,0 19,11H17V10A5,5 0 0,0 12,5C9.5,5 7.45,6.82 7.06,9.19C6.73,9.07 6.37,9 6,9A3,3 0 0,0 3,12C3,12.35 3.06,12.69 3.17,13H1.1L1,12M3,19H5A1,1 0 0,1 6,20A1,1 0 0,1 5,21H3A1,1 0 0,1 2,20A1,1 0 0,1 3,19M8,19H21A1,1 0 0,1 22,20A1,1 0 0,1 21,21H8A1,1 0 0,1 7,20A1,1 0 0,1 8,19Z",
  drag: "M21 11H3V9H21V11M21 13H3V15H21V13Z",
  emoticonDead: "M12,2C6.47,2 2,6.47 2,12C2,17.53 6.47,22 12,22A10,10 0 0,0 22,12C22,6.47 17.5,2 12,2M6.76,8.82L7.82,7.76L8.88,8.82L9.94,7.76L11,8.82L9.94,9.88L11,10.94L9.94,12L8.88,10.94L7.82,12L6.76,10.94L7.82,9.88L6.76,8.82M6.89,17.5C7.69,15.46 9.67,14 12,14C14.33,14 16.31,15.46 17.11,17.5H6.89M17.24,10.94L16.18,12L15.12,10.94L14.06,12L13,10.94L14.06,9.88L13,8.82L14.06,7.76L15.12,8.82L16.18,7.76L17.24,8.82L16.18,9.88L17.24,10.94Z",
  gestureTapHold: "M10,9A1,1 0 0,1 11,8A1,1 0 0,1 12,9V13.47L13.21,13.6L18.15,15.79C18.68,16.03 19,16.56 19,17.14V21.5C18.97,22.32 18.32,22.97 17.5,23H11C10.62,23 10.26,22.85 10,22.57L5.1,18.37L5.84,17.6C6.03,17.39 6.3,17.28 6.58,17.28H6.8L10,19V9M9,12.44V9A2,2 0 0,1 11,7A2,2 0 0,1 13,9V12.44C14.19,11.75 15,10.47 15,9A4,4 0 0,0 11,5A4,4 0 0,0 7,9C7,10.47 7.81,11.75 9,12.44Z",
};

// ---------------------------------------------------------------------------
// The device's entities, found by the names the firmware gives them
// ---------------------------------------------------------------------------

const MACHINE_ROLES = {
  status: ["sensor", "Status"],
  mode: ["select", "Mode"],
  method: ["select", "Output Method"],
  output: ["number", "Output"],
  duration: ["number", "Timer Duration"],
  interval: ["number", "Timer Interval"],
  burst_duration: ["number", "Manual Burst Duration"],
  burst: ["button", "Manual Burst"],
  deadman: ["button", "Manual Deadman Heartbeat"],
  powered: ["binary_sensor", "Powered"],
  ready: ["binary_sensor", "Ready"],
  heater: ["binary_sensor", "Heater"],
  zero: ["binary_sensor", "Zero-Cross Signal"],
  power: ["switch", "Power"],
};
// On the controller (the Fog Machine device's parent)
const CONTROLLER_ROLES = {
  wifi: ["sensor", "WiFi Signal"],
  led_test: ["select", "LED Test"],
  led_brightness: ["number", "LED Brightness"],
  trim_red: ["number", "LED Trim – Red"],
  trim_green: ["number", "LED Trim – Green"],
  trim_blue: ["number", "LED Trim – Blue"],
  trim_white: ["number", "LED Trim – White"],
  trim_yellow: ["number", "LED Trim – Yellow"],
};

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
const roleCache = new WeakMap();

// Entity IDs end in the entity's name (Home Assistant builds them that way)
function findRoles(hass, deviceId, table) {
  if (!hass?.entities || !deviceId) return {};
  let perHass = roleCache.get(hass.entities);
  if (!perHass) roleCache.set(hass.entities, (perHass = new Map()));
  const key = `${deviceId}|${table === MACHINE_ROLES ? "m" : "c"}`;
  if (perHass.has(key)) return perHass.get(key);
  const ids = Object.keys(hass.entities).filter((id) => hass.entities[id].device_id === deviceId);
  const found = {};
  for (const [role, [domain, name]] of Object.entries(table)) {
    const s = slug(name);
    for (const id of ids) {
      if (!id.startsWith(`${domain}.`)) continue;
      const object = id.slice(domain.length + 1);
      if (object === s || object.endsWith(`_${s}`)) {
        found[role] = id;
        break;
      }
    }
  }
  perHass.set(key, found);
  return found;
}

const deviceOf = (hass, entityId) => hass?.entities?.[entityId]?.device_id;
const controllerOf = (hass, deviceId) => hass?.devices?.[deviceId]?.via_device_id || deviceId;
const machineRoles = (hass, deviceId) => findRoles(hass, deviceId, MACHINE_ROLES);
const controllerRoles = (hass, deviceId) => findRoles(hass, controllerOf(hass, deviceId), CONTROLLER_ROLES);

function isFogMachine(hass, deviceId) {
  const r = machineRoles(hass, deviceId);
  return Boolean(r.status && r.mode && r.burst);
}
const fogMachines = (hass) => Object.keys(hass?.devices ?? {}).filter((id) => isFogMachine(hass, id));
const deviceName = (hass, deviceId) => {
  const device = hass?.devices?.[deviceId];
  return device?.name_by_user || device?.name || "Fog Machine";
};

// ---------------------------------------------------------------------------
// The machine, as the card reads it from the device's entities
// ---------------------------------------------------------------------------

const UNAVAILABLE = "unavailable";

// Zero-Cross Signal reads Unknown while the machine is off (no mains, so no
// signal to look for). Then the last Connected / Disconnected reading counts:
// seen live, or else from Home Assistant's history. Never known: Disconnected.
const zeroMemory = new Map();
const ZERO_EVENT = "fog-machine-zero";
function zeroReading(hass, id) {
  if (!id) return { connected: false, now: undefined, last: undefined };
  let entry = zeroMemory.get(id);
  if (!entry) zeroMemory.set(id, (entry = {}));
  const now = hass.states[id]?.state;
  if (now === "on" || now === "off") entry.last = now;
  else if (!entry.last && !entry.asked && hass.callWS) {
    entry.asked = true;
    hass.callWS({
      type: "history/history_during_period",
      start_time: new Date(Date.now() - 10 * 86400000).toISOString(),
      entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false,
    }).then((result) => {
      const states = result?.[id] ?? [];
      for (let i = states.length - 1; i >= 0; i--) {
        const value = states[i].s ?? states[i].state;
        if (value === "on" || value === "off") {
          if (!entry.last) entry.last = value;
          break;
        }
      }
      if (entry.last) window.dispatchEvent(new CustomEvent(ZERO_EVENT));
    }).catch(() => {});
  }
  return { connected: entry.last === "on", now, last: entry.last };
}

function machineView(hass, deviceId) {
  const r = machineRoles(hass, deviceId);
  const c = controllerRoles(hass, deviceId);
  const state = (id) => (id ? hass.states[id] : undefined);
  const on = (id) => state(id)?.state === "on";
  const status = state(r.status)?.state;
  const available = Boolean(status) && status !== UNAVAILABLE;
  const zero = zeroReading(hass, r.zero);
  const number = (id, fallback) => {
    const v = Number(state(id)?.state);
    return Number.isFinite(v) ? v : fallback;
  };
  const test = state(c.led_test);
  return {
    roles: r,
    controller: c,
    status: status ?? "",
    available,
    powered: on(r.powered),
    ready: on(r.ready),
    heater: on(r.heater),
    // Output Method and Output do nothing without the Zero lead: Connected, or last read Connected
    zero: available && zero.connected,
    zeroReading: zero,
    fogging: /Fogging|^Manual Burst$/.test(status ?? ""),
    capped: /^Manual Deadman Limit/.test(status ?? ""),
    // Calibration is waiting on the person (the controller blinks Yellow)
    calTurn: /^CAL:/.test(status ?? "") && /Calibration Next|Start a voice memo/i.test(status ?? ""),
    mode: state(r.mode)?.state,
    output: number(r.output, 100),
    ledTest: test?.state ?? "Off",
    ledTestSince: test ? Date.parse(test.last_changed) : 0,
    brightness: number(c.led_brightness, 100),
    trims: {
      red: number(c.trim_red, 100), green: number(c.trim_green, 100), blue: number(c.trim_blue, 100),
      white: number(c.trim_white, 100), yellow: number(c.trim_yellow, 100),
    },
  };
}

// The icon (and feature) color: green fogging, amber a problem, purple Ready
// and heating, blue Ready, red heating (not Ready), and the text color on;
// grey off. Names are Home Assistant's theme colors.
function machineColor(view) {
  if (!view.available || !view.powered) return "var(--state-inactive-color)";
  if (view.fogging) return "green";
  if (view.capped || view.calTurn) return "amber";
  if (view.ready && view.heater) return "purple";
  if (view.ready) return "blue";
  if (view.heater) return "red";
  return "var(--primary-text-color)";
}

const LED_IDS = ["red", "blue", "green", "yellow", "white"];
const LED_NAMES = { red: "Red", blue: "Blue", green: "Green", yellow: "Yellow", white: "White" };
const LED_COLORS = { red: "#ff2a2a", blue: "#3d7bff", green: "#22dd44", yellow: "#ffc400", white: "#f6f6ff" };
// The controller's LED Test runs in its wiring order
const LED_TEST_ORDER = ["red", "green", "blue", "white", "yellow"];

// What each LED shows, like the controller: level 0 to 1 (LED Brightness x
// the LED's trim), and which are unknown (Home Assistant can't reach it)
function ledLevels(view, now = Date.now()) {
  const blink = Math.floor(now / 250) % 2 === 1;   // the controller's 2 Hz blink
  const on = { red: 0, blue: 0, green: 0, yellow: 0, white: 0 };
  const unknown = {};
  if (view.ledTest && view.ledTest !== "Off" && view.ledTest !== UNAVAILABLE) {
    if (view.ledTest === "All On") for (const id of LED_IDS) on[id] = 1;
    else {
      const step = Math.floor(Math.max(0, now - view.ledTestSince) / 3000) % 5;
      on[LED_TEST_ORDER[step]] = view.ledTest === "Sequence Steady" || blink ? 1 : 0;
    }
  } else if (!view.available) {
    for (const id of ["red", "blue", "green", "white"]) unknown[id] = true;
    on.yellow = blink ? 1 : 0;
  } else {
    if (view.powered) on.white = 1;
    if (view.powered && view.heater) on.red = 1;
    if (view.ready) on.blue = 1;
    if (view.fogging) on.green = 1;
    if (view.calTurn) on.yellow = blink ? 1 : 0;
  }
  const level = {};
  for (const id of LED_IDS) level[id] = on[id] * Math.min(1, (view.brightness / 100) * (view.trims[id] / 100));
  return { level, unknown, animated: (view.ledTest !== "Off" && view.ledTest !== UNAVAILABLE) || !view.available || view.calTurn };
}

// ---------------------------------------------------------------------------
// Features
// ---------------------------------------------------------------------------

const FEATURES = {
  leds: "Fog Machine LEDs",
  power: "Fog Machine power",
  mode: "Fog Machine mode",
  manual: "Fog Machine manual",
  timer: "Fog Machine timer",
  "output-method": "Fog Machine output method",
  output: "Fog Machine output",
};
const featureTag = (kind) => `fog-machine-${kind}`;
const kindOf = (feature) => String(feature?.type ?? "").replace(/^custom:fog-machine-/, "");
const isOurs = (feature) => String(feature?.type ?? "").startsWith("custom:fog-machine-") && kindOf(feature) in FEATURES;

const CONTROLS = { manual: ["buttons", "burst_duration"], timer: ["duration", "interval"] };
const CONTROL_NAMES = {
  buttons: "Burst and Deadman", burst_duration: "Burst Duration", duration: "Duration", interval: "Interval",
  burst: "Burst", deadman: "Deadman",
};
// Hover text: the entities' full names
const CONTROL_TITLES = {
  burst_duration: "Manual Burst Duration", duration: "Timer Duration", interval: "Timer Interval", output: "Output",
  burst: "Manual Burst", deadman: "Manual Deadman (hold to fog)", mode: "Mode", method: "Output Method",
};
// Under a number's value, so similar controls can't be mixed up
const CONTROL_CAPTIONS = { burst_duration: "Burst Duration", duration: "Timer Duration", interval: "Timer Interval", output: "Output" };
// With only the active mode's features on the card, the mode goes without saying
const SHORT_CAPTIONS = { burst_duration: "Duration", duration: "Duration", interval: "Interval", output: "Output" };
// The mode letters and colors (the icon badge, and the selected Mode button's icon)
const MODE_MARKS = { Manual: ["M", "var(--green-color, #4caf50)"], Timer: ["T", "var(--yellow-color, #ffeb3b)"], Continuous: ["C", "var(--red-color, #f44336)"] };
const OPTION_ICONS = {
  Manual: ICON.handPointingUp, Timer: ICON.timerOutline, Continuous: ICON.infinity,
  Volumetric: ICON.beakerOutline, Stroke: ICON.pump, Phase: ICON.sineWave,
};
const BUTTON_ICONS = { burst: ICON.weatherWindy, deadman: ICON.emoticonDead };

const ledsOf = (f) => (Array.isArray(f.leds) ? f.leds.filter((id) => LED_IDS.includes(id)) : LED_IDS);
const controlsOf = (f) => (Array.isArray(f.controls) ? f.controls.filter((c) => CONTROLS[kindOf(f)]?.includes(c)) : CONTROLS[kindOf(f)] ?? []);
const buttonsOf = (f) => (Array.isArray(f.buttons) ? f.buttons.filter((b) => b === "burst" || b === "deadman") : ["burst", "deadman"]);
// Icons and/or Labels: at least one; Labels by default
const showOf = (icons, labels) => {
  const l = labels !== false;
  const i = icons === true || !l;
  return { icons: i, labels: l };
};
const selectorShow = (f) => showOf(f.icons, f.labels);
const buttonShow = (f) => showOf(f.button_icons, f.button_labels);
const numberStyle = (f, control) => (f.styles?.[control] ?? (control === "output" ? f.style : undefined)) === "slider" ? "slider" : "buttons";
const selectStyle = (f) => (f.style === "buttons" ? "buttons" : "dropdown");

// The switch the Power feature turns on and off: its own, or the device's Power switch
const powerOf = (f, view) => f.entity || view.roles.power;

// Selector buttons with labels need the full width; everything else fits half
function isHalf(feature) {
  const kind = kindOf(feature);
  if (kind === "mode" || kind === "output-method") return selectStyle(feature) === "dropdown" || !selectorShow(feature).labels;
  return true;
}

const svg = (path, cls = "") => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
const esc = (text) => String(text ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);

// The card this feature sits in, if any (through shadow roots)
function findCard(el) {
  let node = el;
  while (node) {
    if (node.localName === CARD_TYPE) return node;
    node = node.parentNode || node.host || null;
  }
  return null;
}

let colorProbe;
// Dark or white text, whichever reads better on the color a custom property resolves to
function textOn(el, property) {
  const resolved = getComputedStyle(el).getPropertyValue(property).trim();
  if (!resolved) return "#fff";
  colorProbe ??= document.createElement("canvas").getContext("2d");
  colorProbe.fillStyle = "#000";
  colorProbe.fillStyle = resolved;
  const value = colorProbe.fillStyle;
  let r, g, b;
  if (value.startsWith("#")) [r, g, b] = [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16));
  else [r, g, b] = (value.match(/[\d.]+/g) ?? [0, 0, 0]).map(Number);
  const lin = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const lum = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return lum > 0.45 ? "#111" : "#fff";
}

// Home Assistant's own control looks (ha-control-button, -number-buttons,
// -slider, -select-menu, -select), sized by the feature variables, with the
// card's Features style on top
const FEATURE_CSS = `
  :host { display: block; --fm-tint: color-mix(in srgb, var(--disabled-color, #bdbdbd) 20%, transparent); }
  .row { display: flex; gap: var(--feature-button-spacing, 12px); height: var(--feature-height, 42px); min-width: 0; }
  .row > * { flex: 1 1 0; min-width: 0; }
  .grp { display: flex; gap: var(--feature-button-spacing, 12px); }
  .grp > * { flex: 1 1 0; min-width: 0; }
  button { font-family: inherit; }
  .off { opacity: .5; pointer-events: none; }
  .oi { width: 20px; height: 20px; fill: currentColor; flex: none; }

  .btn {
    border: 0; border-radius: var(--feature-border-radius, 12px); color: var(--primary-text-color);
    font-size: 14px; font-weight: var(--ha-font-weight-medium, 500); cursor: pointer; position: relative; overflow: hidden;
    background: var(--fm-tint); user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; touch-action: none;
    transition: transform .06s, box-shadow .06s, background .1s; white-space: nowrap; text-overflow: ellipsis; padding: 0 4px;
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  }
  .btn.down { transform: scale(.95); background: color-mix(in srgb, var(--feature-color) 45%, transparent); box-shadow: inset 0 2px 6px rgba(0, 0, 0, .35); }

  .nb {
    position: relative; border-radius: var(--feature-border-radius, 12px); background: var(--fm-tint);
    display: flex; align-items: center; justify-content: center; color: var(--primary-text-color);
    font-size: 14px; font-weight: var(--ha-font-weight-medium, 500); font-variant-numeric: tabular-nums; white-space: nowrap;
  }
  .nb .u { margin-left: 3px; }
  .nb .val { display: flex; flex-direction: column; align-items: center; line-height: 1.15; min-width: 0; padding: 0 36px; }
  .cap { font-size: 10px; font-weight: 400; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }
  .nb button { position: absolute; top: 0; bottom: 0; width: 35px; border: 0; background: none; color: inherit; cursor: pointer; padding: 0; display: grid; place-items: center; }
  .nb button svg { width: 16px; height: 16px; fill: currentColor; }
  .nb .minus { left: 0; } .nb .plus { right: 0; }

  .sl { position: relative; border-radius: var(--feature-border-radius, 12px); overflow: hidden; cursor: pointer; touch-action: none; outline: none; }
  .sl:focus-visible { box-shadow: 0 0 0 2px var(--feature-color); }
  .sl .bg { position: absolute; inset: 0; background: var(--feature-color); opacity: .2; }
  .sl .bar { position: absolute; inset: 0 auto 0 0; background: var(--feature-color); border-radius: min(var(--feature-border-radius, 12px), var(--ha-border-radius-md)); transition: width .18s ease-in-out; }
  .sl.drag .bar { transition: none; }
  .sl .bar::after { content: ""; position: absolute; top: 25%; bottom: 25%; right: 5px; width: 4px; border-radius: 4px; background: #fff; }

  .dd {
    display: flex; align-items: center; gap: 10px; padding: 6px 10px; border: 0; border-radius: var(--feature-border-radius, 12px);
    background: var(--fm-tint); color: var(--primary-text-color); cursor: pointer; text-align: left; font: inherit;
  }
  .dd svg { width: 20px; height: 20px; fill: currentColor; flex: none; }
  .dd .c { flex: 1; min-width: 0; line-height: 1.25; }
  .dd .l { font-size: 12px; letter-spacing: .4px; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .dd .v { font-size: 14px; display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

  .cs { display: flex; min-width: max-content; border-radius: var(--feature-border-radius, 12px); background: var(--fm-tint); overflow: hidden; }
  .cs.ionly { min-width: 0; }
  .cs button {
    flex: 1 0 auto; border: 0; background: none; color: var(--primary-text-color); font-size: 13px; font-weight: var(--ha-font-weight-medium, 500);
    cursor: pointer; border-radius: var(--feature-border-radius, 12px); min-width: 0; white-space: nowrap; padding: 0 8px;
    display: inline-flex; align-items: center; justify-content: center; gap: 6px;
  }
  .cs.ionly button { flex: 1 1 0; padding: 0; }
  .cs button[aria-checked="true"] { background: var(--feature-color); color: var(--fm-on, #fff); }
  /* Mode: the selected button's icon in the mode's color (M green, T yellow, C red) */
  .cs.modes button[aria-checked="true"] { background: color-mix(in srgb, var(--fm-mode, var(--disabled-color, #bdbdbd)) 22%, transparent); color: var(--primary-text-color); }
  .cs.modes button[aria-checked="true"] .oi, .cs.modes.ionly button[aria-checked="true"] span { color: var(--fm-mode, currentColor); }

  .leds { display: flex; justify-content: space-evenly; align-items: center; height: var(--feature-height, 42px); }
  .led {
    --c: #f33; --b: 0; width: 24px; height: 24px; border-radius: 50%; position: relative; flex: none;
    background: radial-gradient(circle, color-mix(in srgb, var(--c) 26%, #000) 0 30%, color-mix(in srgb, var(--c) 14%, #0d0d0d) 60%, #0a0a0a 100%);
    box-shadow: inset 0 0 0 1.5px rgba(255, 255, 255, .14), inset 0 -3px 5px rgba(0, 0, 0, .6), 0 1px 2px rgba(0, 0, 0, .6);
  }
  .led::before { content: ""; position: absolute; inset: 39%; border-radius: 2px; background: color-mix(in srgb, var(--c) 40%, #222); }
  .led::after { content: ""; position: absolute; left: 20%; top: 12%; width: 36%; height: 26%; border-radius: 50%; background: radial-gradient(ellipse, rgba(255, 255, 255, .8), rgba(255, 255, 255, 0) 70%); }
  .led i {
    position: absolute; inset: 0; border-radius: 50%; opacity: var(--b);
    background: radial-gradient(circle, #fff 0 14%, var(--c) 34%, color-mix(in srgb, var(--c) 65%, #000) 100%);
    box-shadow: 0 0 9px 2px var(--c), 0 0 22px 7px color-mix(in srgb, var(--c) 45%, transparent);
  }
  .led.unk { opacity: .35; }
  .led.unk::before { background: repeating-linear-gradient(45deg, #777 0 2px, transparent 2px 4px); }

  .tip {
    position: fixed; z-index: 10; transform: translate(-50%, -110%); background: var(--clear-background-color, var(--card-background-color));
    color: var(--primary-text-color); font-size: 14px; border-radius: 12px; padding: 2px 7px; box-shadow: 0 2px 5px rgba(0, 0, 0, .25); pointer-events: none;
  }

  .sw { position: relative; display: flex; box-sizing: border-box; padding: 4px; border-radius: var(--feature-border-radius, 12px); cursor: pointer; outline: none; user-select: none; -webkit-tap-highlight-color: transparent; }
  .sw .bg { position: absolute; inset: 0; border-radius: inherit; background-color: var(--disabled-color); opacity: .2; transition: background-color 180ms ease-in-out; }
  .sw:hover .bg, .sw:focus-visible .bg { opacity: .4; }
  .sw .knob { position: relative; width: 50%; height: 100%; display: flex; align-items: center; justify-content: center; color: #fff;
    border-radius: calc(var(--feature-border-radius, 12px) - 4px); background-color: var(--disabled-color); transition: transform 180ms ease-in-out, background-color 180ms ease-in-out; }
  .sw[aria-checked="true"] .bg, .sw[aria-checked="true"] .knob { background-color: var(--feature-color); }
  .sw[aria-checked="true"] .knob { transform: translateX(100%); }

  /* Flat and Console: the card's style does not show through the controls */
  :host([fm-features="flat"]) .btn, :host([fm-features="flat"]) .nb, :host([fm-features="flat"]) .dd,
  :host([fm-features="flat"]) .cs, :host([fm-features="flat"]) .sl, :host([fm-features="console"]) .sl {
    background-color: var(--fm-backing, transparent);
  }
  :host([fm-features="flat"]) .btn, :host([fm-features="flat"]) .nb, :host([fm-features="flat"]) .dd, :host([fm-features="flat"]) .cs {
    background-image: linear-gradient(var(--fm-tint), var(--fm-tint));
  }
  /* Console: every key presses into the panel; no container around a feature */
  :host([fm-features="console"]) .btn, :host([fm-features="console"]) .nb button, :host([fm-features="console"]) .dd, :host([fm-features="console"]) .cs button {
    background: linear-gradient(color-mix(in srgb, var(--primary-text-color) 22%, #2a2a2a), color-mix(in srgb, var(--primary-text-color) 8%, #1a1a1a));
    box-shadow: 0 0 0 2px rgba(0, 0, 0, .45), 0 2px 0 rgba(0, 0, 0, .9), 0 3px 5px rgba(0, 0, 0, .4), inset 0 1px 0 rgba(255, 255, 255, .18);
    color: #eee; transition: transform .05s, box-shadow .05s, filter .05s;
  }
  :host([fm-features="console"]) .btn.down, :host([fm-features="console"]) .nb button:active, :host([fm-features="console"]) .cs button[aria-checked="true"] {
    transform: scale(.965); filter: brightness(.8); box-shadow: 0 0 0 2px rgba(0, 0, 0, .45), inset 0 2px 5px rgba(0, 0, 0, .85);
  }
  :host([fm-features="console"]) .cs button[aria-checked="true"] { color: var(--feature-color); filter: brightness(.9); }
  :host([fm-features="console"]) .cs.modes button[aria-checked="true"] { color: #eee; }
  :host([fm-features="console"]) .cs.modes button[aria-checked="true"] .oi { color: var(--fm-mode, currentColor); }
  :host([fm-features="console"]) .nb, :host([fm-features="console"]) .cs { background: none; }
  :host([fm-features="console"]) .cs { gap: var(--feature-button-spacing, 12px); }
  :host([fm-features="console"]) .nb button { width: 42px; border-radius: var(--feature-border-radius, 12px); }
  :host([fm-features="console"]) .cs button { border-radius: var(--feature-border-radius, 12px); }
  :host([fm-features="console"]) .sl { box-shadow: inset 0 2px 5px rgba(0, 0, 0, .7), 0 0 0 2px rgba(0, 0, 0, .45); }
  :host([fm-features="console"]) .sl .bg { opacity: .12; background: #000; }
  :host([fm-features="flat"]) .sw .bg { opacity: 1; background: var(--fm-backing, transparent) linear-gradient(var(--fm-tint), var(--fm-tint)); }
  :host([fm-features="console"]) .sw { box-shadow: inset 0 2px 5px rgba(0, 0, 0, .7), 0 0 0 2px rgba(0, 0, 0, .45); }
  :host([fm-features="console"]) .sw .bg { opacity: .12; background: #000; }
  :host([fm-features="console"]) .sw .knob {
    background: linear-gradient(color-mix(in srgb, var(--primary-text-color) 22%, #2a2a2a), color-mix(in srgb, var(--primary-text-color) 8%, #1a1a1a));
    box-shadow: 0 0 0 2px rgba(0, 0, 0, .45), 0 2px 0 rgba(0, 0, 0, .9), 0 3px 5px rgba(0, 0, 0, .4), inset 0 1px 0 rgba(255, 255, 255, .18); color: #eee;
  }
  :host([fm-features="console"]) .sw[aria-checked="true"] .knob { color: var(--feature-color); }
`;
let featureSheet;
function adoptFeatureCss(root) {
  try {
    featureSheet ??= new CSSStyleSheet();
    if (!featureSheet.cssRules.length) featureSheet.replaceSync(FEATURE_CSS);
    root.adoptedStyleSheets = [featureSheet];
    return "";
  } catch (err) {
    return `<style>${FEATURE_CSS}</style>`;   // browsers without constructable style sheets
  }
}

// A dropdown's list, on top of everything (outside the card, so nothing clips it)
let openMenu = null;
function closeMenu() {
  if (!openMenu) return;
  openMenu.el.remove();
  document.removeEventListener("pointerdown", openMenu.outside, true);
  document.removeEventListener("keydown", openMenu.key, true);
  window.removeEventListener("scroll", openMenu.scroll, true);
  window.removeEventListener("resize", openMenu.scroll);
  openMenu = null;
}
function showMenu(anchor, options, value, pick) {
  // A second tap on the same selector closes it without a change
  if (openMenu?.anchor === anchor) return closeMenu();
  closeMenu();
  const r = anchor.getBoundingClientRect();
  const el = document.createElement("div");
  el.setAttribute("role", "listbox");
  Object.assign(el.style, {
    position: "fixed", zIndex: "9999", left: `${r.left}px`, top: `${r.bottom + 4}px`, minWidth: `${r.width}px`,
    background: "var(--card-background-color, #fff)", color: "var(--primary-text-color, #212121)",
    borderRadius: "12px", boxShadow: "0 6px 20px rgba(0, 0, 0, .35)", padding: "6px 0",
    fontFamily: "var(--ha-font-family-body, Roboto, sans-serif)", fontSize: "14px",
  });
  for (const option of options) {
    const item = document.createElement("button");
    item.type = "button";
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", String(option === value));
    item.textContent = option;
    Object.assign(item.style, {
      display: "block", width: "100%", textAlign: "left", background: option === value ? "rgba(128, 128, 128, .15)" : "none",
      border: "0", color: "inherit", padding: "10px 16px", font: "inherit", fontWeight: option === value ? "700" : "400", cursor: "pointer",
    });
    item.addEventListener("click", () => {
      closeMenu();
      if (option !== value) pick(option);
    });
    el.append(item);
  }
  document.body.append(el);
  // Keep the list on screen
  const m = el.getBoundingClientRect();
  if (m.bottom > window.innerHeight - 8) el.style.top = `${Math.max(8, r.top - m.height - 4)}px`;
  if (m.right > window.innerWidth - 8) el.style.left = `${Math.max(8, window.innerWidth - m.width - 8)}px`;
  const outside = (ev) => {
    const path = ev.composedPath();
    if (path.includes(el) || path.includes(anchor)) return;   // the selector's own tap closes it
    closeMenu();
  };
  const key = (ev) => { if (ev.key === "Escape") closeMenu(); };
  const scroll = (ev) => { if (!el.contains(ev.target)) closeMenu(); };
  openMenu = { el, anchor, outside, key, scroll };
  document.addEventListener("pointerdown", outside, true);
  document.addEventListener("keydown", key, true);
  window.addEventListener("scroll", scroll, true);
  window.addEventListener("resize", scroll);
  el.querySelector('[aria-selected="true"]')?.focus();
}

// Keep getting a finger's events after it slides off the control (some browsers refuse; it still works)
const capture = (el, ev) => {
  try {
    el.setPointerCapture(ev.pointerId);
  } catch (err) {
    // no capture: the control still gets its own up and cancel events
  }
};

const decimals = (step) => {
  const text = String(step);
  return text.includes(".") ? text.split(".")[1].length : 0;
};

class FogMachineFeature extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._inline = adoptFeatureCss(this.shadowRoot);
  }

  static getConfigElement() {
    return document.createElement(FEATURE_EDITOR_TYPE);
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this._config = config;
    this._key = undefined;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  get hass() {
    return this._hass;
  }

  set context(context) {
    this._context = context;
    this._key = undefined;
    this._render();
  }

  connectedCallback() {
    this._key = undefined;
    this._onZero ??= () => { this._key = undefined; this._render(); };
    window.addEventListener(ZERO_EVENT, this._onZero);
    this._render();
  }

  disconnectedCallback() {
    window.removeEventListener(ZERO_EVENT, this._onZero);
    this._release?.();
    if (openMenu && this.shadowRoot.contains(openMenu.anchor)) closeMenu();
    clearInterval(this._ticker);
    this._ticker = undefined;
  }

  get _deviceId() {
    return deviceOf(this._hass, this._context?.entity_id);
  }

  _call(domain, service, data) {
    return this._hass?.callService(domain, service, data)?.catch?.((err) => console.error(`${CARD_TYPE}: ${domain}.${service} failed`, err));
  }

  // The card's look (Style, Features style) and where this feature sits in the card's layout
  _applyHost() {
    const card = findCard(this);
    const look = card?.fmLook;
    this.toggleAttribute("fm-brand", look?.style === "brand");
    if (look && look.features_style !== "match") this.setAttribute("fm-features", look.features_style);
    else this.removeAttribute("fm-features");
    const cell = this._config?._fm_cell;
    const host = this.getRootNode()?.host;
    if (!host || !cell || cell === "stack") return;
    // The card lays out its features the way the tile card does, one control
    // per place; a full-width one spans both columns
    host.style.gridColumn = cell === "wide" ? "1 / -1" : "auto";
    host.style.setProperty("--feature-columns", cell === "wide" ? "1" : "2");
    if (cell === "right") {
      host.style.boxSizing = "border-box";
      host.style.marginInlineStart = "calc(-1 * var(--feature-divider-inset, 0px))";
      host.style.paddingInlineStart = "var(--feature-divider-inset, 0px)";
      host.style.borderInlineStart = "var(--ha-card-feature-divider, none)";
    } else {
      host.style.marginInlineStart = "0";
      host.style.paddingInlineStart = "0";
      host.style.borderInlineStart = "none";
    }
  }

  _render() {
    if (!this._hass || !this._config || !this._context || !this.isConnected) return;
    const deviceId = this._deviceId;
    const view = machineView(this._hass, deviceId);
    const look = findCard(this)?.fmLook;
    const key = JSON.stringify([this._config, look, view.zero, this._stateKey(view)]);
    if (key === this._key) return;
    if (this._busy) {
      this._dirty = true;
      return;
    }
    this._key = key;
    this._applyHost();
    this.shadowRoot.innerHTML = this._inline + this._html(view);
    this.style.setProperty("--fm-on", textOn(this, "--feature-color"));
    this._wire(view);
  }

  _stateKey(view) {
    const r = view.roles;
    return this._roles().map((role) => {
      const s = r[role] ? this._hass.states[r[role]] : undefined;
      return s ? [s.state, s.attributes.min, s.attributes.max, s.attributes.step, s.attributes.options] : null;
    });
  }

  _roles() {
    return [];
  }

  _done() {
    this._busy = false;
    if (this._dirty) {
      this._dirty = false;
      this._key = undefined;
      this._render();
    }
  }

  // ---- controls ----

  _number(control, role, style, view) {
    const id = view.roles[role];
    const s = id ? this._hass.states[id] : undefined;
    const a = s?.attributes ?? {};
    const value = Number(s?.state);
    const label = CONTROL_TITLES[control] ?? "Output";
    const caption = (findCard(this)?.fmLook?.active_mode_only ? SHORT_CAPTIONS : CONTROL_CAPTIONS)[control] ?? "";
    const off = !s || s.state === UNAVAILABLE || !Number.isFinite(value);
    const min = Number(a.min ?? 0);
    const max = Number(a.max ?? 100);
    if (style === "slider") {
      const p = off || max <= min ? 0 : (value - min) / (max - min);
      return `<div class="sl${off ? " off" : ""}" data-num="${id}" data-cap="${esc(caption)}" role="slider" tabindex="0" aria-label="${esc(label)}"
        aria-valuemin="${min}" aria-valuemax="${max}" aria-valuenow="${off ? "" : value}" title="${esc(label)}"><div class="bg"></div><div class="bar" style="width:calc(14px + ${p} * (100% - 14px))"></div></div>`;
    }
    const text = off ? "—" : value.toFixed(decimals(a.step ?? 1));
    return `<div class="nb${off ? " off" : ""}" data-num="${id}" role="spinbutton" aria-label="${esc(label)}" title="${esc(label)}">
      <button type="button" class="minus" data-d="-1" aria-label="Decrease ${esc(label)}">${svg(ICON.minus)}</button>
      <span class="val"><span>${esc(text)}${a.unit_of_measurement && !off ? `<span class="u">${esc(a.unit_of_measurement)}</span>` : ""}</span><span class="cap">${esc(caption)}</span></span>
      <button type="button" class="plus" data-d="1" aria-label="Increase ${esc(label)}">${svg(ICON.plus)}</button></div>`;
  }

  _select(role, style, show, label, icon, view) {
    const id = view.roles[role];
    const marks = role === "mode";
    const s = id ? this._hass.states[id] : undefined;
    const off = !s || s.state === UNAVAILABLE;
    const options = s?.attributes?.options ?? [];
    // Mode with the machine off: the selected button keeps its place but not its color
    const selected = s?.state;
    if (style === "buttons") {
      return `<div class="cs${show.labels ? "" : " ionly"}${marks ? " modes" : ""}${off ? " off" : ""}" role="radiogroup" aria-label="${esc(label)}">${options.map((o) =>
        `<button type="button" role="radio" aria-checked="${o === selected}" data-sel="${id}" data-v="${esc(o)}" title="${esc(`${label}: ${o}`)}" aria-label="${esc(o)}"${
          marks && MODE_MARKS[o] && view.powered ? ` style="--fm-mode:${MODE_MARKS[o][1]}"` : ""}>${
          show.icons && OPTION_ICONS[o] ? svg(OPTION_ICONS[o], "oi") : ""}${show.labels || !OPTION_ICONS[o] ? `<span>${esc(o)}</span>` : ""}</button>`).join("")}</div>`;
    }
    return `<button type="button" class="dd${off ? " off" : ""}" data-dd="${id}" aria-haspopup="listbox" aria-label="${esc(label)}" title="${esc(label)}">${svg(icon)}
      <span class="c"><span class="l">${esc(label)}</span><span class="v">${esc(off ? "—" : s.state)}</span></span>${svg(ICON.menuDown)}</button>`;
  }

  _wire() {
    const root = this.shadowRoot;
    // No redraw between a finger going down and its tap
    root.addEventListener("pointerdown", () => { this._busy = true; });
    for (const type of ["pointerup", "pointercancel"]) root.addEventListener(type, () => setTimeout(() => this._done(), 0));
    root.querySelectorAll("[data-sel]").forEach((b) => b.addEventListener("click", () => {
      for (const other of b.parentNode.querySelectorAll("[data-sel]")) other.setAttribute("aria-checked", String(other === b));
      this._call("select", "select_option", { entity_id: b.dataset.sel, option: b.dataset.v });
    }));
    root.querySelectorAll("[data-dd]").forEach((b) => b.addEventListener("click", () => {
      const s = this._hass.states[b.dataset.dd];
      showMenu(b, s?.attributes?.options ?? [], s?.state, (option) => this._call("select", "select_option", { entity_id: b.dataset.dd, option }));
    }));
    root.querySelectorAll(".nb[data-num] button").forEach((b) => b.addEventListener("click", () => {
      const id = b.parentNode.dataset.num;
      const s = this._hass.states[id];
      const a = s?.attributes ?? {};
      const step = Number(a.step ?? 1);
      const value = Number(s?.state);
      if (!Number.isFinite(value)) return;
      let next = Math.round((value + step * Number(b.dataset.d)) / step) * step;
      next = Math.min(Number(a.max ?? next), Math.max(Number(a.min ?? next), Number(next.toFixed(decimals(step)))));
      if (next !== value) this._call("number", "set_value", { entity_id: id, value: next });
    }));
    root.querySelectorAll(".sl[data-num]").forEach((slider) => this._wireSlider(slider));
  }

  _wireSlider(slider) {
    const id = slider.dataset.num;
    const attrs = () => this._hass.states[id]?.attributes ?? {};
    let tip;
    let value;
    const place = (x) => {
      const a = attrs();
      const min = Number(a.min ?? 0);
      const max = Number(a.max ?? 100);
      const step = Number(a.step ?? 1);
      const r = slider.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (x - r.left - 7) / (r.width - 14)));
      value = Number((Math.round((min + p * (max - min)) / step) * step).toFixed(decimals(step)));
      value = Math.min(max, Math.max(min, value));
      const q = max > min ? (value - min) / (max - min) : 0;
      slider.querySelector(".bar").style.width = `calc(14px + ${q} * (100% - 14px))`;
      if (tip) {
        tip.textContent = `${slider.dataset.cap ? `${slider.dataset.cap}: ` : ""}${value}${a.unit_of_measurement ? ` ${a.unit_of_measurement}` : ""}`;
        tip.style.left = `${r.left + 7 + q * (r.width - 14)}px`;
        tip.style.top = `${r.top - 4}px`;
      }
    };
    slider.addEventListener("pointerdown", (ev) => {
      this._busy = true;
      slider.classList.add("drag");
      capture(slider, ev);
      tip = document.createElement("div");
      tip.className = "tip";
      this.shadowRoot.append(tip);
      place(ev.clientX);
      const move = (e) => place(e.clientX);
      const end = () => {
        slider.removeEventListener("pointermove", move);
        slider.removeEventListener("pointerup", end);
        slider.removeEventListener("pointercancel", end);
        slider.classList.remove("drag");
        tip?.remove();
        tip = undefined;
        if (value !== undefined && value !== Number(this._hass.states[id]?.state)) this._call("number", "set_value", { entity_id: id, value });
        this._done();
      };
      slider.addEventListener("pointermove", move);
      slider.addEventListener("pointerup", end);
      slider.addEventListener("pointercancel", end);
    });
    slider.addEventListener("keydown", (ev) => {
      const delta = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key];
      if (!delta) return;
      ev.preventDefault();
      const a = attrs();
      const step = Number(a.step ?? 1);
      const current = Number(this._hass.states[id]?.state);
      if (!Number.isFinite(current)) return;
      const next = Math.min(Number(a.max ?? current), Math.max(Number(a.min ?? current), Number((current + delta * step).toFixed(decimals(step)))));
      this._call("number", "set_value", { entity_id: id, value: next });
    });
  }
}

class FogMachineLeds extends FogMachineFeature {
  static getStubConfig() {
    return { type: `custom:${featureTag("leds")}` };
  }

  _roles() {
    return ["status", "powered", "ready", "heater"];
  }

  _stateKey(view) {
    const c = view.controller;
    const extra = Object.values(c).map((id) => this._hass.states[id]?.state + (this._hass.states[id]?.last_changed ?? ""));
    return [super._stateKey(view), extra];
  }

  _html(view) {
    const { level, unknown } = ledLevels(view);
    return `<div class="row"><div class="leds">${ledsOf(this._config).map((id) =>
      `<span class="led${unknown[id] ? " unk" : ""}" data-led="${id}" style="--c:${LED_COLORS[id]};--b:${level[id]}" title="${LED_NAMES[id]}"><i></i></span>`).join("")}</div></div>`;
  }

  _wire(view) {
    // Blinks and LED Test run on the browser's clock between state changes
    this._view = view;
    const { animated } = ledLevels(view);
    if (animated && !this._ticker) {
      this._ticker = setInterval(() => {
        if (!this.isConnected) return;
        const { level, unknown } = ledLevels(this._view);
        this.shadowRoot.querySelectorAll("[data-led]").forEach((el) => {
          el.style.setProperty("--b", level[el.dataset.led]);
          el.classList.toggle("unk", Boolean(unknown[el.dataset.led]));
        });
      }, 125);
    } else if (!animated && this._ticker) {
      clearInterval(this._ticker);
      this._ticker = undefined;
    }
  }
}

class FogMachineMode extends FogMachineFeature {
  static getStubConfig() {
    return { type: `custom:${featureTag("mode")}` };
  }

  _roles() {
    return ["mode", "powered"];
  }

  _html(view) {
    return `<div class="row">${this._select("mode", selectStyle(this._config), selectorShow(this._config), "Mode", ICON.tune, view)}</div>`;
  }
}

class FogMachineOutputMethod extends FogMachineFeature {
  static getStubConfig() {
    return { type: `custom:${featureTag("output-method")}` };
  }

  _roles() {
    return ["method", "zero"];
  }

  _html(view) {
    if (!view.zero) return "";
    return `<div class="row">${this._select("method", selectStyle(this._config), selectorShow(this._config), "Output Method", ICON.waveform, view)}</div>`;
  }
}

class FogMachineOutput extends FogMachineFeature {
  static getStubConfig() {
    return { type: `custom:${featureTag("output")}` };
  }

  _roles() {
    return ["output", "zero"];
  }

  _html(view) {
    if (!view.zero) return "";
    return `<div class="row">${this._number("output", "output", numberStyle(this._config, "output"), view)}</div>`;
  }
}

// Home Assistant's Toggle feature, for a switch the card names
class FogMachinePower extends FogMachineFeature {
  static getStubConfig() {
    return { type: `custom:${featureTag("power")}` };
  }

  _stateKey(view) {
    const id = powerOf(this._config, view);
    return [id, id ? this._hass.states[id]?.state : null];
  }

  _html(view) {
    const id = powerOf(this._config, view);
    const s = id ? this._hass.states[id] : undefined;
    const off = !s || s.state === UNAVAILABLE;
    const on = s?.state === "on";
    return `<div class="row"><div class="sw${off ? " off" : ""}" role="switch" tabindex="0" aria-checked="${on}" data-pw="${esc(id ?? "")}"
      aria-label="Toggle" title="${esc(s?.attributes?.friendly_name ?? "Power")}"><div class="bg"></div><div class="knob">${svg(on ? ICON.power : ICON.powerOff, "oi")}</div></div></div>`;
  }

  _wire(view) {
    super._wire(view);
    const sw = this.shadowRoot.querySelector(".sw");
    if (!sw?.dataset.pw) return;
    const toggle = () => {
      const on = sw.getAttribute("aria-checked") !== "true";
      sw.setAttribute("aria-checked", String(on));
      sw.querySelector(".knob").innerHTML = svg(on ? ICON.power : ICON.powerOff, "oi");
      this._call(sw.dataset.pw.split(".")[0], on ? "turn_on" : "turn_off", { entity_id: sw.dataset.pw });
    };
    sw.addEventListener("click", toggle);
    sw.addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault();
      toggle();
    });
  }
}

class FogMachineTimer extends FogMachineFeature {
  static getStubConfig() {
    return { type: `custom:${featureTag("timer")}` };
  }

  _roles() {
    return ["duration", "interval"];
  }

  _html(view) {
    const parts = controlsOf(this._config).map((c) => this._number(c, c, numberStyle(this._config, c), view));
    return parts.length ? `<div class="row">${parts.join("")}</div>` : "";
  }
}

class FogMachineManual extends FogMachineFeature {
  static getStubConfig() {
    return { type: `custom:${featureTag("manual")}` };
  }

  _roles() {
    return ["burst", "deadman", "burst_duration"];
  }

  _html(view) {
    const show = buttonShow(this._config);
    const parts = controlsOf(this._config).map((c) => {
      if (c === "burst_duration") return this._number(c, c, numberStyle(this._config, c), view);
      const buttons = buttonsOf(this._config);
      if (!buttons.length) return "";
      return `<div class="grp">${buttons.map((b) => {
        const id = view.roles[b];
        const off = !id || this._hass.states[id]?.state === UNAVAILABLE;
        return `<button type="button" class="btn${off ? " off" : ""}" data-${b}="${id ?? ""}" title="${CONTROL_TITLES[b]}" aria-label="${CONTROL_TITLES[b]}">${
          show.icons ? svg(BUTTON_ICONS[b], "oi") : ""}${show.labels ? `<span>${CONTROL_NAMES[b]}</span>` : ""}</button>`;
      }).join("")}</div>`;
    }).filter(Boolean);
    return parts.length ? `<div class="row">${parts.join("")}</div>` : "";
  }

  _wire(view) {
    super._wire(view);
    const root = this.shadowRoot;
    const press = (id) => this._call("button", "press", { entity_id: id });

    // Burst: fires as the key goes down; the key pops back up when let go
    const burst = root.querySelector("[data-burst]");
    if (burst) {
      burst.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        capture(burst, ev);
        burst.classList.add("down");
        this._busy = true;
        press(burst.dataset.burst);
        const up = () => {
          burst.classList.remove("down");
          burst.removeEventListener("pointerup", up);
          burst.removeEventListener("pointercancel", up);
          this._done();
        };
        burst.addEventListener("pointerup", up);
        burst.addEventListener("pointercancel", up);
      });
      burst.addEventListener("keydown", (ev) => {
        if (ev.key !== "Enter" && ev.key !== " ") return;
        ev.preventDefault();
        if (!ev.repeat) press(burst.dataset.burst);
      });
    }

    // Deadman: fogs only while held. Each press is a heartbeat that the
    // controller turns into 750 ms of fog, so letting go (or losing the
    // connection) stops the fog
    const dead = root.querySelector("[data-deadman]");
    if (dead) {
      const start = () => {
        if (this._beat) return;
        this._busy = true;
        dead.classList.add("down");
        press(dead.dataset.deadman);
        this._beat = setInterval(() => press(dead.dataset.deadman), 250);
      };
      this._release = () => {
        clearInterval(this._beat);
        this._beat = undefined;
        dead.classList.remove("down");
        if (this._busy) this._done();
      };
      dead.addEventListener("pointerdown", (ev) => {
        ev.preventDefault();
        capture(dead, ev);
        start();
      });
      for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) dead.addEventListener(type, () => this._release?.());
      dead.addEventListener("keydown", (ev) => {
        if (ev.key !== "Enter" && ev.key !== " ") return;
        ev.preventDefault();
        start();
      });
      dead.addEventListener("keyup", () => this._release?.());
      dead.addEventListener("blur", () => this._release?.());
      dead.addEventListener("contextmenu", (ev) => ev.preventDefault());
    }
  }
}

// ---------------------------------------------------------------------------
// Feature editors (shown on Home Assistant's Feature editor page)
// ---------------------------------------------------------------------------

const listSelect = (options) => ({ select: { mode: "list", options: options.map(([value, label]) => ({ value, label })) } });
const chips = (options) => ({ select: { multiple: true, reorder: true, mode: "dropdown", options: options.map(([value, label]) => ({ value, label })) } });
// Home Assistant's own Numeric input style choice
const NUMBER_STYLE = {
  select: {
    mode: "box",
    options: [
      ["slider", "Slider", "Drag to set the value"],
      ["buttons", "Buttons", "Change the value step by step with minus and plus"],
    ].map(([value, label, description]) => ({
      value, label, description,
      image: { src: `/static/images/form/feature_style_${value}.svg`, src_dark: `/static/images/form/feature_style_${value}_dark.svg`, flip_rtl: true },
    })),
  },
};
const SELECT_STYLE = listSelect([["dropdown", "Dropdown"], ["buttons", "Buttons"]]);

class FogMachineFeatureEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        ha-form { display: block; }
        .label { margin: 24px 0 8px; color: var(--primary-text-color); }
        ha-alert { display: block; margin-bottom: 16px; }
        [hidden] { display: none !important; }
      </style>
      <ha-alert alert-type="info" id="zero" hidden></ha-alert>
      <ha-form id="a"></ha-form>
      <div class="label" id="showLabel" hidden>Show</div>
      <ha-form id="show" hidden></ha-form>
      <ha-form id="b"></ha-form>`;
    this._forms = ["a", "show", "b"].map((id) => this.shadowRoot.getElementById(id));
    for (const form of this._forms) {
      form.computeLabel = (s) => s.label ?? s.name;
      form.computeHelper = (s) => s.helper;
      form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        this._changed(form.id, ev.detail.value);
      });
    }
  }

  set hass(hass) {
    this._hass = hass;
    for (const form of this._forms) form.hass = hass;
    this._zeroAlert();
  }

  set context(context) {
    this._context = context;
    if (this._config) this._render();
    this._zeroAlert();
  }

  // Why Output Method and Output aren't on the card
  _zeroAlert() {
    const kind = kindOf(this._config);
    const device = deviceOf(this._hass, this._context?.entity_id);
    const view = device ? machineView(this._hass, device) : null;
    const alert = this.shadowRoot.getElementById("zero");
    alert.hidden = !((kind === "output" || kind === "output-method") && view?.available && !view.zero);
    if (alert.hidden) return;
    const z = view.zeroReading;
    alert.textContent = `Output Method and Output need the Zero lead. They show while Zero-Cross Signal is Connected; ${
      z.now === "off" ? "it reads Disconnected now." : z.last === "off" ? "it read Disconnected when the machine was last on." : "it hasn't read Connected yet."}`;
  }

  setConfig(config) {
    this._config = config;
    this._render();
    this._zeroAlert();
  }

  _render() {
    const f = this._config ?? {};
    const kind = kindOf(f);
    const [a, show, b] = this._forms;
    let aSchema = [];
    let bSchema = [];
    let showSchema = null;
    const data = { ...f };
    if (kind === "leds") {
      aSchema = [{ name: "leds", label: "LEDs", selector: chips(LED_IDS.map((id) => [id, LED_NAMES[id]])) }];
      data.leds = ledsOf(f);
    } else if (kind === "power") {
      aSchema = [{ name: "entity", label: "Entity", selector: { entity: { filter: { domain: "switch" } } } }];
      const device = deviceOf(this._hass, this._context?.entity_id);
      data.entity = f.entity ?? (device ? machineRoles(this._hass, device).power : undefined) ?? "";
    } else if (kind === "mode" || kind === "output-method") {
      aSchema = [{ name: "style", label: "Style", selector: SELECT_STYLE }];
      data.style = selectStyle(f);
      if (data.style === "buttons") {
        const s = selectorShow(f);
        showSchema = [{ name: "icons", label: "Icons", type: "boolean" }, { name: "labels", label: "Labels", type: "boolean" }];
        Object.assign(data, s);
      }
    } else if (kind === "output") {
      aSchema = [{ name: "style", label: "Style", selector: NUMBER_STYLE }];
      data.style = numberStyle(f, "output");
    } else if (kind === "manual" || kind === "timer") {
      const controls = controlsOf(f);
      aSchema = [{ name: "controls", label: "Controls", selector: chips(CONTROLS[kind].map((c) => [c, CONTROL_NAMES[c]])) }];
      data.controls = controls;
      if (kind === "manual" && controls.includes("buttons")) {
        aSchema.push({ name: "buttons", label: "Buttons", selector: chips([["burst", "Burst"], ["deadman", "Deadman"]]) });
        data.buttons = buttonsOf(f);
        const s = buttonShow(f);
        showSchema = [{ name: "icons", label: "Icons", type: "boolean" }, { name: "labels", label: "Labels", type: "boolean" }];
        Object.assign(data, s);
      }
      for (const c of controls) {
        if (c === "buttons") continue;
        bSchema.push({ name: `${c}_style`, label: `${CONTROL_NAMES[c]} style`, selector: NUMBER_STYLE });
        data[`${c}_style`] = numberStyle(f, c);
      }
    }
    this._data = data;
    a.schema = aSchema;
    a.data = data;
    this.shadowRoot.getElementById("showLabel").hidden = !showSchema;
    show.hidden = !showSchema;
    show.schema = showSchema ?? [];
    show.data = data;
    b.hidden = !bSchema.length;
    b.schema = bSchema;
    b.data = data;
  }

  _changed(form, value) {
    const f = { ...this._config };
    const kind = kindOf(f);
    if (form === "show") {
      // Icons, Labels, or both: never neither
      if (!value.icons && !value.labels) {
        this._render();
        return;
      }
      if (kind === "manual") {
        f.button_icons = value.icons;
        f.button_labels = value.labels;
      } else {
        f.icons = value.icons;
        f.labels = value.labels;
      }
    } else if (kind === "leds") {
      f.leds = value.leds ?? [];
    } else if (kind === "power") {
      if (value.entity) f.entity = value.entity;
      else delete f.entity;
    } else if (kind === "mode" || kind === "output-method" || kind === "output") {
      f.style = value.style;
    } else {
      if (form === "a") {
        f.controls = value.controls ?? [];
        if (kind === "manual" && "buttons" in value) f.buttons = value.buttons ?? [];
      } else {
        const styles = { ...(f.styles ?? {}) };
        for (const c of CONTROLS[kind]) if (`${c}_style` in value && c !== "buttons") styles[c] = value[`${c}_style`];
        f.styles = styles;
      }
    }
    this._config = f;
    this._render();
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: f }, bubbles: true, composed: true }));
  }
}

// ---------------------------------------------------------------------------
// Wind: a caret on the icon's edge where the wind comes from, rings for
// direction ranges, and fog that drifts with the wind. Drawn relative to the
// machine: the fog leaves the icon to the right.
// ---------------------------------------------------------------------------

// Home Assistant's named colors (its color picker)
const HA_COLORS = [
  "primary", "accent", "red", "pink", "purple", "deep-purple", "indigo", "blue", "light-blue", "cyan",
  "teal", "green", "light-green", "lime", "yellow", "amber", "orange", "deep-orange", "brown",
  "light-grey", "grey", "dark-grey", "blue-grey", "black", "white", "disabled",
];
const cssColor = (color) => (!color ? undefined : HA_COLORS.includes(color) ? `var(--${color}-color)` : color);
const DEFAULT_RING_OPACITY = 0.5;
// Speed units to mph (for the fog's drift)
const TO_MPH = { mph: 1, "km/h": 0.621371, "m/s": 2.23694, kn: 1.15078, "ft/s": 0.681818 };

// A number, or a number from an entity (input_number, number, sensor)
function readNumber(hass, value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value !== "string" || value === "") return undefined;
  const stateObj = hass?.states?.[value];
  const n = Number(stateObj ? stateObj.state : value);
  return Number.isFinite(n) ? n : undefined;
}
const isEntityId = (value) => typeof value === "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(value);

// A wind direction or speed: from a weather entity's attributes, or a sensor's state
function windReading(hass, entity, kind) {
  const stateObj = entity ? hass?.states?.[entity] : undefined;
  if (!stateObj) return {};
  if (entity.startsWith("weather.")) {
    return kind === "direction"
      ? { value: Number(stateObj.attributes.wind_bearing) }
      : { value: Number(stateObj.attributes.wind_speed), unit: stateObj.attributes.wind_speed_unit };
  }
  return { value: Number(stateObj.state), unit: stateObj.attributes.unit_of_measurement };
}

// caret: { default, ranges }. The last range the speed falls in gives the
// color (a later range overrides an earlier one), otherwise default; neither: no caret
function caretOf(caret) {
  const c = caret && typeof caret === "object" && !Array.isArray(caret) ? caret : {};
  return { ranges: Array.isArray(c.ranges) ? c.ranges : [], default: c.default || undefined };
}

// rings: { opacity, ranges }
function ringsOf(rings) {
  const c = rings && typeof rings === "object" && !Array.isArray(rings) ? rings : {};
  return { ranges: Array.isArray(c.ranges) ? c.ranges : [], opacity: c.opacity };
}

// align: card (the fog's direction to the right) or north (true north up)
const alignOf = (wind) => (wind?.align === "north" ? "north" : "card");

function windView(hass, wind) {
  if (!wind || typeof wind !== "object") return null;
  const machine = readNumber(hass, wind.machine);
  const north = alignOf(wind) === "north";
  // Screen angle (0 = right, clockwise) for a compass bearing
  const screen = north ? (bearing) => bearing - 90 : machine === undefined ? null : (bearing) => bearing - machine;
  const direction = windReading(hass, wind.direction, "direction").value;
  const speedReading = windReading(hass, wind.speed, "speed");
  const speed = speedReading.value;
  const known = Number.isFinite(direction) && Number.isFinite(speed);
  let caret = null;
  const c = caretOf(wind.caret);
  if (screen && known && speed > 0 && (c.ranges.length || c.default)) {
    let color = c.default;
    for (const range of c.ranges) {
      const from = readNumber(hass, range?.from);
      const to = readNumber(hass, range?.to);
      if ((from === undefined || speed >= from) && (to === undefined || speed <= to)) color = range.color;
    }
    const css = cssColor(color);
    if (css) caret = { angle: screen(direction), color: css };
  }
  const ringConfig = ringsOf(wind.rings);
  const rings = !screen ? [] : ringConfig.ranges
    .map((ring) => ({ from: readNumber(hass, ring?.from), to: readNumber(hass, ring?.to), color: cssColor(ring?.color) }))
    .filter((ring) => ring.from !== undefined && ring.to !== undefined && ring.color)
    .map((ring) => ({ a0: screen(ring.from), a1: screen(ring.to), color: ring.color }));
  const opacity = ringConfig.opacity !== undefined && Number.isFinite(Number(ringConfig.opacity)) ? Math.min(1, Math.max(0, Number(ringConfig.opacity))) : DEFAULT_RING_OPACITY;
  return {
    caret, rings, opacity, direction, speed, unit: speedReading.unit,
    // Which way it blows across the card (always relative to the machine), and how hard, for the fog
    blow: known && machine !== undefined ? direction - machine + 180 : null,
    mph: known ? speed * (TO_MPH[speedReading.unit] ?? 1) : 0,
  };
}

let maskCount = 0;
// The caret and rings, drawn on an 80 x 80 box centred on the icon (radius r)
function windSvg(view, r) {
  const rad = (deg) => (deg * Math.PI) / 180;
  const at = (deg, radius) => [40 + Math.cos(rad(deg)) * radius, 40 + Math.sin(rad(deg)) * radius];
  let out = "";
  // Rings: the stroke's inside edge on the icon's edge
  const R = r + 1.5;
  const outline = (d, ends) => {
    // Transparent: only a thin white outline of the shape
    const id = `fmc${maskCount++}`;
    return `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="80" height="80">
        <path d="${d}" fill="none" stroke="#fff" stroke-width="3" ${ends}/><path d="${d}" fill="none" stroke="#000" stroke-width="2" ${ends}/></mask>
      <path d="${d}" fill="none" stroke="#fff" stroke-width="3" ${ends} mask="url(#${id})"/>`;
  };
  for (const ring of view.rings) {
    let a0 = ring.a0;
    let a1 = ring.a1;
    while (a1 <= a0) a1 += 360;
    const full = a1 - a0 >= 359.9;
    const arc = (radius, b0, b1) => {
      if (full) return `M${40 + radius},40 A${radius},${radius} 0 1 1 ${40 - radius},40 A${radius},${radius} 0 1 1 ${40 + radius},40`;
      const [x0, y0] = at(b0, radius);
      const [x1, y1] = at(b1, radius);
      return `M${x0.toFixed(2)},${y0.toFixed(2)} A${radius},${radius} 0 ${b1 - b0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
    };
    if (ring.color === "transparent") {
      // The outline closes the arc's ends: a 3 px band, less a 2 px band 0.5 px shorter at each end
      const id = `fmc${maskCount++}`;
      const inset = full ? 0 : (0.5 / R) * (180 / Math.PI);
      out += `<g opacity="${view.opacity}"><mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="80" height="80">
          <path d="${arc(R, a0, a1)}" fill="none" stroke="#fff" stroke-width="3"/><path d="${arc(R, a0 + inset, a1 - inset)}" fill="none" stroke="#000" stroke-width="2"/></mask>
        <path d="${arc(R, a0, a1)}" fill="none" stroke="#fff" stroke-width="3" mask="url(#${id})"/></g>`;
    } else {
      out += `<path d="${arc(R, a0, a1)}" fill="none" stroke="${ring.color}" stroke-opacity="${view.opacity}" stroke-width="3"/>`;
    }
  }
  if (view.caret) {
    // The caret's tip on the icon's edge where the wind comes from, pointing in
    const a = view.caret.angle;
    const [tx, ty] = at(a, r);
    const [bx, by] = at(a, r + 4);
    const px = -Math.sin(rad(a)) * 3.7;
    const py = Math.cos(rad(a)) * 3.7;
    const d = `M${(bx + px).toFixed(2)},${(by + py).toFixed(2)} L${tx.toFixed(2)},${ty.toFixed(2)} L${(bx - px).toFixed(2)},${(by - py).toFixed(2)}`;
    const line = `stroke-linecap="round" stroke-linejoin="round"`;
    out += view.caret.color === "transparent"
      ? outline(d, line)
      : `<path d="${d}" fill="none" ${line} stroke="${view.caret.color}" stroke-width="2.2"/>`;
  }
  return out;
}

// ---------------------------------------------------------------------------
// The card
// ---------------------------------------------------------------------------

// The card's own options. Everything else is the tile card's.
const OWN_KEYS = ["style", "features_style", "expanded", "show_chevron", "active_mode_only", "mode_badge", "fog", "wind"];
const DEFAULTS = {
  style: "none", features_style: "match", expanded: false, show_chevron: false,
  active_mode_only: true, mode_badge: true,
};
// fog: { effect, opacity, text, drift }
const FOG_DEFAULTS = { effect: true, opacity: 1, text: "halo", drift: true };
const fogOf = (config) => ({ ...FOG_DEFAULTS, ...(config?.fog && typeof config.fog === "object" ? config.fog : {}) });
const own = (config) => ({ ...DEFAULTS, ...Object.fromEntries(OWN_KEYS.filter((k) => config?.[k] !== undefined).map((k) => [k, config[k]])) });
const DEFAULT_ICON = "mdi:dots-circle";
// Shown or hidden features, kept while the page stays loaded (a reload starts from Expanded on load)
const OPEN_STATE = new Map();
const TOGGLE_ACTION = { action: "fire-dom-event", fog_machine_card: "toggle" };
const TAP_NOTE = "A tap on the card shows or hides the features, in place of a Tap behavior. The other behaviors work as on a tile card.";
const INLINE_BLOCKED = "Always displayed at the bottom if the first feature shows button labels";

// The Hurricane 1600's output port, head on: a matte black boss with a ring of holes
const PORT_PICTURE = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" width="72" height="72">
  <defs><radialGradient id="p" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="#2b2b2b"/><stop offset="1" stop-color="#0b0b0b"/></radialGradient></defs>
  <circle cx="18" cy="18" r="17.5" fill="#050505"/><circle cx="18" cy="18" r="16" fill="url(#p)" stroke="#333" stroke-width=".6"/>
  ${Array.from({ length: 10 }, (_, i) => {
    const a = (i / 10) * Math.PI * 2;
    return `<circle cx="${(18 + Math.cos(a) * 10.3).toFixed(2)}" cy="${(18 + Math.sin(a) * 10.3).toFixed(2)}" r="2" fill="#000" stroke="#4a4a4a" stroke-width=".5"/>`;
  }).join("")}
  <circle cx="18" cy="18" r="2.1" fill="#000" stroke="#444" stroke-width=".4"/></svg>`);

// The Status entity as the tile card (and its editor) sees it: with the
// controller's WiFi Signal as an attribute, so State content can show it, and
// with Brand, the machine's output port as its picture. Reused until something
// it is made from changes, so the tile card doesn't redraw for nothing.
const EXTRA_NAMES = { wifi_signal: "WiFi Signal", wind_direction: "Wind Direction", wind_speed: "Wind Speed" };
function withExtras(hass, status, port, memo, wind) {
  const stateObj = hass?.states?.[status];
  if (!stateObj) return hass;
  const wifiId = controllerRoles(hass, deviceOf(hass, status)).wifi;
  const wifi = wifiId ? hass.states[wifiId] : undefined;
  const windDir = wind?.direction ? hass.states[wind.direction] : undefined;
  const windSpeed = wind?.speed ? hass.states[wind.speed] : undefined;
  const parts = [stateObj, wifi, windDir, windSpeed, wind?.direction, wind?.speed, port, hass.formatEntityState, hass.formatEntityAttributeName];
  if (!(memo.parts && parts.every((part, i) => part === memo.parts[i]))) {
    memo.parts = parts;
    const attributes = { ...stateObj.attributes };
    if (wifi) attributes.wifi_signal = hass.formatEntityState ? hass.formatEntityState(wifi) : `${wifi.state} ${wifi.attributes.unit_of_measurement ?? ""}`.trim();
    // Wind: always offered; empty until the card's wind has its entities
    const direction = windReading(hass, wind?.direction, "direction").value;
    const speed = windReading(hass, wind?.speed, "speed");
    attributes.wind_direction = Number.isFinite(direction) ? `${Math.round(direction)}°` : "";
    attributes.wind_speed = Number.isFinite(speed.value) ? `${speed.value}${speed.unit ? ` ${speed.unit}` : ""}` : "";
    if (port) attributes.entity_picture = PORT_PICTURE;
    // Last changed and Last updated stay put while only a countdown ticks ("Timer Fogging (3s)")
    const base = stateObj.state.replace(/ \(\d+s\)$/, "");
    if (base !== memo.base) {
      memo.base = base;
      memo.since = stateObj.last_changed;
    }
    memo.state = { ...stateObj, attributes, last_changed: memo.since, last_updated: memo.since };
    const original = hass.formatEntityAttributeName;
    memo.formatName = (s, attribute) =>
      s?.entity_id === status && attribute in EXTRA_NAMES ? EXTRA_NAMES[attribute] : original ? original(s, attribute) : attribute;
  }
  return { ...hass, formatEntityAttributeName: memo.formatName, states: { ...hass.states, [status]: memo.state } };
}

// The features the tile card gets: one per control, in order, with Manual and
// Timer shown only in their own mode, and Output Method and Output only with
// the Zero lead. Each knows its place: a full row, or the left or right half.
function layoutFeatures(config, view) {
  const c = own(config);
  const cells = [];
  for (const f of config.features ?? []) {
    if (!isOurs(f)) {
      cells.push({ config: f, half: true });
      continue;
    }
    const kind = kindOf(f);
    if (c.active_mode_only && ((kind === "manual" && view.mode !== "Manual") || (kind === "timer" && view.mode !== "Timer"))) continue;
    if ((kind === "output-method" || kind === "output") && !view.zero) continue;
    if (CONTROLS[kind]) {
      for (const control of controlsOf(f)) {
        if (control === "buttons" && !buttonsOf(f).length) continue;
        cells.push({ config: { ...f, controls: [control] }, half: true, ours: true });
      }
      continue;
    }
    if (kind === "leds" && !ledsOf(f).length) continue;
    cells.push({ config: { ...f }, half: isHalf(f), ours: true });
  }
  const inline = config.features_position === "inline" && !config.vertical && cells.length > 0 && cells[0].half;
  const below = inline ? cells.slice(1) : cells;
  const columns = inline ? Math.min(below.length, 2) : 1;
  // Two columns: a half pairs with the next half; one left alone takes the row
  const rows = [];
  for (const cell of below) {
    const last = rows[rows.length - 1];
    if (columns === 2 && cell.half && last?.length === 1 && last[0].half) last.push(cell);
    else rows.push([cell]);
  }
  for (const row of rows) {
    row.forEach((cell, i) => {
      if (!cell.ours) return;
      cell.config._fm_cell = columns === 1 ? "stack" : row.length === 1 ? "wide" : i === 0 ? "left" : "right";
    });
  }
  if (inline && cells[0].ours) cells[0].config._fm_cell = "stack";
  return {
    position: inline ? "inline" : "bottom",
    inline: inline ? cells[0].config : null,
    below: rows.flat().map((cell) => cell.config),
  };
}

// The nearest element above that scrolls (through shadow roots), or null for the page
function scrollParent(el) {
  let node = el;
  while (node) {
    node = node.parentElement || node.getRootNode?.()?.host || null;
    if (!node || node === document.documentElement) return null;
    const overflow = getComputedStyle(node).overflowY;
    if ((overflow === "auto" || overflow === "scroll") && node.scrollHeight > node.clientHeight) return node;
  }
  return null;
}

class FogMachineCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; height: 100%; }
        .frame { position: relative; height: 100%; box-sizing: border-box; isolation: isolate; border-radius: var(--ha-card-border-radius, var(--ha-border-radius-lg, 12px)); }
        /* The card's own surface: the theme's card, or the Brand style */
        .bg {
          position: absolute; inset: 0; border-radius: inherit; box-sizing: border-box; pointer-events: none;
          background: var(--ha-card-background, var(--card-background-color, #fff));
          border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
          box-shadow: var(--ha-card-box-shadow, none);
          backdrop-filter: var(--ha-card-backdrop-filter, none); -webkit-backdrop-filter: var(--ha-card-backdrop-filter, none);
        }
        .frame.brand {
          --primary-text-color: #ececec; --secondary-text-color: #9a9a9a; --disabled-color: #5e5e5e; --fm-backing: #121212;
        }
        .frame.brand .bg {
          background-color: #121212; border-color: #262626;
        }
        .clip { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; pointer-events: none; }
        .clip canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
        #back { z-index: 0; }
        #over { z-index: 2; }
        .tilewrap { position: relative; z-index: 1; height: 100%; }
        hui-tile-card {
          display: block; height: 100%;
          --ha-card-background: transparent; --ha-card-border-color: transparent; --ha-card-box-shadow: none; --ha-card-backdrop-filter: none;
        }
        hui-tile-card.port { --ha-tile-icon-border-radius: 50%; }
        .notice { position: relative; z-index: 1; padding: 16px; color: var(--secondary-text-color); }
        .chevron {
          position: absolute; z-index: 3; right: 8px; top: 12px; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%;
          display: grid; place-items: center; background: none; color: var(--secondary-text-color); cursor: pointer;
        }
        .chevron:hover { background: var(--secondary-background-color); }
        .chevron svg { width: 24px; height: 24px; fill: currentColor; transition: transform 150ms ease-in-out; }
        .chevron[aria-expanded="true"] svg { transform: rotate(180deg); }
        @media (prefers-reduced-motion: reduce) { .chevron svg { transition: none; } .clip canvas { display: none; } }
        /* The mode's letter on the icon's lower right, like the SVS card's standby badge */
        .mode {
          position: absolute; z-index: 3; width: 14px; height: 14px; margin: -7px 0 0 -7px; display: grid; place-items: center;
          pointer-events: none; font: 700 11px/1 var(--ha-font-family-body, inherit);
          filter: drop-shadow(0 0 1px var(--fm-halo, rgba(0, 0, 0, .9))) drop-shadow(0 0 2px var(--fm-halo, rgba(0, 0, 0, .6)));
        }
        .wind { position: absolute; z-index: 3; width: 80px; height: 80px; margin: -40px 0 0 -40px; overflow: visible; pointer-events: none; }
        .frame:not(.brand) .mode { --fm-halo: var(--ha-card-background, var(--card-background-color, #fff)); }
        [hidden] { display: none !important; }
      </style>
      <div class="frame">
        <div class="bg"></div>
        <div class="clip" id="back"><canvas></canvas></div>
        <div class="tilewrap"></div>
        <div class="notice" hidden>Choose a Fog Machine device in this card's options.</div>
        <div class="clip" id="over"><canvas></canvas></div>
        <button class="chevron" type="button" aria-expanded="false" hidden>${svg(ICON.chevronDown)}</button>
        <svg class="wind" viewBox="0 0 80 80" aria-hidden="true" hidden></svg>
        <span class="mode" role="img" hidden></span>
      </div>`;
    this._frame = this.shadowRoot.querySelector(".frame");
    this._tileWrap = this.shadowRoot.querySelector(".tilewrap");
    this._notice = this.shadowRoot.querySelector(".notice");
    this._chevron = this.shadowRoot.querySelector(".chevron");
    this._badge = this.shadowRoot.querySelector(".mode");
    this._windSvg = this.shadowRoot.querySelector("svg.wind");
    this._back = this.shadowRoot.querySelector("#back canvas");
    this._over = this.shadowRoot.querySelector("#over canvas");
    this._open = false;
    this._particles = [];
    this._density = {};
    // A tap on the tile card, or on the chevron, shows or hides the features
    this._frame.addEventListener("ll-custom", (ev) => {
      if (ev.detail?.fog_machine_card !== "toggle") return;
      ev.stopPropagation();
      this._setOpen(!this._open);
    });
    this._chevron.addEventListener("click", () => this._setOpen(!this._open));
  }

  static getConfigElement() {
    return document.createElement(EDITOR_TYPE);
  }

  static getStubConfig(hass) {
    const device = fogMachines(hass)[0];
    const entity = device ? machineRoles(hass, device).status : undefined;
    return {
      type: `custom:${CARD_TYPE}`,
      ...(entity ? { entity } : {}),
      state_content: ["state", "last_changed"],
      features: [
        { type: `custom:${featureTag("leds")}` },
        ...(device && machineRoles(hass, device).power ? [{ type: `custom:${featureTag("power")}` }] : []),
        { type: `custom:${featureTag("mode")}`, style: "buttons", icons: true, labels: false },
        { type: `custom:${featureTag("manual")}`, button_icons: true, button_labels: false },
        { type: `custom:${featureTag("timer")}`, styles: { duration: "buttons", interval: "slider" } },
        { type: `custom:${featureTag("output-method")}`, style: "buttons", icons: true, labels: false },
        { type: `custom:${featureTag("output")}` },
      ],
      features_position: "inline",
      style: "brand",
      features_style: "console",
      fog: { text: "color" },
    };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    // Like the tile card
    if (!config.entity) throw new Error("Specify an entity");
    if (config.features !== undefined && !Array.isArray(config.features)) throw new Error("features must be a list");
    const expanded = own(config).expanded === true;
    // A changed Expanded on load (in the editor) shows at once
    if (this._config && own(this._config).expanded !== expanded) OPEN_STATE.delete(this._storageKey);
    this._config = config;
    this._open = OPEN_STATE.get(this._storageKey) ?? expanded;
    this._tileKey = undefined;
    this._apply();
  }

  set hass(hass) {
    this._hass = hass;
    this._apply();
  }

  get hass() {
    return this._hass;
  }

  // Dashboard properties the tile card uses
  set preview(value) {
    this._preview = value;
    if (this._tile) this._tile.preview = value;
  }

  set layout(value) {
    this._layoutValue = value;
    if (this._tile) this._tile.layout = value;
  }

  // What the features read: the card's Style and Features style
  get fmLook() {
    const c = own(this._config);
    return { style: c.style, features_style: c.features_style, active_mode_only: c.active_mode_only };
  }

  getCardSize() {
    return 1 + (this._open ? Math.ceil((this._layout?.below.length ?? 0) / (this._layout?.position === "inline" ? 2 : 1)) : 0);
  }

  // Full width by default; the dashboard's layout can narrow it
  getGridOptions() {
    return { columns: "full", rows: "auto", min_columns: 6 };
  }

  connectedCallback() {
    this._onZero ??= () => this._hass && this._apply();
    window.addEventListener(ZERO_EVENT, this._onZero);
    if (this._hass) this._apply();
  }

  disconnectedCallback() {
    window.removeEventListener(ZERO_EVENT, this._onZero);
    cancelAnimationFrame(this._raf);
    this._raf = undefined;
  }

  // The Fog Machine device the card's entity (its Status) belongs to
  get _deviceId() {
    return deviceOf(this._hass, this._config?.entity);
  }

  // Whether the card is open is kept per machine while the page stays loaded
  get _storageKey() {
    return `${CARD_TYPE}:${this._config?.entity || "card"}`;
  }

  _setOpen(open) {
    if (open === this._open) return;
    this._open = open;
    // Keep the card where it is on screen while its height changes
    this._anchor = { top: this.getBoundingClientRect().top, until: performance.now() + 1500 };
    this._watchSize();
    OPEN_STATE.set(this._storageKey, open);
    this._apply();
  }

  _watchSize() {
    if (this._sizeObserver) return;
    this._sizeObserver = new ResizeObserver(() => this._keepInPlace());
    this._sizeObserver.observe(this);
  }

  _keepInPlace() {
    const anchor = this._anchor;
    if (!anchor || performance.now() > anchor.until) return;
    const moved = this.getBoundingClientRect().top - anchor.top;
    if (Math.abs(moved) < 0.5) return;
    const scroller = scrollParent(this);
    if (scroller) scroller.scrollTop += moved;
    else window.scrollBy(0, moved);
  }

  // The tile card's own configuration
  _tileConfig(status, view) {
    const config = this._config;
    const c = own(config);
    const layout = layoutFeatures(config, view);
    this._layout = layout;
    const tile = { ...config, type: "tile", entity: status };
    for (const key of OWN_KEYS) delete tile[key];
    // The device's name unless the card says otherwise
    if (config.name === undefined) tile.name = deviceName(this._hass, this._deviceId);
    const port = c.style === "brand" && !config.icon;
    tile.icon = config.icon || DEFAULT_ICON;
    if (port) tile.show_entity_picture = true;
    if (config.color === undefined || config.color === "state") tile.color = machineColor(view);
    tile.tap_action = TOGGLE_ACTION;
    tile.icon_tap_action = config.icon_tap_action ?? { action: "more-info" };
    tile.features_position = layout.position;
    tile.features = layout.position === "inline"
      ? [layout.inline, ...(this._open ? layout.below : [])]
      : this._open ? layout.below : [];
    return { tile, port };
  }

  _apply() {
    const hass = this._hass;
    if (!this._config || !hass) return;
    const deviceId = this._deviceId;
    const fog = Boolean(deviceId) && isFogMachine(hass, deviceId);
    const status = this._config.entity || (fog ? machineRoles(hass, deviceId).status : undefined);
    this._notice.hidden = Boolean(status);
    if (!fog) this._badge.hidden = true;
    if (!status) {
      this._tileWrap.replaceChildren();
      this._tile = undefined;
      this._chevron.hidden = true;
      return;
    }
    if (!fog) {
      // Not a Fog Machine's Status (or not available): the tile card says so
      const tile = { type: "tile", entity: status };
      const tileKey = JSON.stringify(tile);
      if (!this._tile || tileKey !== this._tileKey) {
        this._featuresKey = undefined;
        this._tileKey = tileKey;
        this._createTile(tile);
      }
      if (this._tile) this._tile.hass = hass;
      this._chevron.hidden = true;
      this._fog(false);
      return;
    }
    const view = machineView(hass, deviceId);
    this._view = view;
    this._wind = windView(hass, this._config.wind);
    const c = own(this._config);
    const { tile, port } = this._tileConfig(status, view);
    this._port = port;
    this._frame.classList.toggle("brand", c.style === "brand");
    this._chevron.hidden = !c.show_chevron || this._layout.below.length === 0;
    this._chevron.setAttribute("aria-expanded", String(this._open));
    this._chevron.setAttribute("aria-label", this._open ? "Hide the features" : "Show the features");

    // A feature keeps the configuration it was made with, so a new set of
    // features gets a new tile card
    const featuresKey = JSON.stringify([tile.features, tile.features_position, c.style, c.features_style]);
    const tileKey = JSON.stringify(tile);
    if (!this._tile || featuresKey !== this._featuresKey) {
      this._featuresKey = featuresKey;
      this._tileKey = tileKey;
      this._createTile(tile);
    } else if (tileKey !== this._tileKey) {
      this._tileKey = tileKey;
      this._tile.setConfig(tile);
    }
    if (this._tile) {
      this._tile.classList.toggle("port", port);
      this._tile.hass = this._innerHass(hass, status, port);
      this._decorate();
    }
    this._fog(view.fogging && fogOf(this._config).effect !== false);
  }

  _createTile(tile) {
    if (customElements.get("hui-tile-card")) {
      const el = document.createElement("hui-tile-card");
      el.setConfig(tile);
      if (this._preview !== undefined) el.preview = this._preview;
      if (this._layoutValue !== undefined) el.layout = this._layoutValue;
      this._tile = el;
      this._tileWrap.replaceChildren(el);
      return;
    }
    if (this._loading || !window.loadCardHelpers) return;
    // The tile card is loaded on demand; the card helpers load it
    this._loading = true;
    window.loadCardHelpers().then(async (helpers) => {
      helpers.createCardElement({ type: "tile", entity: tile.entity });
      await customElements.whenDefined("hui-tile-card");
      this._loading = false;
      this._tile = undefined;
      this._featuresKey = undefined;
      this._apply();
    });
  }

  // The Home Assistant object the tile card sees
  _innerHass(hass, status, port) {
    return withExtras(hass, status, port, (this._memo ??= {}), this._config?.wind);
  }

  // The chevron sits at the right end of the header; the feature there makes room for it
  async _decorate() {
    const tile = this._tile;
    await tile?.updateComplete;
    await new Promise(requestAnimationFrame);
    if (tile !== this._tile) return;
    const root = tile.shadowRoot;
    if (!root) return;
    const chevron = !this._chevron.hidden;
    const inline = root.querySelector('hui-card-features[slot="features-inline"]');
    if (inline) {
      inline.style.width = chevron ? "calc(50% - var(--column-gap, 0px) / 2 - var(--ha-space-3) - 40px)" : "";
      inline.style.paddingInlineEnd = chevron ? "calc(var(--ha-space-3) + 40px)" : "";
    }
    const container = root.querySelector("ha-tile-container")?.shadowRoot;
    if (container) {
      let style = container.getElementById("fm-chevron");
      if (chevron && !inline) {
        if (!style) {
          style = document.createElement("style");
          style.id = "fm-chevron";
          style.textContent = ".content { padding-inline-end: 52px; }";
          container.append(style);
        }
      } else style?.remove();
    }
    if (!root.getElementById("fm-icon")) {
      const still = document.createElement("style");
      still.id = "fm-icon";
      still.textContent = "ha-tile-icon { transform: none !important; }";
      root.append(still);
    }
    const icon = root.querySelector("ha-tile-icon");
    const f = this._frame.getBoundingClientRect();
    const r = (icon?.shadowRoot?.querySelector(".container") ?? icon)?.getBoundingClientRect();
    if (r?.height && chevron) this._chevron.style.top = `${r.top - f.top + r.height / 2 - 16}px`;
    // The mode's letter: M (Manual) green, T (Timer) yellow, C (Continuous) red
    // Only while the machine is on
    const mark = this._view?.available && this._view.powered && own(this._config).mode_badge !== false ? MODE_MARKS[this._view.mode] : undefined;
    const wind = this._wind;
    const drawn = wind && r?.height ? windSvg(wind, Math.min(r.width, r.height) / 2) : "";
    this._windSvg.toggleAttribute("hidden", !drawn);   // an <svg> has no hidden property
    if (drawn) {
      if (this._windSvg.innerHTML !== drawn) this._windSvg.innerHTML = drawn;
      this._windSvg.style.left = `${r.left - f.left + r.width / 2}px`;
      this._windSvg.style.top = `${r.top - f.top + r.height / 2}px`;
    }
    this._badge.hidden = !mark || !r?.height;
    if (mark && r?.height) {
      const radius = Math.min(r.width, r.height) / 2;
      this._badge.textContent = mark[0];
      this._badge.style.color = mark[1];
      this._badge.title = `Mode: ${this._view.mode}`;
      this._badge.setAttribute("aria-label", `Mode: ${this._view.mode}`);
      this._badge.style.left = `${r.left - f.left + r.width / 2 + radius * 0.7071}px`;
      this._badge.style.top = `${r.top - f.top + r.height / 2 + radius * 0.7071}px`;
    }
  }

  // ---- fog ----

  _fog(emitting) {
    this._emitting = emitting;
    if ((emitting || this._particles.length) && !this._raf && this.isConnected) {
      this._last = performance.now();
      this._raf = requestAnimationFrame((t) => this._frameFog(t));
    }
  }

  _frameFog(t) {
    this._raf = undefined;
    const steps = Math.max(1, Math.min(4, Math.round((t - (this._last ?? t)) / 16.67)));
    this._last = t;
    const on = fogOf(this._config).effect !== false;
    for (let i = 0; i < steps; i++) this._stepFog(on && this._emitting);
    this._drawFog(on);
    this._textOverFog(on);
    if (on && (this._emitting || this._particles.length)) this._raf = requestAnimationFrame((n) => this._frameFog(n));
  }

  _geometry() {
    const root = this._tile?.shadowRoot;
    const icon = root?.querySelector("ha-tile-icon")?.shadowRoot?.querySelector(".container") ?? root?.querySelector("ha-tile-icon");
    const row = root?.querySelector("ha-tile-container")?.shadowRoot?.querySelector(".content");
    if (!icon || !row) return null;
    const f = this._frame.getBoundingClientRect();
    const i = icon.getBoundingClientRect();
    const r = row.getBoundingClientRect();
    return {
      w: f.width, h: f.height, top: r.top - f.top, rh: r.height,
      ox: i.left - f.left + i.width / 2, oy: i.top - f.top + i.height / 2, or: Math.min(i.width, i.height) / 2,
    };
  }

  // One cloud from the icon, across the header: quick to build, slow to clear
  _stepFog(emitting) {
    const g = this._geometry();
    if (!g) return;
    this._g = g;
    const view = this._view;
    // Output (with the Zero lead) sets how much fog; Opacity how thick it looks
    const k = (view?.zero ? view.output : 100) / 100;
    const opacity = Math.min(1, Math.max(0, Number(fogOf(this._config).opacity) || 0));
    const wind = this._wind;
    const strength = fogOf(this._config).drift !== false && wind?.blow != null ? Math.min(1, wind.mph / 15) * 0.02 : 0;
    const drift = strength ? { x: Math.cos((wind.blow * Math.PI) / 180) * strength, y: Math.sin((wind.blow * Math.PI) / 180) * strength } : null;
    if (emitting) {
      const n = 1 + Math.round(2 * k);
      for (let i = 0; i < n; i++) {
        const a = -0.45 + Math.random() * 0.9;
        const sp = (0.7 + Math.random() * 1.4) * 1.2 * (g.w / 380);
        this._particles.push({
          x: g.ox + (Math.random() - 0.5) * 3, y: g.oy + (Math.random() - 0.5) * 3,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.3, age: 0, life: 520 + Math.random() * 260,
          r0: 3 + Math.random() * 4, rmax: g.rh * (0.95 + Math.random() * 0.8), k,
        });
      }
    }
    const keep = [];
    for (const q of this._particles) {
      if (++q.age > q.life) continue;
      keep.push(q);
      const u = q.age / q.life;
      q.x += q.vx;
      q.y += q.vy;
      q.vx *= 0.995;
      q.vy *= 0.99;
      // A quarter of the way across the card, the fog starts to drift the way the wind blows
      if (drift && q.x > g.w * 0.25) {
        const ease = Math.min(1, (q.x - g.w * 0.25) / (g.w * 0.15));
        q.vx += drift.x * ease;
        q.vy += drift.y * ease;
      } else q.y += (g.top + g.rh / 2 - q.y) * 0.003;
      q.r = q.r0 + (q.rmax - q.r0) * Math.pow(u, 0.45);
      q.a = 0.04 * opacity * Math.min(1, u * 8) * Math.pow(1 - u, 1.6);
    }
    this._particles = keep.length > 900 ? keep.slice(-900) : keep;
  }

  _drawFog(on) {
    const g = this._g;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = this._frame.clientWidth;
    const h = this._frame.clientHeight;
    for (const cv of [this._back, this._over]) {
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
    }
    const b = this._back.getContext("2d");
    const f = this._over.getContext("2d");
    for (const x of [b, f]) {
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.globalCompositeOperation = "source-over";
      x.globalAlpha = 1;
      x.clearRect(0, 0, w, h);
    }
    if (!on || !g || !this._particles.length) return;
    const dark = own(this._config).style === "brand" || this._hass?.themes?.darkMode !== false;
    const rgb = dark ? "236,240,255" : "150,160,185";
    const puff = (x, q, a) => {
      const grad = x.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r);
      grad.addColorStop(0, `rgba(${rgb},${a})`);
      grad.addColorStop(0.6, `rgba(${rgb},${a * 0.5})`);
      grad.addColorStop(1, `rgba(${rgb},0)`);
      x.fillStyle = grad;
      x.beginPath();
      x.arc(q.x, q.y, q.r, 0, Math.PI * 2);
      x.fill();
    };
    for (const q of this._particles) {
      if (!(q.a > 0.0015)) continue;
      puff(b, q, q.a);
      // From the port, the young fog is in front of it
      const u = q.age / q.life;
      if (this._port && u < 0.12) puff(f, q, q.a * 1.6 * (1 - u / 0.12));
    }
    // The cloud fades out just below the header
    b.globalCompositeOperation = "destination-in";
    const fade = b.createLinearGradient(0, g.top + g.rh - 14, 0, g.top + g.rh + 10);
    fade.addColorStop(0, "rgba(0,0,0,1)");
    fade.addColorStop(1, "rgba(0,0,0,0)");
    b.fillStyle = fade;
    b.fillRect(0, 0, w, h);
    b.globalCompositeOperation = "source-over";
    // A thin veil over the controls: the LEDs shine through but look fogged
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.globalAlpha = 0.3;
    f.drawImage(this._back, 0, 0);
    f.globalAlpha = 1;
    f.setTransform(dpr, 0, 0, dpr, 0, 0);
    // With an icon, the fog comes from behind it and its circle
    if (!this._port) {
      for (const x of [b, f]) {
        x.globalCompositeOperation = "destination-out";
        x.beginPath();
        x.arc(g.ox, g.oy, g.or, 0, Math.PI * 2);
        x.fill();
        x.globalCompositeOperation = "source-over";
      }
    }
  }

  // Light text under the fog gets a halo, or turns dark, as thick as the fog there
  _textOverFog(on) {
    const root = this._tile?.shadowRoot;
    if (!root) return;
    const texts = [[".primary", "--primary-text-color"], ['[slot="secondary"]', "--secondary-text-color"]];
    const mode = fogOf(this._config).text;
    if (!on || !this._particles.length) {
      this._density = {};
      for (const [selector] of texts) {
        const el = root.querySelector(selector);
        if (el) {
          el.style.textShadow = "";
          el.style.color = "";
        }
      }
      return;
    }
    const lightText = textOn(this._frame, "--primary-text-color") === "#111";
    const f = this._frame.getBoundingClientRect();
    for (const [selector, variable] of texts) {
      const el = root.querySelector(selector);
      if (!el) continue;
      let d = 0;
      if (on && lightText && this._particles.length) {
        const r = el.getBoundingClientRect();
        const y = r.top - f.top + r.height / 2;
        const width = Math.min(r.width, el.scrollWidth);
        for (let s = 0; s < 5; s++) {
          const x = r.left - f.left + (width * (s + 0.5)) / 5;
          for (const q of this._particles) {
            if (!q.a || !q.r) continue;
            const dd = Math.hypot(q.x - x, q.y - y) / q.r;
            if (dd < 1) d += q.a * (1 - dd * dd);
          }
        }
        d /= 2.5;
      }
      const smooth = (this._density[selector] ?? 0) * 0.85 + d * 0.15;
      this._density[selector] = smooth;
      const amount = Math.min(1, smooth * 4.5);
      if (amount < 0.02) {
        el.style.textShadow = "";
        el.style.color = "";
      } else if (mode === "color") {
        el.style.textShadow = "";
        el.style.color = `color-mix(in srgb, #1d2130 ${Math.round(amount * 100)}%, var(${variable}))`;
      } else {
        el.style.color = "";
        el.style.textShadow = `0 0 3px rgba(0,0,0,${(0.9 * amount).toFixed(2)}), 0 0 9px rgba(0,0,0,${(0.7 * amount).toFixed(2)})`;
      }
    }
  }
}

// ---------------------------------------------------------------------------
// The editor: the tile card's own editor, with a Device picker in place of the
// entity and a panel for the card's own options
// ---------------------------------------------------------------------------

// Whether the first feature needs the full width (so it can't sit next to the name)
const inlineBlocked = (features) => Boolean(features?.length) && isOurs(features[0]) && !isHalf(features[0]);

function adjustSchema(schema) {
  const out = [];
  for (const item of schema) {
    if (item.name === "entity" || item.name === "tap_action") continue;
    if (item.type === "divider" && out.length === 0) continue;
    if (item.name === "icon_tap_action") {
      out.push({ ...item, selector: { ui_action: { ...(item.selector?.ui_action ?? {}), default_action: "more-info" } } });
      continue;
    }
    out.push(Array.isArray(item.schema) ? { ...item, schema: adjustSchema(item.schema) } : item);
  }
  return out;
}

function adjustFeaturesSchema(schema, blocked) {
  if (!blocked) return schema;
  return schema.map((item) => {
    if (Array.isArray(item.schema)) return { ...item, schema: adjustFeaturesSchema(item.schema, blocked) };
    if (item.name !== "features_position" || !item.selector?.select?.options) return item;
    return {
      ...item,
      selector: { select: { ...item.selector.select, options: item.selector.select.options.map((o) => (o.value === "inline" ? { ...o, disabled: true } : o)) } },
    };
  });
}

/**
 * The tile card's editor, adjusted: no Entity (the card's Device picker
 * replaces it), no Tap behavior (a tap shows or hides the features), and Icon
 * tap behavior defaulting to More info. It is the tile card's own editor
 * class, so it keeps every future change to it; if an update renames its
 * form layout, the editor still works and simply shows those options again.
 */
function tileEditorType() {
  if (customElements.get(TILE_EDITOR_TYPE)) return TILE_EDITOR_TYPE;
  const Base = customElements.get("hui-tile-card-editor");
  if (!Base) return null;
  customElements.define(TILE_EDITOR_TYPE, class extends Base {
    constructor() {
      super();
      const schemaFn = this._schema;
      if (typeof schemaFn === "function") {
        let lastIn;
        let lastOut;
        this._schema = (...args) => {
          const schema = schemaFn.apply(this, args);
          if (schema !== lastIn) {
            lastIn = schema;
            lastOut = Array.isArray(schema) ? adjustSchema(schema) : schema;
          }
          return lastOut;
        };
      }
      const featuresFn = this._featuresSchema;
      if (typeof featuresFn === "function") {
        let lastIn;
        let lastBlocked;
        let lastOut;
        this._featuresSchema = (...args) => {
          const schema = featuresFn.apply(this, args);
          const blocked = inlineBlocked(this._config?.features);
          if (schema !== lastIn || blocked !== lastBlocked) {
            lastIn = schema;
            lastBlocked = blocked;
            lastOut = Array.isArray(schema) ? adjustFeaturesSchema(schema, blocked) : schema;
          }
          return lastOut;
        };
      }
      const helper = this._computeHelperCallback;
      if (typeof helper === "function") {
        this._computeHelperCallback = (schema) =>
          schema?.name === "features_position" && inlineBlocked(this._config?.features) ? INLINE_BLOCKED
            : schema?.name === "interactions" ? TAP_NOTE : helper(schema);
      }
    }
  });
  return TILE_EDITOR_TYPE;
}

const TRANSPARENT_COLOR = { ui_color: { extra_options: [{ value: "transparent", label: "Transparent" }] } };
const toggle = (name, label, helper) => ({ name, label, ...(helper ? { helper } : {}), selector: { boolean: {} } });
const dropdown = (name, label, options) => ({ name, label, selector: { select: { mode: "dropdown", options: options.map(([value, text]) => ({ value, label: text })) } } });

class FogMachineCardEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    // The card's own sections follow Home Assistant's: ha-expansion-panel as
    // ha-form-expandable draws it, ha-form fields with their helpers, and the
    // features list's rows (drag handle, delete button, filled Add button).
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; }
        [hidden] { display: none !important; }
        .device { display: block; margin-bottom: 24px; }
        .device > * { display: block; }
        #tile { display: block; }
        ha-alert { display: block; margin-bottom: 24px; }
        ha-form { display: block; }
        ha-expansion-panel {
          display: block;
          --expansion-panel-content-padding: 0;
          border-radius: var(--ha-border-radius-md);
          --ha-card-border-radius: var(--ha-border-radius-md);
        }
        #machine { margin-top: 24px; }
        #wind-panel { margin-top: 24px; }
        ha-expansion-panel > ha-svg-icon { color: var(--secondary-text-color); }
        .content { padding: 12px; }
        .heading { margin: 24px 0 8px; }
        .info { color: var(--secondary-text-color); margin-top: 0; margin-bottom: 8px; }
        .range { display: flex; align-items: center; }
        .range .handle {
          cursor: move; cursor: grab;
          padding-right: var(--ha-space-2); padding-inline-end: var(--ha-space-2); padding-inline-start: initial;
          direction: var(--direction);
        }
        .range .handle > * { pointer-events: none; }
        .range ha-svg-icon { color: var(--secondary-text-color); }
        .range ha-form { flex-grow: 1; padding: 4px 0; }
        .remove-icon { --ha-icon-button-size: var(--ha-space-9); color: var(--secondary-text-color); }
        ha-button { display: inline-block; align-self: flex-start; margin-top: var(--ha-space-2); }
        .after { margin-top: 24px; }
      </style>
      <div class="device"></div>
      <ha-alert alert-type="error" hidden></ha-alert>
      <div id="tile"></div>
      <ha-expansion-panel outlined expanded id="machine">
        <ha-svg-icon slot="leading-icon" data-icon="dotsCircle"></ha-svg-icon>
        <div slot="header" role="heading" aria-level="3">Fog Machine</div>
        <div class="content">
          <ha-form id="main"></ha-form>
          <ha-expansion-panel outlined id="wind-panel">
            <ha-svg-icon slot="leading-icon" data-icon="weatherWindy"></ha-svg-icon>
            <div slot="header" role="heading" aria-level="4">Wind</div>
            <div class="content" id="wind"></div>
          </ha-expansion-panel>
        </div>
      </ha-expansion-panel>`;
    this._deviceSlot = this.shadowRoot.querySelector(".device");
    this._error = this.shadowRoot.querySelector("ha-alert");
    this.shadowRoot.querySelectorAll("ha-svg-icon[data-icon]").forEach((icon) => { icon.path = ICON[icon.dataset.icon]; });
    this._main = this.shadowRoot.getElementById("main");
    this._main.computeLabel = (s) => s.label ?? s.title ?? s.name;
    this._main.computeHelper = (s) => s.helper;
    this._main.addEventListener("value-changed", (ev) => {
      ev.stopPropagation();
      const value = ev.detail.value;
      const next = { ...this._config };
      for (const key of ["style", "features_style", "expanded", "show_chevron", "mode_badge", "active_mode_only"]) if (key in value) next[key] = value[key];
      if (value.fog) {
        next.fog = { ...fogOf(this._config), ...value.fog, opacity: Number(value.fog.opacity ?? 100) / 100 };
      }
      this._config = next;
      this._render();
      this._fire();
    });
  }

  set hass(hass) {
    this._hass = hass;
    this._main.hass = hass;
    this.shadowRoot.querySelectorAll("#wind ha-form").forEach((form) => { form.hass = hass; });
    if (this._picker) this._picker.hass = hass;
    if (this._tileEditor) this._tileEditor.hass = this._tileHass();
    if (this._config && !this._windKey) this._renderWind();
    const status = this._deviceId ? machineRoles(hass, this._deviceId).status : undefined;
    if (this._config && status !== this._status) {
      this._status = status;
      this._setTileEditorConfig();
    }
  }

  set lovelace(lovelace) {
    this._lovelace = lovelace;
    if (this._tileEditor) this._tileEditor.lovelace = lovelace;
  }

  setConfig(config) {
    this._config = config;
    this._render();
    this._setTileEditorConfig();
  }

  get _deviceId() {
    return this._config?.entity ? deviceOf(this._hass, this._config.entity) : fogMachines(this._hass)[0];
  }

  _tileHass() {
    const status = this._config?.entity || (this._deviceId ? machineRoles(this._hass, this._deviceId).status : undefined);
    return status ? withExtras(this._hass, status, false, (this._memo ??= {}), this._config?.wind) : this._hass;
  }

  // What the tile card's editor is given: the tile card's options, with the device's Status as its entity
  _tileEditorConfig() {
    const config = this._config;
    const tile = { ...config, type: "tile" };
    for (const key of OWN_KEYS) delete tile[key];
    delete tile.tap_action;
    const status = config.entity || (this._deviceId ? machineRoles(this._hass, this._deviceId).status : undefined);
    if (status) tile.entity = status;
    else delete tile.entity;
    if (inlineBlocked(config.features)) tile.features_position = "bottom";
    return tile;
  }

  async _setTileEditorConfig() {
    if (!this._tileEditor) {
      this._loading ??= (async () => {
        const helpers = await window.loadCardHelpers();
        helpers.createCardElement({ type: "tile", entity: "sensor.fog_machine_status" });
        await customElements.whenDefined("hui-tile-card");
        const original = await customElements.get("hui-tile-card").getConfigElement();
        const type = tileEditorType();
        const editor = type ? document.createElement(type) : original;
        editor.addEventListener("config-changed", (ev) => {
          // The tile card's options changed: keep the card's own and pass the whole card on
          ev.stopPropagation();
          const own = Object.fromEntries(OWN_KEYS.filter((k) => k in this._config).map((k) => [k, this._config[k]]));
          const next = { ...ev.detail.config, ...own, type: this._config.type };
          const status = this._config.entity || (this._deviceId ? machineRoles(this._hass, this._deviceId).status : undefined);
          if (status) next.entity = status;
          delete next.tap_action;
          // Inline is kept while the first feature can't use it, for when it can again
          if (inlineBlocked(next.features) && this._config.features_position) next.features_position = this._config.features_position;
          this._config = next;
          this._fire();
          editor.setConfig(this._tileEditorConfig());
        });
        editor.hass = this._tileHass();
        if (this._lovelace) editor.lovelace = this._lovelace;
        this.shadowRoot.getElementById("tile").replaceWith(editor);
        this._tileEditor = editor;
        this._makePicker();
      })();
      await this._loading;
    }
    // The tile card's editor refuses an option it does not know. Say so, in
    // Home Assistant's words, rather than leave the editor empty.
    try {
      this._tileEditor.setConfig(this._tileEditorConfig());
      this._error.hidden = true;
      this._tileEditor.hidden = false;
    } catch (err) {
      console.error(`${CARD_TYPE}: the tile card's editor refused this card`, err);
      this._error.textContent = `${err?.message ?? err}. Edit this card in the code editor.`;
      this._error.hidden = false;
      this._tileEditor.hidden = true;
    }
  }

  // Home Assistant's device picker, offering only Fog Machine devices
  async _makePicker() {
    if (this._picker) return;
    if (!customElements.get("ha-device-picker")) {
      // The device selector loads the picker
      const probe = document.createElement("ha-selector");
      probe.hidden = true;
      probe.hass = this._hass;
      probe.selector = { device: {} };
      this._deviceSlot.append(probe);
      await customElements.whenDefined("ha-device-picker");
      probe.remove();
    }
    const picker = document.createElement("ha-device-picker");
    picker.deviceFilter = (device) => isFogMachine(this._hass, device.id);
    picker.label = "Device";
    picker.hass = this._hass;
    picker.value = this._deviceId ?? "";
    picker.addEventListener("value-changed", (ev) => {
      ev.stopPropagation();
      const device = ev.detail.value || undefined;
      if (device === this._deviceId) return;
      // The card keeps the device's Status as its entity (readable, like a tile card's)
      const entity = device ? machineRoles(this._hass, device).status : undefined;
      this._config = { ...this._config, entity };
      if (!entity) delete this._config.entity;
      this._fire();
      this._setTileEditorConfig();
    });
    this._picker = picker;
    this._deviceSlot.replaceChildren(picker);
  }

  _render() {
    const c = own(this._config);
    const fog = fogOf(this._config);
    this._main.schema = [
      dropdown("style", "Style", [["none", "None"], ["brand", "Brand"]]),
      dropdown("features_style", "Features style", [["match", "Match style"], ["flat", "Flat"], ["console", "Console"]]),
      toggle("expanded", "Expanded on load", "Show the features when the page loads. Off: they start hidden."),
      toggle("show_chevron", "Chevron"),
      toggle("mode_badge", "Mode badge", "A letter on the icon for the mode: M (Manual), T (Timer) or C (Continuous)."),
      toggle("active_mode_only", "Active mode features only", "Only display features for the active mode"),
      {
        type: "expandable", name: "fog", title: "Fog", iconPath: ICON.weatherFog, headingLevel: 4,
        schema: [
          toggle("effect", "Fog effect", "Fog animation across the header, matching the timing, duration, and output of the machine. The fog effect always emits straight to the right along the header (Wind | Align ignored)."),
          ...(fog.effect ? [
            { name: "opacity", label: "Opacity", selector: { number: { min: 0, max: 100, step: 5, mode: "slider", unit_of_measurement: "%" } } },
            dropdown("text", "Text", [["halo", "Halo"], ["color", "Color"]]),
            toggle("drift", "Drift", "Fog drifts according to the wind direction, speed and machine direction if configured."),
          ] : []),
        ],
      },
    ];
    this._main.data = { ...c, fog: { ...fog, opacity: Math.round(Number(fog.opacity) * 100) } };
    if (this._picker) this._picker.value = this._deviceId ?? "";
    this._renderWind();
  }

  // ---- Wind: direction and speed entities, machine direction, caret colors, rings ----

  get _windConfig() {
    return this._config?.wind && typeof this._config.wind === "object" ? this._config.wind : {};
  }

  _setWind(changes) {
    const wind = { ...this._windConfig, ...changes };
    for (const key of Object.keys(wind)) if (wind[key] === undefined || wind[key] === "") delete wind[key];
    this._config = { ...this._config, wind };
    if (!Object.keys(wind).length) delete this._config.wind;
    this._renderWind();
    this._fire();
  }

  _form(schema, data, changed) {
    const form = document.createElement("ha-form");
    form.hass = this._hass;
    form.schema = schema;
    form.data = data;
    form.computeLabel = (s) => s.label ?? s.name;
    form.computeHelper = (s) => s.helper;
    form.addEventListener("value-changed", (ev) => {
      ev.stopPropagation();
      changed(ev.detail.value, form);
    });
    return form;
  }

  // A number field. An entity in its place is set in YAML only: shown, disabled.
  _numberSchema(name, label, value, direction, helper) {
    if (isEntityId(value)) return { name, label, helper: helper ? `${helper} Set in YAML.` : "Set in YAML.", disabled: true, selector: { text: {} } };
    return { name, label, ...(helper ? { helper } : {}), selector: { number: direction ? { mode: "box", min: -1, max: 360, step: 1 } : { mode: "box", min: 0, step: "any" } } };
  }

  // A typed number, or undefined. Directions run 0 to 359 and wrap (down from 0 is 359).
  _number(v, direction) {
    if (v === "" || v === null || v === undefined || isEntityId(v)) return v === "" || v === null ? undefined : v;
    let n = Number(v);
    if (!Number.isFinite(n)) return undefined;
    if (direction) n = ((Math.round(n) % 360) + 360) % 360;
    return n;
  }

  _heading(text, info) {
    const heading = document.createElement("div");
    heading.className = "heading";
    heading.textContent = text;
    const p = document.createElement("p");
    p.className = "info";
    p.textContent = info;
    return [heading, p];
  }

  _addButton(text, add) {
    const button = document.createElement("ha-button");
    button.setAttribute("appearance", "filled");
    button.setAttribute("size", "s");
    const icon = document.createElement("ha-svg-icon");
    icon.slot = "start";
    icon.path = ICON.plus;
    button.append(icon, text);
    button.addEventListener("click", add);
    return button;
  }

  // Rows of From, To and Color, as Home Assistant's features list: a drag
  // handle, the fields, a delete button. Each change reads the current list.
  _rangeRows(host, getList, direction, save) {
    const sortable = document.createElement("ha-sortable");
    sortable.setAttribute("handle-selector", ".handle");
    sortable.addEventListener("item-moved", (ev) => {
      ev.stopPropagation();
      const { oldIndex, newIndex } = ev.detail;
      const next = [...getList()];
      next.splice(newIndex, 0, next.splice(oldIndex, 1)[0]);
      this._windKey = undefined;
      save(next);
    });
    const list = document.createElement("div");
    sortable.append(list);
    host.append(sortable);
    getList().forEach((range, i) => {
      const row = document.createElement("div");
      row.className = "range";
      const handle = document.createElement("div");
      handle.className = "handle";
      const grip = document.createElement("ha-svg-icon");
      grip.path = ICON.drag;
      handle.append(grip);
      const schema = [{
        name: "", type: "grid", column_min_width: "80px",
        schema: [
          this._numberSchema("from", "From", range.from, direction),
          this._numberSchema("to", "To", range.to, direction),
          { name: "color", label: "Color", selector: TRANSPARENT_COLOR },
        ],
      }];
      const form = this._form(schema, { from: range.from, to: range.to, color: range.color ?? "" }, (value) => {
        const next = getList().map((item) => ({ ...item }));
        for (const key of ["from", "to"]) {
          const n = this._number(value[key], direction);
          if (n === undefined) delete next[i][key];
          else next[i][key] = n;
        }
        if (value.color) next[i].color = value.color;
        else delete next[i].color;
        if (direction) form.data = { from: next[i].from, to: next[i].to, color: next[i].color ?? "" };
        save(next);
      });
      const remove = document.createElement("ha-icon-button");
      remove.className = "remove-icon";
      remove.label = "Delete";
      remove.path = ICON.delete;
      remove.addEventListener("click", () => {
        this._windKey = undefined;
        save(getList().filter((_, j) => j !== i));
      });
      row.append(handle, form, remove);
      list.append(row);
    });
  }

  // Valid entities for a wind field: weather entities that report it, and
  // sensors of its device class (plus the one set now, so it still shows)
  _windEntities(attribute, deviceClass, current) {
    const ids = Object.values(this._hass.states).filter((s) => {
      const domain = s.entity_id.split(".")[0];
      if (domain === "weather") return s.attributes[attribute] !== undefined;
      return domain === "sensor" && s.attributes.device_class === deviceClass;
    }).map((s) => s.entity_id);
    if (isEntityId(current) && !ids.includes(current)) ids.push(current);
    return ids.sort();
  }

  _renderWind() {
    const host = this.shadowRoot.getElementById("wind");
    if (!host || !this._hass) return;
    const wind = this._windConfig;
    const caret = caretOf(wind.caret);
    const unit = windReading(this._hass, wind.speed, "speed").unit ?? this._hass.config?.unit_system?.wind_speed;
    // Rebuild only when the layout changes, so typing in a field keeps its focus
    const directions = this._windEntities("wind_bearing", "wind_direction", wind.direction);
    const speeds = this._windEntities("wind_speed", "wind_speed", wind.speed);
    const key = JSON.stringify([caret.ranges.length, ringsOf(wind.rings).ranges.length, isEntityId(wind.machine), unit, directions, speeds]);
    if (key === this._windKey) return;
    this._windKey = key;
    host.replaceChildren();

    host.append(this._form([
      { name: "direction", label: "Wind direction", helper: "The weather or sensor entity used for wind direction.",
        selector: { entity: { include_entities: directions } } },
      { name: "speed", label: "Wind speed", helper: `The weather or sensor entity used for wind speed. Units follow your Home Assistant settings${unit ? ` (currently ${unit})` : ""}.`,
        selector: { entity: { include_entities: speeds } } },
      this._numberSchema("machine", "Machine direction", wind.machine, true,
        "The compass direction the fog machine is pointed, in degrees true (0 to 359)."),
      { name: "align", label: "Align", helper: "Card: the fog's direction is to the right. True north: north is up.",
        selector: { select: { mode: "dropdown", options: [{ value: "card", label: "Card" }, { value: "north", label: "True north" }] } } },
    ], { direction: wind.direction ?? "", speed: wind.speed ?? "", machine: wind.machine, align: alignOf(wind) }, (value, form) => {
      const machine = this._number(value.machine, true);
      if (machine !== value.machine && machine !== undefined) form.data = { ...value, machine };
      this._setWind({ direction: value.direction || undefined, speed: value.speed || undefined, machine, align: value.align === "north" ? "north" : undefined });
    }));

    // Caret colors: removing every range removes the caret
    const currentCaret = () => caretOf(this._windConfig.caret);
    const saveCaret = (ranges, def = currentCaret().default) => {
      const caretValue = {};
      if (def) caretValue.default = def;
      if (ranges.length) caretValue.ranges = ranges;
      this._setWind({ caret: Object.keys(caretValue).length ? caretValue : undefined });
    };
    host.append(...this._heading("Caret colors", "The caret takes the color of the range the wind speed falls in, otherwise the default color. From and To are inclusive; where ranges overlap, the later one wins. Leave From or To empty for no limit. From and To can be input_number or number entities in YAML."));
    host.append(this._form(
      [{ name: "default", label: "Default color", selector: TRANSPARENT_COLOR }],
      { default: caret.default ?? "" }, (value) => saveCaret(currentCaret().ranges, value.default || undefined)));
    const caretList = document.createElement("div");
    caretList.style.marginTop = "8px";
    host.append(caretList);
    this._rangeRows(caretList, () => currentCaret().ranges, false, (ranges) => saveCaret(ranges));
    host.append(this._addButton("Add caret color", () => saveCaret([...currentCaret().ranges, { color: "green" }])));

    // Rings: direction ranges around the icon, one opacity for all
    const currentRings = () => ringsOf(this._windConfig.rings).ranges;
    const saveRings = (ranges, opacity = ringsOf(this._windConfig.rings).opacity) =>
      this._setWind({ rings: ranges.length || opacity !== undefined ? { ...(opacity !== undefined ? { opacity } : {}), ...(ranges.length ? { ranges } : {}) } : undefined });
    host.append(...this._heading("Rings", "Arcs around the icon for wind directions. From and To in degrees (0 to 359, inclusive); they can be input_number or number entities in YAML."));
    this._rangeRows(host, currentRings, true, (next) => saveRings(next));
    host.append(this._addButton("Add ring", () => saveRings([...currentRings(), { from: 0, to: 90, color: "green" }])));
    const opacity = this._form(
      [{ name: "opacity", label: "Ring opacity", selector: { number: { min: 0, max: 100, step: 5, mode: "slider", unit_of_measurement: "%" } } }],
      { opacity: Math.round((Number.isFinite(Number(ringsOf(wind.rings).opacity)) ? Number(ringsOf(wind.rings).opacity) : DEFAULT_RING_OPACITY) * 100) },
      (value) => saveRings(currentRings(), Number.isFinite(Number(value.opacity)) ? Number(value.opacity) / 100 : undefined));
    opacity.className = "after";
    host.append(opacity);
  }

  _fire() {
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }));
  }
}

// ---------------------------------------------------------------------------
// Registration
// ---------------------------------------------------------------------------

const define = (name, cls) => {
  if (!customElements.get(name)) customElements.define(name, cls);
};

if (!customElements.get(CARD_TYPE)) {
  define(featureTag("leds"), FogMachineLeds);
  define(featureTag("power"), FogMachinePower);
  define(featureTag("mode"), FogMachineMode);
  define(featureTag("manual"), FogMachineManual);
  define(featureTag("timer"), FogMachineTimer);
  define(featureTag("output-method"), FogMachineOutputMethod);
  define(featureTag("output"), FogMachineOutput);
  define(FEATURE_EDITOR_TYPE, FogMachineFeatureEditor);
  define(CARD_TYPE, FogMachineCard);
  define(EDITOR_TYPE, FogMachineCardEditor);

  // Offered for the Status entity of a Fog Machine device
  const supported = (hass, context) => {
    const device = deviceOf(hass, context?.entity_id);
    return Boolean(device) && machineRoles(hass, device).status === context.entity_id && isFogMachine(hass, device);
  };
  window.customCardFeatures = window.customCardFeatures || [];
  // Output Method and Output need the Zero lead
  const needsZero = (hass, context) => supported(hass, context) && machineView(hass, deviceOf(hass, context.entity_id)).zero;
  window.customCardFeatures.push(...Object.entries(FEATURES).map(([kind, name]) => ({
    type: featureTag(kind), name, configurable: true,
    isSupported: kind === "output" || kind === "output-method" ? needsZero : supported,
  })));

  window.customCards = window.customCards || [];
  window.customCards.push({
    type: CARD_TYPE,
    name: "Fog Machine",
    description: "A tile card for the Fog Machine Controller: LEDs, controls and a fog effect.",
    preview: true,
    documentationURL: "https://github.com/GizmoGoody/chauvet-dj-home-assistant-fog-machine-controller#dashboard-card",
  });
  console.info(`%c FOG MACHINE CARD %c ${VERSION} `, "color: #fff; background: #555; font-weight: bold", "color: #fff; background: #3d7bff");
}
