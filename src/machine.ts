// The Fog Machine device's entities, and the machine as the card reads them.
import type { HomeAssistant } from "./ha";

// Entities are found on the device by the names the firmware gives them
// (Home Assistant builds entity IDs from those names).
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
} as const;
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
} as const;

export type MachineRole = keyof typeof MACHINE_ROLES;
export type ControllerRole = keyof typeof CONTROLLER_ROLES;
type Roles<K extends string> = Partial<Record<K, string>>;

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
const roleCache = new WeakMap<object, Map<string, Roles<string>>>();

function findRoles<K extends string>(hass: HomeAssistant | undefined, deviceId: string | undefined, table: Record<K, readonly [string, string]>, tag: string): Roles<K> {
  if (!hass?.entities || !deviceId) return {};
  let perHass = roleCache.get(hass.entities);
  if (!perHass) roleCache.set(hass.entities, (perHass = new Map()));
  const key = `${deviceId}|${tag}`;
  const cached = perHass.get(key);
  if (cached) return cached as Roles<K>;
  const ids = Object.keys(hass.entities).filter((id) => hass.entities[id].device_id === deviceId);
  const found: Roles<K> = {};
  for (const [role, [domain, name]] of Object.entries(table) as [K, readonly [string, string]][]) {
    const s = slug(name);
    const id = ids.find((id) => {
      if (!id.startsWith(`${domain}.`)) return false;
      const object = id.slice(domain.length + 1);
      return object === s || object.endsWith(`_${s}`);
    });
    if (id) found[role] = id;
  }
  perHass.set(key, found);
  return found;
}

export const deviceOf = (hass: HomeAssistant | undefined, entityId: string | undefined) =>
  entityId ? hass?.entities?.[entityId]?.device_id : undefined;
const controllerOf = (hass: HomeAssistant, deviceId: string) => hass.devices?.[deviceId]?.via_device_id || deviceId;
export const machineRoles = (hass: HomeAssistant | undefined, deviceId: string | undefined) => findRoles(hass, deviceId, MACHINE_ROLES, "m");
export const controllerRoles = (hass: HomeAssistant | undefined, deviceId: string | undefined) =>
  hass && deviceId ? findRoles(hass, controllerOf(hass, deviceId), CONTROLLER_ROLES, "c") : {};

export function isFogMachine(hass: HomeAssistant | undefined, deviceId: string | undefined) {
  const r = machineRoles(hass, deviceId);
  return Boolean(r.status && r.mode && r.burst);
}
export const fogMachines = (hass: HomeAssistant | undefined) => Object.keys(hass?.devices ?? {}).filter((id) => isFogMachine(hass, id));
export const deviceName = (hass: HomeAssistant | undefined, deviceId: string | undefined) => {
  const device = deviceId ? hass?.devices?.[deviceId] : undefined;
  return device?.name_by_user || device?.name || "Fog Machine";
};

export const UNAVAILABLE = "unavailable";

// Zero-Cross Signal reads Unknown while the machine is off (no mains, so no
// signal to look for). Then the last Connected / Disconnected reading counts:
// seen live, or else from Home Assistant's history. Never known: Disconnected.
const zeroMemory = new Map<string, { last?: string; asked?: boolean }>();
export const ZERO_EVENT = "fog-machine-zero";
export interface ZeroReading { connected: boolean; now?: string; last?: string }
function zeroReading(hass: HomeAssistant, id: string | undefined): ZeroReading {
  if (!id) return { connected: false };
  let entry = zeroMemory.get(id);
  if (!entry) zeroMemory.set(id, (entry = {}));
  const now = hass.states[id]?.state;
  if (now === "on" || now === "off") entry.last = now;
  else if (!entry.last && !entry.asked && hass.callWS) {
    entry.asked = true;
    const memo = entry;
    hass.callWS<Record<string, Array<{ s?: string; state?: string }>>>({
      type: "history/history_during_period",
      start_time: new Date(Date.now() - 10 * 86400000).toISOString(),
      entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false,
    }).then((result) => {
      const states = result?.[id] ?? [];
      for (let i = states.length - 1; i >= 0; i--) {
        const value = states[i].s ?? states[i].state;
        if (value === "on" || value === "off") {
          memo.last ??= value;
          break;
        }
      }
      if (memo.last) window.dispatchEvent(new CustomEvent(ZERO_EVENT));
    }).catch(() => {});
  }
  return { connected: entry.last === "on", now, last: entry.last };
}

export interface MachineView {
  roles: Roles<MachineRole>;
  controller: Roles<ControllerRole>;
  status: string;
  available: boolean;
  powered: boolean;
  ready: boolean;
  heater: boolean;
  zero: boolean;
  zeroReading: ZeroReading;
  fogging: boolean;
  capped: boolean;
  calTurn: boolean;
  mode?: string;
  output: number;
  ledTest: string;
  ledTestSince: number;
  brightness: number;
  trims: Record<LedId, number>;
}

export function machineView(hass: HomeAssistant, deviceId: string | undefined): MachineView {
  const r = machineRoles(hass, deviceId);
  const c = controllerRoles(hass, deviceId);
  const state = (id?: string) => (id ? hass.states[id] : undefined);
  const on = (id?: string) => state(id)?.state === "on";
  const status = state(r.status)?.state ?? "";
  const available = Boolean(status) && status !== UNAVAILABLE;
  const zero = zeroReading(hass, r.zero);
  const number = (id: string | undefined, fallback: number) => {
    const v = Number(state(id)?.state);
    return Number.isFinite(v) ? v : fallback;
  };
  const test = state(c.led_test);
  return {
    roles: r,
    controller: c,
    status,
    available,
    powered: on(r.powered),
    ready: on(r.ready),
    heater: on(r.heater),
    // Output Method and Output do nothing without the Zero lead: Connected, or last read Connected
    zero: available && zero.connected,
    zeroReading: zero,
    fogging: /Fogging|^Manual Burst$/.test(status),
    capped: /^Manual Deadman Limit/.test(status),
    // Calibration is waiting on the person (the controller blinks Yellow)
    calTurn: /^CAL:/.test(status) && /Calibration Next|Start a voice memo/i.test(status),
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
export function machineColor(view: MachineView) {
  if (!view.available || !view.powered) return "var(--state-inactive-color)";
  if (view.fogging) return "green";
  if (view.capped || view.calTurn) return "amber";
  if (view.ready && view.heater) return "purple";
  if (view.ready) return "blue";
  if (view.heater) return "red";
  return "var(--primary-text-color)";
}

export const LED_IDS = ["red", "blue", "green", "yellow", "white"] as const;
export type LedId = (typeof LED_IDS)[number];
export const LED_NAMES: Record<LedId, string> = { red: "Red", blue: "Blue", green: "Green", yellow: "Yellow", white: "White" };
export const LED_COLORS: Record<LedId, string> = { red: "#ff2a2a", blue: "#3d7bff", green: "#22dd44", yellow: "#ffc400", white: "#f6f6ff" };
// The controller's LED Test runs in its wiring order
const LED_TEST_ORDER: LedId[] = ["red", "green", "blue", "white", "yellow"];

// What each LED shows, like the controller: level 0 to 1 (LED Brightness x
// the LED's trim), and which are unknown (Home Assistant cannot reach it)
export function ledLevels(view: MachineView, now = Date.now()) {
  const blink = Math.floor(now / 250) % 2 === 1; // the controller's 2 Hz blink
  const on: Record<LedId, number> = { red: 0, blue: 0, green: 0, yellow: 0, white: 0 };
  const unknown: Partial<Record<LedId, boolean>> = {};
  const testing = view.ledTest !== "Off" && view.ledTest !== UNAVAILABLE;
  if (testing) {
    if (view.ledTest === "All On") for (const id of LED_IDS) on[id] = 1;
    else {
      const step = Math.floor(Math.max(0, now - view.ledTestSince) / 3000) % 5;
      on[LED_TEST_ORDER[step]] = view.ledTest === "Sequence Steady" || blink ? 1 : 0;
    }
  } else if (!view.available) {
    for (const id of ["red", "blue", "green", "white"] as const) unknown[id] = true;
    on.yellow = blink ? 1 : 0;
  } else {
    if (view.powered) on.white = 1;
    if (view.powered && view.heater) on.red = 1;
    if (view.ready) on.blue = 1;
    if (view.fogging) on.green = 1;
    if (view.calTurn) on.yellow = blink ? 1 : 0;
  }
  const level = {} as Record<LedId, number>;
  for (const id of LED_IDS) level[id] = on[id] * Math.min(1, (view.brightness / 100) * (view.trims[id] / 100));
  return { level, unknown, animated: testing || !view.available || view.calTurn };
}

// The mode letters and colors (the icon badge)
export const MODE_MARKS: Record<string, [string, string]> = {
  Manual: ["M", "var(--green-color, #4caf50)"],
  Timer: ["T", "var(--yellow-color, #ffeb3b)"],
  Continuous: ["C", "var(--red-color, #f44336)"],
};
