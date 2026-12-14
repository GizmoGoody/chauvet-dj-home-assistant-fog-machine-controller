// The feature editors, shown on Home Assistant's feature editor page.
import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
import type { FeatureConfig, FeatureContext, HomeAssistant } from "../ha";
import { fire } from "../ha";
import { deviceOf, LED_IDS, LED_NAMES, machineRoles, machineView } from "../machine";
import { buttonShow, buttonsOf, CONTROL_NAMES, CONTROLS, controlsOf, kindOf, ledsOf, numberStyle, selectorShow, selectStyle } from "./kinds";

type Schema = Record<string, any>;
const chips = (options: [string, string][]) =>
  ({ select: { multiple: true, reorder: true, mode: "dropdown", options: options.map(([value, label]) => ({ value, label })) } });
// Home Assistant's own Numeric input and Select options style choices
const NUMBER_STYLE = {
  select: {
    mode: "box",
    options: [["slider", "Slider"], ["buttons", "Buttons"]].map(([value, label]) => ({
      value, label,
      image: { src: `/static/images/form/feature_style_${value}.svg`, src_dark: `/static/images/form/feature_style_${value}_dark.svg`, flip_rtl: true },
    })),
  },
};
const SELECT_STYLE = { select: { mode: "list", options: [{ value: "dropdown", label: "Dropdown" }, { value: "buttons", label: "Buttons" }] } };

export class FogMachineFeatureEditor extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @property({ attribute: false }) public context?: FeatureContext;
  @state() private _config?: FeatureConfig;

  public setConfig(config: FeatureConfig) {
    this._config = config;
  }

  private _schema(): { schema: Schema[]; data: Record<string, unknown> } {
    const f = this._config ?? { type: "" };
    const kind = kindOf(f);
    const data: Record<string, unknown> = { ...f };
    let schema: Schema[] = [];
    if (kind === "leds") {
      schema = [{ name: "leds", label: "LEDs", selector: chips(LED_IDS.map((id) => [id, LED_NAMES[id]])) }];
      data.leds = ledsOf(f);
    } else if (kind === "power") {
      schema = [{ name: "entity", label: "Entity", selector: { entity: { filter: { domain: "switch" } } } }];
      data.entity = f.entity ?? machineRoles(this.hass, deviceOf(this.hass, this.context?.entity_id)).power ?? "";
    } else if (kind === "mode" || kind === "output-method") {
      schema = [{ name: "style", label: "Style", selector: SELECT_STYLE }];
      data.style = selectStyle(f);
      if (data.style === "buttons") {
        const show = selectorShow(f);
        schema.push({ type: "grid", name: "", schema: [{ name: "icons", label: "Icons", selector: { boolean: {} } }, { name: "labels", label: "Labels", selector: { boolean: {} } }] });
        Object.assign(data, { icons: show.icons, labels: show.labels });
      }
    } else if (kind === "output") {
      schema = [{ name: "style", label: "Style", selector: NUMBER_STYLE }];
      data.style = numberStyle(f, "output");
    } else if (kind === "manual" || kind === "timer") {
      const controls = controlsOf(f);
      schema = [{ name: "controls", label: "Controls", selector: chips(CONTROLS[kind]!.map((c) => [c, CONTROL_NAMES[c]])) }];
      data.controls = controls;
      if (kind === "manual" && controls.includes("buttons")) {
        const show = buttonShow(f);
        schema.push(
          { name: "buttons", label: "Buttons", selector: chips([["burst", "Burst"], ["deadman", "Deadman"]]) },
          { type: "grid", name: "", schema: [{ name: "button_icons", label: "Icons", selector: { boolean: {} } }, { name: "button_labels", label: "Labels", selector: { boolean: {} } }] },
        );
        Object.assign(data, { buttons: buttonsOf(f), button_icons: show.icons, button_labels: show.labels });
      }
      for (const c of controls) {
        if (c === "buttons") continue;
        schema.push({ name: `${c}_style`, label: `${CONTROL_NAMES[c]} style`, selector: NUMBER_STYLE });
        data[`${c}_style`] = numberStyle(f, c);
      }
    }
    return { schema, data };
  }

  protected override render() {
    if (!this.hass || !this._config) return nothing;
    const { schema, data } = this._schema();
    const kind = kindOf(this._config);
    const view = machineView(this.hass, deviceOf(this.hass, this.context?.entity_id));
    const z = view.zeroReading;
    // Why Output Method and Output are not on the card
    const zeroNote = (kind === "output" || kind === "output-method") && view.available && !view.zero
      ? `Output Method and Output need the Zero lead. They show while Zero is Connected. ${
        z.now === "off" ? "Zero Disconnected." : "Zero has no reading yet (it reads 5 s after the machine turns on)."}`
      : "";
    return html`
      ${zeroNote ? html`<ha-alert alert-type="info">${zeroNote}</ha-alert>` : nothing}
      <ha-form .hass=${this.hass} .schema=${schema} .data=${data}
        .computeLabel=${(s: Schema) => s.label ?? s.name} @value-changed=${this._changed}></ha-form>`;
  }

  private _changed(ev: CustomEvent) {
    ev.stopPropagation();
    const value = ev.detail.value;
    const f: FeatureConfig = { ...this._config! };
    const kind = kindOf(f);
    if (kind === "leds") f.leds = value.leds ?? [];
    else if (kind === "power") {
      if (value.entity) f.entity = value.entity;
      else delete f.entity;
    } else if (kind === "mode" || kind === "output-method") {
      f.style = value.style;
      // Icons, Labels, or both: never neither
      if (value.style === "buttons" && (value.icons || value.labels) && ("icons" in value || "labels" in value)) {
        f.icons = value.icons;
        f.labels = value.labels;
      }
    } else if (kind === "output") f.style = value.style;
    else {
      f.controls = value.controls ?? [];
      if (kind === "manual" && "buttons" in value) {
        f.buttons = value.buttons ?? [];
        // Icons, Labels, or both: never neither
        if (value.button_icons || value.button_labels) {
          f.button_icons = value.button_icons;
          f.button_labels = value.button_labels;
        }
      }
      const styles = { ...(f.styles ?? {}) };
      for (const c of CONTROLS[kind] ?? []) if (`${c}_style` in value) styles[c] = value[`${c}_style`];
      if (Object.keys(styles).length) f.styles = styles;
    }
    this._config = f;
    fire(this, "config-changed", { config: f });
  }

  static override styles = css`
    :host { display: block; }
    ha-alert { display: block; margin-bottom: 16px; }
  `;
}
