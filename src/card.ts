// custom:fog-machine-card is Home Assistant's tile card, wrapped: the tile card
// still draws the name, state, actions and features, so every tile card option
// works the same way. The card adds a Device option in place of the entity, an
// icon color that follows the machine like the controller's LEDs, a Brand
// style, features that hide and show with a tap, a mode letter on the icon,
// wind on the icon's edge, and fog across the header while the machine fogs.
import { css, html, LitElement, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { unsafeSVG } from "lit/directives/unsafe-svg.js";
import { CARD_TYPE, EDITOR_TYPE, ICON } from "./const";
import { Fog, FOG_DEFAULTS, type FogOptions } from "./fog";
import type { FeatureConfig, HomeAssistant, HassEntity, LovelaceCard, LovelaceCardConfig } from "./ha";
import { loadTileCard } from "./ha";
import { featureType, isOurs, kindOf, CONTROLS, controlsOf, buttonsOf, ledsOf, isWide } from "./features/kinds";
import {
  controllerRoles, deviceName, deviceOf, fogMachines, isFogMachine, machineColor, machineRoles, machineView,
  MODE_MARKS, countdownLeft, type MachineView,
} from "./machine";
import { windReading, windSvg, windView, type WindConfig, type WindView } from "./wind";

// The card's own options. Everything else is the tile card's.
export const OWN_KEYS = ["style", "features_style", "expanded", "show_chevron", "active_mode_only", "mode_badge", "fog", "wind"];
export const DEFAULTS = {
  style: "none", features_style: "match", expanded: false, show_chevron: false,
  active_mode_only: true, mode_badge: true,
};
export const own = (config?: LovelaceCardConfig) => ({
  ...DEFAULTS,
  ...Object.fromEntries(OWN_KEYS.filter((k) => config?.[k] !== undefined).map((k) => [k, config![k]])),
}) as typeof DEFAULTS & { fog?: Partial<FogOptions>; wind?: WindConfig };
export const fogOf = (config?: LovelaceCardConfig): FogOptions =>
  ({ ...FOG_DEFAULTS, ...(config?.fog && typeof config.fog === "object" ? config.fog : {}) });

const DEFAULT_ICON = "mdi:dots-circle";
// Shown or hidden features, kept while the page stays loaded (a reload starts from Expanded on load)
const OPEN_STATE = new Map<string, boolean>();
const TOGGLE_ACTION = { action: "fire-dom-event", fog_machine_card: "toggle" };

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
// controller's WiFi Signal and the wind as attributes, so State content can
// show them, and with Brand, the machine's output port as its picture.
// Reused until something it is made from changes, so the tile card does not redraw for nothing.
const EXTRA_NAMES: Record<string, string> = { countdown: "Countdown", wifi_signal: "WiFi Signal", wind_direction: "Wind Direction", wind_speed: "Wind Speed" };
export interface ExtrasMemo { parts?: unknown[]; state?: HassEntity; formatName?: HomeAssistant["formatEntityAttributeName"] }
export function withExtras(hass: HomeAssistant, status: string, port: boolean, memo: ExtrasMemo, wind?: WindConfig): HomeAssistant {
  const stateObj = hass.states[status];
  if (!stateObj) return hass;
  const wifiId = controllerRoles(hass, deviceOf(hass, status)).wifi;
  const wifi = wifiId ? hass.states[wifiId] : undefined;
  const windDir = wind?.direction ? hass.states[wind.direction] : undefined;
  const windSpeed = wind?.speed ? hass.states[wind.speed] : undefined;
  const left = countdownLeft(hass, machineRoles(hass, deviceOf(hass, status)).countdown);
  const parts = [stateObj, wifi, windDir, windSpeed, wind?.direction, wind?.speed, port, hass.formatEntityState, hass.formatEntityAttributeName, left];
  if (!(memo.parts && parts.every((part, i) => part === memo.parts![i]))) {
    memo.parts = parts;
    const attributes: Record<string, unknown> = { ...stateObj.attributes };
    if (wifi) attributes.wifi_signal = hass.formatEntityState ? hass.formatEntityState(wifi) : `${wifi.state} ${wifi.attributes.unit_of_measurement ?? ""}`.trim();
    // Wind: always offered; empty until the card's wind has its entities
    const direction = windReading(hass, wind?.direction, "direction").value;
    const speed = windReading(hass, wind?.speed, "speed");
    attributes.wind_direction = Number.isFinite(direction) ? `${Math.round(direction!)}°` : "";
    attributes.wind_speed = Number.isFinite(speed.value) ? `${speed.value}${speed.unit ? ` ${speed.unit}` : ""}` : "";
    if (port) attributes.entity_picture = PORT_PICTURE;
    // Seconds left in the current Timer phase or Manual Burst; empty otherwise
    attributes.countdown = left > 0 ? `${left} s` : "";
    memo.state = { ...stateObj, attributes };
    const original = hass.formatEntityAttributeName;
    memo.formatName = (s, attribute) =>
      s?.entity_id === status && attribute in EXTRA_NAMES ? EXTRA_NAMES[attribute] : original ? original.call(hass, s, attribute) : attribute;
  }
  return { ...hass, formatEntityAttributeName: memo.formatName, states: { ...hass.states, [status]: memo.state! } };
}

// Whether the first feature needs the full width (so it cannot sit next to the name)
export const inlineBlocked = (features?: FeatureConfig[]) => Boolean(features?.length) && isOurs(features![0]) && isWide(features![0]);

// The features the tile card gets: one per control, in order, with Manual and
// Timer shown only in their own mode, and Output Method and Output only with
// the Zero lead. Home Assistant puts the first one in the header's right half
// (Inline) and the rest in two columns; a full-width one, or a half left
// alone, takes its whole row.
interface Cell { config: FeatureConfig; half: boolean; ours?: boolean }
function layoutFeatures(config: LovelaceCardConfig, view: MachineView) {
  const c = own(config);
  const cells: Cell[] = [];
  for (const f of (config.features ?? []) as FeatureConfig[]) {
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
    cells.push({ config: { ...f }, half: !isWide(f), ours: true });
  }
  const inline = config.features_position === "inline" && !config.vertical && cells.length > 0 && cells[0].half;
  const below = inline ? cells.slice(1) : cells;
  const columns = inline ? Math.min(below.length, 2) : 1;
  const rows: Cell[][] = [];
  for (const cell of below) {
    const last = rows[rows.length - 1];
    if (columns === 2 && cell.half && last?.length === 1 && last[0].half) last.push(cell);
    else rows.push([cell]);
  }
  if (columns === 2) for (const row of rows) for (const cell of row) if (cell.ours) cell.config._fm_wide = row.length === 1;
  return {
    position: inline ? "inline" : "bottom",
    inline: inline ? cells[0].config : null,
    below: rows.flat().map((cell) => cell.config),
  };
}

// The nearest element above that scrolls (through shadow roots), or null for the page
function scrollParent(el: Element): Element | null {
  let node: Element | null = el;
  while (node) {
    node = node.parentElement || ((node.getRootNode() as ShadowRoot)?.host ?? null);
    if (!node || node === document.documentElement) return null;
    const overflow = getComputedStyle(node).overflowY;
    if ((overflow === "auto" || overflow === "scroll") && node.scrollHeight > node.clientHeight) return node;
  }
  return null;
}

interface Marks { radiusCap?: number; chevronTop?: number; badge?: { left: number; top: number; letter: string; color: string; mode: string }; wind?: { left: number; top: number; svg: string } }

export class FogMachineCard extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @property({ attribute: false }) public preview?: boolean;
  @property({ attribute: false }) public layout?: string;
  @state() private _config?: LovelaceCardConfig;
  @state() private _open = false;
  @state() private _marks: Marks = {};

  private _tile?: LovelaceCard;
  private _tileFeatures?: FeatureConfig[];
  private _tileKey?: string;
  private _layout?: ReturnType<typeof layoutFeatures>;
  private _view?: MachineView;
  private _wind?: WindView | null;
  private _port = false;
  private _memo: ExtrasMemo = {};
  private _fog?: Fog;
  private _anchor?: { top: number; until: number };
  private _sizeObserver?: ResizeObserver;
  private _countdownTicker?: number;
  private _closedHalf?: number;

  static async getConfigElement() {
    await loadTileCard();
    return document.createElement(EDITOR_TYPE);
  }

  static getStubConfig(hass: HomeAssistant) {
    const device = fogMachines(hass)[0];
    const roles = machineRoles(hass, device);
    return {
      type: `custom:${CARD_TYPE}`,
      ...(roles.status ? { entity: roles.status } : {}),
      state_content: ["state", "last_changed"],
      features: [
        { type: featureType("leds") },
        ...(roles.power ? [{ type: featureType("power") }] : []),
        { type: featureType("mode"), style: "buttons", icons: true, labels: false },
        { type: featureType("manual"), button_icons: true, button_labels: false },
        { type: featureType("timer"), styles: { duration: "buttons", interval: "slider" } },
        { type: featureType("output-method"), style: "buttons", icons: true, labels: false },
        { type: featureType("output") },
      ],
      features_position: "inline",
      style: "brand",
      features_style: "console",
      fog: { text: "color" },
    };
  }

  /** Features style, for the features to read (Console styles Home Assistant's controls) */
  public get featuresStyle() {
    return own(this._config).features_style;
  }

  /** Active mode features only, for the features' captions (short when on) */
  public get activeModeOnly() {
    return own(this._config).active_mode_only === true;
  }

  public setConfig(config: LovelaceCardConfig) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    // Like the tile card
    if (!config.entity) throw new Error("Specify an entity");
    if (config.features !== undefined && !Array.isArray(config.features)) throw new Error("features must be a list");
    const expanded = own(config).expanded === true;
    // A changed Expanded on load (in the editor) shows at once
    if (this._config && own(this._config).expanded !== expanded) OPEN_STATE.delete(this._storageKey);
    this._config = config;
    this._open = OPEN_STATE.get(this._storageKey) ?? expanded;
  }

  public getCardSize() {
    return 1 + (this._open ? Math.ceil((this._layout?.below.length ?? 0) / (this._layout?.position === "inline" ? 2 : 1)) : 0);
  }

  // Full width by default; the dashboard's layout can narrow it
  public getGridOptions() {
    return { columns: "full", rows: "auto", min_columns: 6 };
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this._countdownTicker);
    this._countdownTicker = undefined;
    this._fog?.stop();
    this._sizeObserver?.disconnect();
    this._sizeObserver = undefined;
  }

  // The Fog Machine device the card's entity (its Status) belongs to
  private get _deviceId() {
    return deviceOf(this.hass, this._config?.entity);
  }

  // Whether the card is open is kept per machine while the page stays loaded
  private get _storageKey() {
    return `${CARD_TYPE}:${this._config?.entity || "card"}`;
  }

  private _setOpen(open: boolean) {
    if (open === this._open) return;
    this._open = open;
    // Keep the card where it is on screen while its height changes
    this._anchor = { top: this.getBoundingClientRect().top, until: performance.now() + 1500 };
    this._sizeObserver ??= new ResizeObserver(() => this._keepInPlace());
    this._sizeObserver.observe(this);
    OPEN_STATE.set(this._storageKey, open);
  }

  private _keepInPlace() {
    const anchor = this._anchor;
    if (!anchor || performance.now() > anchor.until) return;
    const moved = this.getBoundingClientRect().top - anchor.top;
    if (Math.abs(moved) < 0.5) return;
    const scroller = scrollParent(this);
    if (scroller) scroller.scrollTop += moved;
    else window.scrollBy(0, moved);
  }

  private get _fogMachine() {
    return isFogMachine(this.hass, this._deviceId);
  }

  // The tile card's own configuration
  private _tileConfig(view: MachineView) {
    const config = this._config!;
    const c = own(config);
    const layout = layoutFeatures(config, view);
    this._layout = layout;
    const tile: LovelaceCardConfig = { ...config, type: "tile" };
    for (const key of OWN_KEYS) delete tile[key];
    // The device's name unless the card says otherwise
    if (config.name === undefined) tile.name = deviceName(this.hass, this._deviceId);
    const port = c.style === "brand" && !config.icon;
    tile.icon = config.icon || DEFAULT_ICON;
    if (port) tile.show_entity_picture = true;
    if (config.color === undefined || config.color === "state") tile.color = machineColor(view);
    tile.tap_action = TOGGLE_ACTION;
    tile.icon_tap_action = config.icon_tap_action ?? { action: "more-info" };
    tile.features_position = layout.position;
    tile.features = layout.inline
      ? [layout.inline, ...(this._open ? layout.below : [])]
      : this._open ? layout.below : [];
    return { tile, port };
  }

  protected override willUpdate(changed: PropertyValues<this>) {
    if (!this._config || !this.hass) return;
    if (!customElements.get("hui-tile-card")) {
      loadTileCard().then(() => this.requestUpdate());
      return;
    }
    if (!this._fogMachine) {
      // Not a Fog Machine's Status (or not available): the tile card says so
      this._applyTile({ type: "tile", entity: this._config.entity }, this.hass);
      this._view = undefined;
      this._fog?.set(false);
      return;
    }
    const view = machineView(this.hass, this._deviceId);
    this._view = view;
    this._wind = windView(this.hass, this._config.wind);
    const { tile, port } = this._tileConfig(view);
    this._port = port;
    this._applyTile(tile, withExtras(this.hass, this._config.entity, port, this._memo, this._config.wind));
    if (changed.has("preview") && this._tile) this._tile.preview = this.preview;
    if (changed.has("layout") && this._tile) this._tile.layout = this.layout;
  }

  // Home Assistant's tile card creates each feature once, from the
  // configuration it first gets. So when a feature already shown changes, the
  // card makes a new tile card; features added or removed at the end (a tap
  // that shows or hides them) only need the new configuration.
  private _applyTile(tile: LovelaceCardConfig, hass: HomeAssistant) {
    const features = (tile.features ?? []) as FeatureConfig[];
    const before = this._tileFeatures ?? [];
    const kept = before.every((f, i) => i >= features.length || JSON.stringify(f) === JSON.stringify(features[i]));
    const key = JSON.stringify(tile);
    if (!this._tile || !kept) {
      const el = document.createElement("hui-tile-card") as LovelaceCard;
      el.setConfig(tile);
      if (this.preview !== undefined) el.preview = this.preview;
      if (this.layout !== undefined) el.layout = this.layout;
      this._tile = el;
    } else if (key !== this._tileKey) this._tile.setConfig(tile);
    this._tileKey = key;
    this._tileFeatures = features;
    this._tile.hass = hass;
    this._tile.classList.toggle("port", this._port);
  }

  protected override render() {
    if (!this._config) return nothing;
    const c = own(this._config);
    const fog = this._fogMachine;
    const chevron = fog && c.show_chevron && (this._layout?.below.length ?? 0) > 0;
    const m = this._marks;
    return html`
      <div class="frame ${c.style === "brand" ? "brand" : ""}" data-fs=${c.features_style} @ll-custom=${this._custom}
        style=${m.radiusCap ? `--fm-radius-cap: ${m.radiusCap}px` : ""}>
        <div class="bg"></div>
        <div class="clip back"><canvas></canvas></div>
        <div class="tilewrap">${this._tile ?? nothing}</div>
        <div class="clip over"><canvas></canvas></div>
        ${chevron ? html`<button class="chevron" type="button" style="top:${m.chevronTop ?? 12}px"
          aria-expanded=${String(this._open)} aria-label=${this._open ? "Hide the features" : "Show the features"}
          @click=${() => this._setOpen(!this._open)}><ha-svg-icon .path=${ICON.chevronDown}></ha-svg-icon></button>` : nothing}
        ${fog && m.wind ? html`<svg class="wind" viewBox="0 0 80 80" aria-hidden="true" style="left:${m.wind.left}px;top:${m.wind.top}px">${unsafeSVG(m.wind.svg)}</svg>` : nothing}
        ${fog && m.badge ? html`<span class="mode" role="img" title="Mode: ${m.badge.mode}" aria-label="Mode: ${m.badge.mode}"
          style="left:${m.badge.left}px;top:${m.badge.top}px;color:${m.badge.color}">${m.badge.letter}</span>` : nothing}
      </div>`;
  }

  private _custom(ev: CustomEvent) {
    if (ev.detail?.fog_machine_card !== "toggle") return;
    ev.stopPropagation();
    this._setOpen(!this._open);
  }

  protected override updated() {
    const frame = this.renderRoot.querySelector<HTMLElement>(".frame");
    if (frame && !this._fog) {
      this._fog = new Fog({
        frame,
        back: this.renderRoot.querySelector(".back canvas")!,
        over: this.renderRoot.querySelector(".over canvas")!,
        tileRoot: () => this._tile?.shadowRoot,
        options: () => fogOf(this._config),
        amount: () => (this._view?.zero ? this._view.output : 100) / 100,
        wind: () => this._wind ?? null,
        port: () => this._port,
        dark: () => own(this._config).style === "brand" || this.hass?.themes?.darkMode !== false,
        isConnected: () => this.isConnected,
      });
    }
    this._fog?.set(Boolean(this._view?.fogging) && fogOf(this._config).effect !== false);
    // The Countdown in State content goes down each second
    const counting = Boolean(this.hass && this._view) && countdownLeft(this.hass!, this._view!.roles.countdown) > 0;
    if (counting && !this._countdownTicker) this._countdownTicker = window.setInterval(() => this.requestUpdate(), 1000);
    else if (!counting && this._countdownTicker) {
      clearInterval(this._countdownTicker);
      this._countdownTicker = undefined;
    }
    this._decorate();
  }

  // Reaches into the tile card: room for the chevron at the header's right
  // end, and the icon's place for the mode letter and the wind. If Home
  // Assistant renames these parts, the card simply goes without them.
  private async _decorate() {
    const tile = this._tile;
    await tile?.updateComplete;
    await new Promise(requestAnimationFrame);
    if (!tile || tile !== this._tile) return;
    const root = tile.shadowRoot;
    const frame = this.renderRoot.querySelector(".frame");
    if (!root || !frame) return;
    const c = own(this._config);
    const chevron = Boolean(this._view) && c.show_chevron && (this._layout?.below.length ?? 0) > 0;
    const inline = root.querySelector<HTMLElement>('hui-card-features[slot="features-inline"]');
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
    // The icon stays still when pressed, so the letter and the wind stay on it
    if (!root.getElementById("fm-icon")) {
      const still = document.createElement("style");
      still.id = "fm-icon";
      still.textContent = "ha-tile-icon { transform: none !important; }";
      root.append(still);
    }
    const icon = root.querySelector("ha-tile-icon");
    const f = frame.getBoundingClientRect();
    const r = (icon?.shadowRoot?.querySelector(".container") ?? icon)?.getBoundingClientRect();
    const marks: Marks = {};
    if (r?.height) {
      const cx = r.left - f.left + r.width / 2;
      const cy = r.top - f.top + r.height / 2;
      const radius = Math.min(r.width, r.height) / 2;
      // The corners keep the rounding they have while closed: at most half the
      // closed card's height (measured while closed; until then, the header row's)
      if (!this._open) this._closedHalf = f.height / 2;
      const row = root.querySelector("ha-tile-container")?.shadowRoot?.querySelector(".content")?.getBoundingClientRect();
      const half = this._closedHalf ?? (row?.height ? row.height / 2 : cy);
      marks.radiusCap = Math.round(half * 10) / 10;
      if (chevron) marks.chevronTop = cy - 16;
      // The mode's letter: M (Manual) green, T (Timer) yellow, C (Continuous) red; only while the machine is on
      const view = this._view;
      const mark = view?.available && view.powered && c.mode_badge !== false && view.mode ? MODE_MARKS[view.mode] : undefined;
      if (mark) marks.badge = { left: cx + radius * 0.7071, top: cy + radius * 0.7071, letter: mark[0], color: mark[1], mode: view!.mode! };
      const drawn = this._wind ? windSvg(this._wind, radius) : "";
      if (drawn) marks.wind = { left: cx, top: cy, svg: drawn };
    }
    if (JSON.stringify(marks) !== JSON.stringify(this._marks)) this._marks = marks;
  }

  static override styles = css`
    :host { display: block; height: 100%; }
    .frame {
      position: relative; height: 100%; box-sizing: border-box; isolation: isolate;
      /* The theme's corner radius, but no rounder than while the card is closed */
      --fm-radius: min(var(--ha-card-border-radius, var(--ha-border-radius-lg, 12px)), var(--fm-radius-cap, 9999px));
      border-radius: var(--fm-radius);
    }
    /* The card's own surface: the theme's card, or the Brand style */
    .bg {
      position: absolute; inset: 0; border-radius: inherit; box-sizing: border-box; pointer-events: none;
      background: var(--ha-card-background, var(--card-background-color, #fff));
      border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
      box-shadow: var(--ha-card-box-shadow, none);
      backdrop-filter: var(--ha-card-backdrop-filter, none); -webkit-backdrop-filter: var(--ha-card-backdrop-filter, none);
    }
    .frame.brand { --primary-text-color: #ececec; --secondary-text-color: #9a9a9a; --disabled-color: #5e5e5e; --fm-backing: #121212; }
    /* Brand replaces the whole background: a theme's background image or gradient would cover a color */
    .frame.brand .bg { background: #121212; border-color: #262626; backdrop-filter: none; -webkit-backdrop-filter: none; }
    .clip { position: absolute; inset: 0; border-radius: inherit; overflow: hidden; pointer-events: none; }
    .clip canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
    .back { z-index: 0; }
    .over { z-index: 2; }
    .tilewrap { position: relative; z-index: 1; height: 100%; }
    hui-tile-card {
      display: block; height: 100%;
      --ha-card-background: transparent; --ha-card-border-color: transparent; --ha-card-box-shadow: none; --ha-card-backdrop-filter: none;
      --ha-card-border-radius: var(--fm-radius);
    }
    hui-tile-card.port { --ha-tile-icon-border-radius: 50%; }
    /* Features style. Flat: the card's style does not show through the controls.
       Console: darker, recessed controls. Both set Home Assistant's control variables. */
    .frame[data-fs="flat"] hui-tile-card {
      --control-number-buttons-background-color: color-mix(in srgb, var(--disabled-color) 20%, var(--fm-backing, var(--card-background-color)));
      --control-number-buttons-background-opacity: 1;
      --control-select-background: color-mix(in srgb, var(--disabled-color) 20%, var(--fm-backing, var(--card-background-color)));
      --control-select-background-opacity: 1;
      --control-button-background-color: color-mix(in srgb, var(--disabled-color) 20%, var(--fm-backing, var(--card-background-color)));
      --control-button-background-opacity: 1;
      --control-slider-background: color-mix(in srgb, var(--disabled-color) 20%, var(--fm-backing, var(--card-background-color)));
      --control-slider-background-opacity: 1;
      --control-switch-background-opacity: 1;
    }
    .frame[data-fs="console"] hui-tile-card {
      --control-number-buttons-background-color: #1d1d1d; --control-number-buttons-background-opacity: 1; --control-number-buttons-focus-color: #2a2a2a;
      --control-select-background: #1d1d1d; --control-select-background-opacity: 1;
      --control-button-background-color: #262626; --control-button-background-opacity: 1;
      --control-slider-background: #000; --control-slider-background-opacity: .35;
    }
    .chevron {
      position: absolute; z-index: 3; right: 8px; width: 32px; height: 32px; padding: 0; border: 0; border-radius: 50%;
      display: grid; place-items: center; background: none; color: var(--secondary-text-color); cursor: pointer;
    }
    .chevron:hover { background: var(--secondary-background-color); }
    .chevron ha-svg-icon { transition: transform 150ms ease-in-out; }
    .chevron[aria-expanded="true"] ha-svg-icon { transform: rotate(180deg); }
    @media (prefers-reduced-motion: reduce) { .chevron ha-svg-icon { transition: none; } .clip canvas { display: none; } }
    /* The mode's letter on the icon's lower right */
    .mode {
      position: absolute; z-index: 3; width: 14px; height: 14px; margin: -7px 0 0 -7px; display: grid; place-items: center;
      pointer-events: none; font: 700 11px/1 var(--ha-font-family-body, inherit);
      filter: drop-shadow(0 0 1px var(--fm-halo, rgba(0, 0, 0, .9))) drop-shadow(0 0 2px var(--fm-halo, rgba(0, 0, 0, .6)));
    }
    .frame:not(.brand) .mode { --fm-halo: var(--ha-card-background, var(--card-background-color, #fff)); }
    .wind { position: absolute; z-index: 3; width: 80px; height: 80px; margin: -40px 0 0 -40px; overflow: visible; pointer-events: none; }
  `;
}
