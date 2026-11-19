// Wind: a caret on the icon's edge where the wind comes from, rings for
// direction ranges, and fog that drifts with the wind. Drawn relative to the
// machine: the fog leaves the icon to the right.
import type { HomeAssistant } from "./ha";

export interface Range { from?: number | string; to?: number | string; color?: string }
export interface WindConfig {
  direction?: string;
  speed?: string;
  machine?: number | string;
  align?: "card" | "north";
  caret?: { default?: string; ranges?: Range[] };
  rings?: { opacity?: number; ranges?: Range[] };
}

// Home Assistant's named colors (its color picker)
const HA_COLORS = [
  "primary", "accent", "red", "pink", "purple", "deep-purple", "indigo", "blue", "light-blue", "cyan",
  "teal", "green", "light-green", "lime", "yellow", "amber", "orange", "deep-orange", "brown",
  "light-grey", "grey", "dark-grey", "blue-grey", "black", "white", "disabled",
];
const cssColor = (color?: string) => (!color ? undefined : HA_COLORS.includes(color) ? `var(--${color}-color)` : color);
export const DEFAULT_RING_OPACITY = 0.5;
// Speed units to mph (for the fog's drift)
const TO_MPH: Record<string, number> = { mph: 1, "km/h": 0.621371, "m/s": 2.23694, kn: 1.15078, "ft/s": 0.681818 };

export const isEntityId = (value: unknown): value is string => typeof value === "string" && /^[a-z_]+\.[a-z0-9_]+$/.test(value);

// A number, or a number from an entity (input_number, number, sensor)
function readNumber(hass: HomeAssistant, value: unknown) {
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value !== "string" || value === "") return undefined;
  const stateObj = hass.states[value];
  const n = Number(stateObj ? stateObj.state : value);
  return Number.isFinite(n) ? n : undefined;
}

// A wind direction or speed: from a weather entity's attributes, or a sensor's state
export function windReading(hass: HomeAssistant, entity: string | undefined, kind: "direction" | "speed"): { value?: number; unit?: string } {
  const stateObj = entity ? hass.states[entity] : undefined;
  if (!stateObj) return {};
  if (entity!.startsWith("weather.")) {
    return kind === "direction"
      ? { value: Number(stateObj.attributes.wind_bearing) }
      : { value: Number(stateObj.attributes.wind_speed), unit: stateObj.attributes.wind_speed_unit };
  }
  return { value: Number(stateObj.state), unit: stateObj.attributes.unit_of_measurement };
}

export const caretOf = (wind?: WindConfig) => ({ ranges: wind?.caret?.ranges ?? [], default: wind?.caret?.default || undefined });
export const ringsOf = (wind?: WindConfig) => ({ ranges: wind?.rings?.ranges ?? [], opacity: wind?.rings?.opacity });
export const alignOf = (wind?: WindConfig) => (wind?.align === "north" ? "north" : "card");

export interface WindView {
  caret: { angle: number; color: string } | null;
  rings: { a0: number; a1: number; color: string }[];
  opacity: number;
  /** Which way it blows across the card (relative to the machine), for the fog */
  blow: number | null;
  mph: number;
}

export function windView(hass: HomeAssistant, wind: WindConfig | undefined): WindView | null {
  if (!wind || typeof wind !== "object") return null;
  const machine = readNumber(hass, wind.machine);
  const north = alignOf(wind) === "north";
  // Screen angle (0 = right, clockwise) for a compass bearing
  const screen = north ? (bearing: number) => bearing - 90 : machine === undefined ? null : (bearing: number) => bearing - machine;
  const direction = windReading(hass, wind.direction, "direction").value;
  const speedReading = windReading(hass, wind.speed, "speed");
  const speed = speedReading.value;
  const known = Number.isFinite(direction) && Number.isFinite(speed);
  let caret: WindView["caret"] = null;
  const c = caretOf(wind);
  if (screen && known && speed! > 0 && (c.ranges.length || c.default)) {
    // The last range the speed falls in gives the color (a later range overrides an earlier one)
    let color = c.default;
    for (const range of c.ranges) {
      const from = readNumber(hass, range?.from);
      const to = readNumber(hass, range?.to);
      if ((from === undefined || speed! >= from) && (to === undefined || speed! <= to)) color = range.color;
    }
    const css = cssColor(color);
    if (css) caret = { angle: screen(direction!), color: css };
  }
  const ringConfig = ringsOf(wind);
  const rings = !screen ? [] : ringConfig.ranges
    .map((ring) => ({ from: readNumber(hass, ring?.from), to: readNumber(hass, ring?.to), color: cssColor(ring?.color) }))
    .filter((ring): ring is { from: number; to: number; color: string } => ring.from !== undefined && ring.to !== undefined && Boolean(ring.color))
    .map((ring) => ({ a0: screen(ring.from), a1: screen(ring.to), color: ring.color }));
  const opacity = ringConfig.opacity !== undefined && Number.isFinite(Number(ringConfig.opacity))
    ? Math.min(1, Math.max(0, Number(ringConfig.opacity))) : DEFAULT_RING_OPACITY;
  return {
    caret, rings, opacity,
    blow: known && machine !== undefined ? direction! - machine + 180 : null,
    mph: known ? speed! * (TO_MPH[speedReading.unit ?? ""] ?? 1) : 0,
  };
}

let maskCount = 0;
// The caret and rings, drawn on an 80 x 80 box centred on the icon (radius r)
export function windSvg(view: WindView, r: number) {
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const at = (deg: number, radius: number) => [40 + Math.cos(rad(deg)) * radius, 40 + Math.sin(rad(deg)) * radius];
  let out = "";
  const R = r + 1.5; // the ring's inside edge on the icon's edge
  for (const ring of view.rings) {
    const a0 = ring.a0;
    let a1 = ring.a1;
    while (a1 <= a0) a1 += 360;
    const full = a1 - a0 >= 359.9;
    const arc = (radius: number, b0: number, b1: number) => {
      if (full) return `M${40 + radius},40 A${radius},${radius} 0 1 1 ${40 - radius},40 A${radius},${radius} 0 1 1 ${40 + radius},40`;
      const [x0, y0] = at(b0, radius);
      const [x1, y1] = at(b1, radius);
      return `M${x0.toFixed(2)},${y0.toFixed(2)} A${radius},${radius} 0 ${b1 - b0 > 180 ? 1 : 0} 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
    };
    if (ring.color === "transparent") {
      // A thin white outline: a 3 px band, less a 2 px band 0.5 px shorter at each end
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
    if (view.caret.color === "transparent") {
      const id = `fmc${maskCount++}`;
      out += `<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="80" height="80">
          <path d="${d}" fill="none" stroke="#fff" stroke-width="3" ${line}/><path d="${d}" fill="none" stroke="#000" stroke-width="2" ${line}/></mask>
        <path d="${d}" fill="none" stroke="#fff" stroke-width="3" ${line} mask="url(#${id})"/>`;
    } else out += `<path d="${d}" fill="none" ${line} stroke="${view.caret.color}" stroke-width="2.2"/>`;
  }
  return out;
}
