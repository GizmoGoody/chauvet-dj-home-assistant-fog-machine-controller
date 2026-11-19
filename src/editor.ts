// The editor: a Device picker, the tile card's own editor, then the card's
// own Fog Machine panel (with Fog and Wind), laid out as Home Assistant lays
// out its own sections.
import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import { CARD_TYPE, ICON, TILE_EDITOR_TYPE } from "./const";
import { DEFAULTS, fogOf, inlineBlocked, own, OWN_KEYS, withExtras, type ExtrasMemo } from "./card";
import type { HomeAssistant, LovelaceCardConfig, LovelaceCardEditor } from "./ha";
import { fire, loadTileCard } from "./ha";
import { deviceOf, fogMachines, isFogMachine, machineRoles } from "./machine";
import { alignOf, caretOf, DEFAULT_RING_OPACITY, isEntityId, ringsOf, windReading, type Range, type WindConfig } from "./wind";

type Schema = Record<string, any>;
const TAP_NOTE = "A tap on the card shows or hides the features, in place of a Tap behavior. The other behaviors work as on a tile card.";
const INLINE_BLOCKED = "Always displayed at the bottom if the first feature shows button labels";

function adjustSchema(schema: Schema[]): Schema[] {
  const out: Schema[] = [];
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

function adjustFeaturesSchema(schema: Schema[], blocked: boolean): Schema[] {
  if (!blocked) return schema;
  return schema.map((item) => {
    if (Array.isArray(item.schema)) return { ...item, schema: adjustFeaturesSchema(item.schema, blocked) };
    if (item.name !== "features_position" || !item.selector?.select?.options) return item;
    return {
      ...item,
      selector: { select: { ...item.selector.select, options: item.selector.select.options.map((o: Schema) => (o.value === "inline" ? { ...o, disabled: true } : o)) } },
    };
  });
}

/**
 * The tile card's editor, adjusted: no Entity (the Device picker replaces it),
 * no Tap behavior (a tap shows or hides the features), and Icon tap behavior
 * defaulting to More info. It is the tile card's own editor class, so it keeps
 * every future change to it; if an update renames its form layout, the editor
 * still works and simply shows those options again.
 */
async function createTileEditor(): Promise<LovelaceCardEditor> {
  await loadTileCard();
  const original = await (customElements.get("hui-tile-card") as any).getConfigElement();
  if (!customElements.get(TILE_EDITOR_TYPE)) {
    const Base = customElements.get("hui-tile-card-editor") as any;
    if (!Base) return original;
    customElements.define(TILE_EDITOR_TYPE, class extends Base {
      constructor() {
        super();
        const schemaFn = this._schema;
        if (typeof schemaFn === "function") {
          let lastIn: unknown;
          let lastOut: unknown;
          this._schema = (...args: unknown[]) => {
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
          let lastIn: unknown;
          let lastBlocked: boolean | undefined;
          let lastOut: unknown;
          this._featuresSchema = (...args: unknown[]) => {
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
          this._computeHelperCallback = (schema: Schema) =>
            schema?.name === "features_position" && inlineBlocked(this._config?.features) ? INLINE_BLOCKED
              : schema?.name === "interactions" ? TAP_NOTE : helper(schema);
        }
      }
    } as CustomElementConstructor);
  }
  return document.createElement(TILE_EDITOR_TYPE) as LovelaceCardEditor;
}

const TRANSPARENT_COLOR = { ui_color: { extra_options: [{ value: "transparent", label: "Transparent" }] } };
const toggle = (name: string, label: string, helper?: string) => ({ name, label, ...(helper ? { helper } : {}), selector: { boolean: {} } });
const dropdown = (name: string, label: string, options: [string, string][]) =>
  ({ name, label, selector: { select: { mode: "dropdown", options: options.map(([value, text]) => ({ value, label: text })) } } });
const percent = (name: string, label: string) => ({ name, label, selector: { number: { min: 0, max: 100, step: 5, mode: "slider", unit_of_measurement: "%" } } });

// A number field. An entity in its place is set in YAML only: shown, disabled.
function numberSchema(name: string, label: string, value: unknown, direction: boolean, helper?: string): Schema {
  if (isEntityId(value)) return { name, label, helper: helper ? `${helper} Set in YAML.` : "Set in YAML.", disabled: true, selector: { text: {} } };
  return { name, label, ...(helper ? { helper } : {}), selector: { number: direction ? { mode: "box", min: -1, max: 360, step: 1 } : { mode: "box", min: 0, step: "any" } } };
}
// A typed number, or undefined. Directions run 0 to 359 and wrap (down from 0 is 359).
function toNumber(v: unknown, direction: boolean) {
  if (v === "" || v === null || v === undefined) return undefined;
  if (isEntityId(v)) return v;
  let n = Number(v);
  if (!Number.isFinite(n)) return undefined;
  if (direction) n = ((Math.round(n) % 360) + 360) % 360;
  return n;
}

export class FogMachineCardEditor extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @property({ attribute: false }) public lovelace?: unknown;
  @state() private _config?: LovelaceCardConfig;
  @state() private _error?: string;
  @state() private _tileEditor?: LovelaceCardEditor;
  private _memo: ExtrasMemo = {};
  private _loading?: Promise<void>;
  private _status?: string;

  public setConfig(config: LovelaceCardConfig) {
    this._config = config;
    this._setTileEditorConfig();
  }

  override connectedCallback() {
    super.connectedCallback();
    if (!customElements.get("ha-device-picker")) customElements.whenDefined("ha-device-picker").then(() => this.requestUpdate());
  }

  private get _deviceId() {
    return this._config?.entity ? deviceOf(this.hass, this._config.entity) : fogMachines(this.hass)[0];
  }

  private get _statusEntity() {
    return this._config?.entity || machineRoles(this.hass, this._deviceId).status;
  }

  protected override willUpdate() {
    if (!this.hass || !this._config) return;
    if (this._tileEditor) {
      const status = this._statusEntity;
      this._tileEditor.hass = status ? withExtras(this.hass, status, false, this._memo, this._config.wind) : this.hass;
      if (this.lovelace) this._tileEditor.lovelace = this.lovelace;
      if (status !== this._status) {
        this._status = status;
        this._setTileEditorConfig();
      }
    } else this._setTileEditorConfig();
  }

  // What the tile card's editor is given: the tile card's options, with the device's Status as its entity
  private _tileEditorConfig() {
    const tile: LovelaceCardConfig = { ...this._config!, type: "tile" };
    for (const key of OWN_KEYS) delete tile[key];
    delete tile.tap_action;
    const status = this._statusEntity;
    if (status) tile.entity = status;
    else delete tile.entity;
    if (inlineBlocked(this._config!.features)) tile.features_position = "bottom";
    return tile;
  }

  private async _setTileEditorConfig() {
    if (!this.hass || !this._config) return;
    if (!this._tileEditor) {
      this._loading ??= (async () => {
        const editor = await createTileEditor();
        editor.addEventListener("config-changed", (ev) => this._tileChanged(ev as CustomEvent));
        this._tileEditor = editor;
      })();
      await this._loading;
    }
    // The tile card's editor refuses an option it does not know. Say so, in
    // Home Assistant's words, rather than leave the editor empty.
    try {
      this._tileEditor!.setConfig(this._tileEditorConfig());
      this._error = undefined;
    } catch (err: any) {
      console.error(`${CARD_TYPE}: the tile card's editor refused this card`, err);
      this._error = `${err?.message ?? err}. Edit this card in the code editor.`;
    }
  }

  // The tile card's options changed: keep the card's own and pass the whole card on
  private _tileChanged(ev: CustomEvent) {
    ev.stopPropagation();
    const ownValues = Object.fromEntries(OWN_KEYS.filter((k) => k in this._config!).map((k) => [k, this._config![k]]));
    const next: LovelaceCardConfig = { ...ev.detail.config, ...ownValues, type: this._config!.type };
    const status = this._statusEntity;
    if (status) next.entity = status;
    delete next.tap_action;
    // Inline is kept while the first feature cannot use it, for when it can again
    if (inlineBlocked(next.features) && this._config!.features_position) next.features_position = this._config!.features_position;
    this._update(next);
    this._tileEditor!.setConfig(this._tileEditorConfig());
  }

  private _update(config: LovelaceCardConfig) {
    this._config = config;
    fire(this, "config-changed", { config });
  }

  private _deviceChanged(ev: CustomEvent) {
    ev.stopPropagation();
    const device = ev.detail.value || undefined;
    if (device === this._deviceId) return;
    // The card keeps the device's Status as its entity (readable, like a tile card's)
    const entity = device ? machineRoles(this.hass, device).status : undefined;
    const next = { ...this._config!, entity };
    if (!entity) delete next.entity;
    this._update(next);
    this._setTileEditorConfig();
  }

  private _mainSchema(): Schema[] {
    const fog = fogOf(this._config);
    return [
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
            percent("opacity", "Opacity"),
            dropdown("text", "Text", [["halo", "Halo"], ["color", "Color"]]),
            toggle("drift", "Drift", "Fog drifts according to the wind direction, speed and machine direction if configured."),
          ] : []),
        ],
      },
    ];
  }

  private _mainChanged(ev: CustomEvent) {
    ev.stopPropagation();
    const value = ev.detail.value;
    const next = { ...this._config! };
    for (const key of Object.keys(DEFAULTS)) if (key in value) next[key] = value[key];
    if (value.fog) next.fog = { ...fogOf(this._config), ...value.fog, opacity: Number(value.fog.opacity ?? 100) / 100 };
    this._update(next);
  }

  // ---- Wind: direction and speed entities, machine direction, caret colors, rings ----

  private get _wind(): WindConfig {
    return this._config?.wind && typeof this._config.wind === "object" ? this._config.wind : {};
  }

  private _setWind(changes: Partial<WindConfig>) {
    const wind: Record<string, unknown> = { ...this._wind, ...changes };
    for (const key of Object.keys(wind)) if (wind[key] === undefined || wind[key] === "") delete wind[key];
    const next: LovelaceCardConfig = { ...this._config!, wind };
    if (!Object.keys(wind).length) delete next.wind;
    this._update(next);
  }

  // Valid entities for a wind field: weather entities that report it, and
  // sensors of its device class (plus the one set now, so it still shows)
  private _windEntities(attribute: string, deviceClass: string, current?: string) {
    const ids = Object.values(this.hass!.states).filter((s) => {
      const domain = s.entity_id.split(".")[0];
      if (domain === "weather") return s.attributes[attribute] !== undefined;
      return domain === "sensor" && s.attributes.device_class === deviceClass;
    }).map((s) => s.entity_id);
    if (isEntityId(current) && !ids.includes(current)) ids.push(current);
    return ids.sort();
  }

  private _saveCaret(ranges: Range[], def = caretOf(this._wind).default) {
    const caret: Record<string, unknown> = {};
    if (def) caret.default = def;
    if (ranges.length) caret.ranges = ranges;
    this._setWind({ caret: Object.keys(caret).length ? caret : undefined });
  }

  private _saveRings(ranges: Range[], opacity = ringsOf(this._wind).opacity) {
    this._setWind({ rings: ranges.length || opacity !== undefined ? { ...(opacity !== undefined ? { opacity } : {}), ...(ranges.length ? { ranges } : {}) } : undefined });
  }

  // Rows of From, To and Color, as Home Assistant's features list: a drag handle, the fields, a delete button
  private _rangeRows(list: Range[], direction: boolean, save: (ranges: Range[]) => void) {
    const moved = (ev: CustomEvent) => {
      ev.stopPropagation();
      const { oldIndex, newIndex } = ev.detail;
      const next = [...list];
      next.splice(newIndex, 0, next.splice(oldIndex, 1)[0]);
      save(next);
    };
    return html`<ha-sortable handle-selector=".handle" @item-moved=${moved}><div>
      ${list.map((range, i) => html`<div class="range">
        <div class="handle"><ha-svg-icon .path=${ICON.drag}></ha-svg-icon></div>
        <ha-form .hass=${this.hass} .computeLabel=${(s: Schema) => s.label ?? s.name} .computeHelper=${(s: Schema) => s.helper}
          .schema=${[{ name: "", type: "grid", column_min_width: "80px", schema: [
            numberSchema("from", "From", range.from, direction),
            numberSchema("to", "To", range.to, direction),
            { name: "color", label: "Color", selector: TRANSPARENT_COLOR },
          ] }]}
          .data=${{ from: range.from, to: range.to, color: range.color ?? "" }}
          @value-changed=${(ev: CustomEvent) => {
            ev.stopPropagation();
            const value = ev.detail.value;
            const next = list.map((item) => ({ ...item }));
            for (const key of ["from", "to"] as const) {
              const n = toNumber(value[key], direction);
              if (n === undefined) delete next[i][key];
              else next[i][key] = n;
            }
            if (value.color) next[i].color = value.color;
            else delete next[i].color;
            save(next);
          }}></ha-form>
        <ha-icon-button class="remove-icon" .label=${"Delete"} .path=${ICON.delete} @click=${() => save(list.filter((_, j) => j !== i))}></ha-icon-button>
      </div>`)}
    </div></ha-sortable>`;
  }

  private _addButton(text: string, add: () => void) {
    return html`<ha-button appearance="filled" size="s" @click=${add}><ha-svg-icon slot="start" .path=${ICON.plus}></ha-svg-icon>${text}</ha-button>`;
  }

  private _renderWind() {
    const hass = this.hass!;
    const wind = this._wind;
    const caret = caretOf(wind);
    const rings = ringsOf(wind);
    const unit = windReading(hass, wind.speed, "speed").unit ?? hass.config?.unit_system?.wind_speed;
    const form = (schema: Schema[], data: Record<string, unknown>, changed: (value: any) => void) => html`<ha-form .hass=${hass}
      .schema=${schema} .data=${data} .computeLabel=${(s: Schema) => s.label ?? s.name} .computeHelper=${(s: Schema) => s.helper}
      @value-changed=${(ev: CustomEvent) => { ev.stopPropagation(); changed(ev.detail.value); }}></ha-form>`;
    return html`
      ${form([
        { name: "direction", label: "Wind direction", helper: "The weather or sensor entity used for wind direction.",
          selector: { entity: { include_entities: this._windEntities("wind_bearing", "wind_direction", wind.direction) } } },
        { name: "speed", label: "Wind speed", helper: `The weather or sensor entity used for wind speed. Units follow your Home Assistant settings${unit ? ` (currently ${unit})` : ""}.`,
          selector: { entity: { include_entities: this._windEntities("wind_speed", "wind_speed", wind.speed) } } },
        numberSchema("machine", "Machine direction", wind.machine, true, "The compass direction the fog machine is pointed, in degrees true (0 to 359)."),
        { name: "align", label: "Align", helper: "Card: the fog's direction is to the right. True north: north is up.",
          selector: { select: { mode: "dropdown", options: [{ value: "card", label: "Card" }, { value: "north", label: "True north" }] } } },
      ], { direction: wind.direction ?? "", speed: wind.speed ?? "", machine: wind.machine, align: alignOf(wind) }, (value) =>
        this._setWind({ direction: value.direction || undefined, speed: value.speed || undefined, machine: toNumber(value.machine, true), align: value.align === "north" ? "north" : undefined }))}

      <div class="heading">Caret colors</div>
      <p class="info">The caret takes the color of the range the wind speed falls in, otherwise the default color. From and To are inclusive; where ranges overlap, the later one wins. Leave From or To empty for no limit. From and To can be input_number or number entities in YAML.</p>
      ${form([{ name: "default", label: "Default color", selector: TRANSPARENT_COLOR }], { default: caret.default ?? "" },
        (value) => this._saveCaret(caret.ranges, value.default || undefined))}
      <div class="list">${this._rangeRows(caret.ranges, false, (ranges) => this._saveCaret(ranges))}</div>
      ${this._addButton("Add caret color", () => this._saveCaret([...caret.ranges, { color: "green" }]))}

      <div class="heading">Rings</div>
      <p class="info">Arcs around the icon for wind directions. From and To in degrees (0 to 359, inclusive); they can be input_number or number entities in YAML.</p>
      ${this._rangeRows(rings.ranges, true, (ranges) => this._saveRings(ranges))}
      ${this._addButton("Add ring", () => this._saveRings([...rings.ranges, { from: 0, to: 90, color: "green" }]))}
      <div class="after">${form([percent("opacity", "Ring opacity")],
        { opacity: Math.round((Number.isFinite(Number(rings.opacity)) ? Number(rings.opacity) : DEFAULT_RING_OPACITY) * 100) },
        (value) => this._saveRings(rings.ranges, Number.isFinite(Number(value.opacity)) ? Number(value.opacity) / 100 : undefined))}</div>`;
  }

  protected override render() {
    if (!this.hass || !this._config) return nothing;
    const fog = fogOf(this._config);
    return html`
      <ha-device-picker class="device" .hass=${this.hass} .label=${"Device"} .value=${this._deviceId ?? ""}
        .deviceFilter=${(d: { id: string }) => isFogMachine(this.hass, d.id)}
        @value-changed=${this._deviceChanged}></ha-device-picker>
      ${customElements.get("ha-device-picker") ? nothing
        // Home Assistant loads its device picker with the device selector
        : html`<ha-selector hidden .hass=${this.hass} .selector=${{ device: {} }}></ha-selector>`}
      ${this._error ? html`<ha-alert alert-type="error">${this._error}</ha-alert>` : nothing}
      <div ?hidden=${Boolean(this._error)}>${this._tileEditor ?? nothing}</div>
      <ha-expansion-panel outlined expanded class="machine">
        <ha-svg-icon slot="leading-icon" .path=${ICON.dotsCircle}></ha-svg-icon>
        <div slot="header" role="heading" aria-level="3">Fog Machine</div>
        <div class="content">
          <ha-form .hass=${this.hass} .schema=${this._mainSchema()}
            .data=${{ ...own(this._config), fog: { ...fog, opacity: Math.round(Number(fog.opacity) * 100) } }}
            .computeLabel=${(s: Schema) => s.label ?? s.title ?? s.name} .computeHelper=${(s: Schema) => s.helper}
            @value-changed=${this._mainChanged}></ha-form>
          <ha-expansion-panel outlined class="wind-panel">
            <ha-svg-icon slot="leading-icon" .path=${ICON.weatherWindy}></ha-svg-icon>
            <div slot="header" role="heading" aria-level="4">Wind</div>
            <div class="content">${this._renderWind()}</div>
          </ha-expansion-panel>
        </div>
      </ha-expansion-panel>`;
  }

  static override styles = css`
    :host { display: block; }
    [hidden] { display: none !important; }
    .device { display: block; margin-bottom: 24px; }
    ha-alert { display: block; margin-bottom: 24px; }
    ha-form { display: block; }
    ha-expansion-panel {
      display: block; --expansion-panel-content-padding: 0;
      border-radius: var(--ha-border-radius-md); --ha-card-border-radius: var(--ha-border-radius-md);
    }
    .machine, .wind-panel { margin-top: 24px; }
    ha-expansion-panel > ha-svg-icon { color: var(--secondary-text-color); }
    .content { padding: 12px; }
    .heading { margin: 24px 0 8px; }
    .info { color: var(--secondary-text-color); margin-top: 0; margin-bottom: 8px; }
    .list { margin-top: 8px; }
    .range { display: flex; align-items: center; }
    .range .handle { cursor: grab; padding-inline-end: var(--ha-space-2); direction: var(--direction); }
    .range .handle > * { pointer-events: none; }
    .range ha-svg-icon { color: var(--secondary-text-color); }
    .range ha-form { flex-grow: 1; padding: 4px 0; }
    .remove-icon { --ha-icon-button-size: var(--ha-space-9); color: var(--secondary-text-color); }
    ha-button { display: inline-block; align-self: flex-start; margin-top: var(--ha-space-2); }
    .after { margin-top: 24px; }
  `;
}
