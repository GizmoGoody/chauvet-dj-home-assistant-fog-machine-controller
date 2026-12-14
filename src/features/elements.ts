// The tile features. Each finds its entities on the same device as the tile's
// entity, so they also work in a plain tile card for the device's Status.
// Every control is Home Assistant's own: the core numeric-input, select-options
// and toggle features, embedded for the right entity, and Home Assistant's
// control buttons. Only the LEDs are drawn by the card.
import { css, html, LitElement, nothing, type CSSResultGroup, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { keyed } from "lit/directives/keyed.js";
import { CARD_TYPE, FEATURE_EDITOR_TYPE, ICON } from "../const";
import type { FeatureConfig, FeatureContext, HomeAssistant } from "../ha";
import { deviceOf, LED_COLORS, LED_NAMES, ledLevels, machineView, UNAVAILABLE, type MachineRole, type MachineView } from "../machine";
import { skinConsole } from "./console";
import { buttonShow, buttonsOf, controlsOf, featureType, ledsOf, numberStyle, selectStyle, type FeatureKind } from "./kinds";

// The Fog Machine card this feature sits in, if any (through shadow roots)
function cardOf(el: Element): (Element & { featuresStyle?: string }) | null {
  let node: Node | null = el;
  while (node) {
    if ((node as Element).localName === CARD_TYPE) return node as Element & { featuresStyle?: string };
    node = node.parentNode ?? (node as ShadowRoot).host ?? null;
  }
  return null;
}

const contexts = new Map<string, FeatureContext>();
// One context object per entity, so the embedded features are not redrawn for nothing
const contextFor = (entityId: string) => {
  let context = contexts.get(entityId);
  if (!context) contexts.set(entityId, (context = { entity_id: entityId }));
  return context;
};

export abstract class FogMachineFeature extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;
  @property({ attribute: false }) public context?: FeatureContext;
  @property({ attribute: false }) public color?: string;
  @state() protected _config?: FeatureConfig;

  protected abstract readonly kind: FeatureKind;
  private _key?: string;
  private _empty = false;

  static getConfigElement() {
    return document.createElement(FEATURE_EDITOR_TYPE);
  }

  public setConfig(config: FeatureConfig) {
    if (!config) throw new Error("Invalid configuration");
    this._config = config;
  }

  /** The entity roles this feature shows; it redraws only when one of them changes */
  protected abstract roles(): MachineRole[];

  protected get view(): MachineView {
    return machineView(this.hass!, deviceOf(this.hass, this.context?.entity_id));
  }

  protected override shouldUpdate(changed: PropertyValues<this>) {
    if (!this.hass || !this._config || !this.context) return false;
    if (changed.size > 1 || !changed.has("hass")) {
      this._key = undefined;
      return true;
    }
    const view = this.view;
    const key = JSON.stringify([view.zero, this.extraKey(view), this.roles().map((role) => {
      const s = view.roles[role] ? this.hass!.states[view.roles[role]!] : undefined;
      return s ? [s.state, s.attributes.options] : null;
    })]);
    if (key === this._key) return false;
    this._key = key;
    return true;
  }

  protected extraKey(_view: MachineView): unknown {
    return null;
  }

  protected override render() {
    const content = this.content(this.view);
    this._empty = content === nothing;
    return content;
  }

  protected abstract content(view: MachineView): unknown;

  // Where the card placed this feature: the full width, or its half. In a plain
  // tile card, Home Assistant's own layout applies unchanged.
  protected override updated() {
    // Console: Home Assistant's controls as raised keys. They draw after this
    // feature, so the style goes on again once they have.
    const consoleStyle = cardOf(this)?.featuresStyle === "console";
    const skin = () => this.isConnected && skinConsole(this.renderRoot as ShadowRoot, consoleStyle);
    skin();
    requestAnimationFrame(skin);
    setTimeout(skin, 250);
    const host = (this.getRootNode() as ShadowRoot | null)?.host as HTMLElement | undefined;
    if (!host || host.localName !== "hui-card-feature") return;
    host.style.display = this._empty ? "none" : "";
    const wide = this._config?._fm_wide;
    if (wide === undefined) return;
    host.style.gridColumn = wide ? "1 / -1" : "";
    host.style.setProperty("--feature-columns", wide ? "1" : "2");
  }

  /** A core Home Assistant feature, shown for one of the device's entities */
  protected core(entityId: string | undefined, feature: FeatureConfig) {
    if (!entityId || !this.hass?.states[entityId]) return nothing;
    return keyed(`${entityId}|${JSON.stringify(feature)}`, html`<hui-card-feature
      .hass=${this.hass} .context=${contextFor(entityId)} .feature=${feature} .color=${this.color}
      title=${this.hass.states[entityId].attributes.friendly_name ?? ""}></hui-card-feature>`);
  }

  static override styles: CSSResultGroup = css`
    :host { display: block; }
    .row { display: flex; gap: var(--feature-button-spacing, 12px); height: var(--feature-height, 42px); min-width: 0; }
    .row > * { flex: 1 1 0; min-width: 0; }
    hui-card-feature { display: block; }
  `;
}

// ---------------------------------------------------------------------------

class FogMachineLeds extends FogMachineFeature {
  protected readonly kind = "leds";
  private _ticker?: number;

  static getStubConfig() {
    return { type: featureType("leds") };
  }

  protected roles(): MachineRole[] {
    return ["status", "powered", "ready", "heater"];
  }

  // The controller's LED Test, brightness and trims
  protected override extraKey(view: MachineView) {
    return Object.values(view.controller).map((id) => `${this.hass!.states[id!]?.state}${this.hass!.states[id!]?.last_changed ?? ""}`);
  }

  protected content(view: MachineView) {
    const { level, unknown } = ledLevels(view);
    return html`<div class="leds">${ledsOf(this._config!).map((id) => html`<span class="led ${unknown[id] ? "unk" : ""}"
      data-led=${id} style="--c:${LED_COLORS[id]};--b:${level[id]}" title=${LED_NAMES[id]}><i></i></span>`)}</div>`;
  }

  // Blinks and LED Test run on the browser's clock between state changes
  protected override updated() {
    super.updated();
    const { animated } = ledLevels(this.view);
    if (animated && !this._ticker) {
      this._ticker = window.setInterval(() => {
        if (!this.isConnected || !this.hass) return;
        const { level, unknown } = ledLevels(this.view);
        this.renderRoot.querySelectorAll<HTMLElement>("[data-led]").forEach((el) => {
          const id = el.dataset.led as keyof typeof level;
          el.style.setProperty("--b", String(level[id]));
          el.classList.toggle("unk", Boolean(unknown[id]));
        });
      }, 125);
    } else if (!animated) this._stop();
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this._stop();
  }

  private _stop() {
    clearInterval(this._ticker);
    this._ticker = undefined;
  }

  static override styles = [FogMachineFeature.styles, css`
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
  `];
}

// Home Assistant's Toggle feature, for the device's Power switch (or the one the feature names)
class FogMachinePower extends FogMachineFeature {
  protected readonly kind = "power";

  static getStubConfig() {
    return { type: featureType("power") };
  }

  protected roles(): MachineRole[] {
    return ["power"];
  }

  protected content(view: MachineView) {
    return this.core(this._config!.entity || view.roles.power, { type: "toggle" });
  }
}

// Home Assistant's select-options feature (dropdown or buttons) for Mode or Output Method
class FogMachineMode extends FogMachineFeature {
  protected readonly kind: FeatureKind = "mode";
  protected readonly entityRole: MachineRole = "mode";

  static getStubConfig() {
    return { type: featureType("mode") };
  }

  protected roles(): MachineRole[] {
    return [this.entityRole];
  }

  protected content(view: MachineView) {
    return this.core(view.roles[this.entityRole], { type: "select-options", style: selectStyle(this._config!) });
  }
}

class FogMachineOutputMethod extends FogMachineMode {
  protected override readonly kind = "output-method";
  protected override readonly entityRole = "method";

  static override getStubConfig() {
    return { type: featureType("output-method") };
  }

  protected override roles(): MachineRole[] {
    return ["method", "zero"];
  }

  // Output Method does nothing without the Zero lead
  protected override content(view: MachineView) {
    return view.zero ? super.content(view) : nothing;
  }
}

// Home Assistant's numeric-input feature (buttons or slider)
class FogMachineOutput extends FogMachineFeature {
  protected readonly kind = "output";

  static getStubConfig() {
    return { type: featureType("output") };
  }

  protected roles(): MachineRole[] {
    return ["output", "zero"];
  }

  protected content(view: MachineView) {
    if (!view.zero) return nothing;
    return this.core(view.roles.output, { type: "numeric-input", style: numberStyle(this._config!, "output") });
  }
}

class FogMachineTimer extends FogMachineFeature {
  protected readonly kind = "timer";

  static getStubConfig() {
    return { type: featureType("timer") };
  }

  protected roles(): MachineRole[] {
    return ["duration", "interval"];
  }

  protected content(view: MachineView) {
    const parts = controlsOf(this._config!).map((c) =>
      this.core(view.roles[c as MachineRole], { type: "numeric-input", style: numberStyle(this._config!, c) }));
    return parts.length ? html`<div class="row">${parts}</div>` : nothing;
  }
}

class FogMachineManual extends FogMachineFeature {
  protected readonly kind = "manual";
  private _beat?: number;
  private _held?: HTMLElement;

  static getStubConfig() {
    return { type: featureType("manual") };
  }

  protected roles(): MachineRole[] {
    return ["burst", "deadman", "burst_duration"];
  }

  protected content(view: MachineView) {
    const config = this._config!;
    const show = buttonShow(config);
    const parts = controlsOf(config).map((c) => {
      if (c === "burst_duration") return this.core(view.roles.burst_duration, { type: "numeric-input", style: numberStyle(config, c) });
      const buttons = buttonsOf(config);
      if (!buttons.length) return nothing;
      return html`<ha-control-button-group>${buttons.map((b) => {
        const id = view.roles[b];
        const off = !id || this.hass!.states[id]?.state === UNAVAILABLE;
        const label = b === "burst" ? "Manual Burst" : "Manual Deadman (hold to fog)";
        return html`<ha-control-button .label=${label} title=${label} ?disabled=${off}
          @pointerdown=${(ev: PointerEvent) => this._down(ev, b, id)} @keydown=${(ev: KeyboardEvent) => this._keyDown(ev, b, id)}
          @keyup=${() => this._release()} @blur=${() => this._release()} @contextmenu=${(ev: Event) => ev.preventDefault()}>
          ${show.icons ? html`<ha-svg-icon .path=${b === "burst" ? ICON.weatherWindy : ICON.emoticonDead}></ha-svg-icon>` : nothing}
          ${show.labels ? html`<span>${b === "burst" ? "Burst" : "Deadman"}</span>` : nothing}
        </ha-control-button>`;
      })}</ha-control-button-group>`;
    }).filter((part) => part !== nothing);
    return parts.length ? html`<div class="row">${parts}</div>` : nothing;
  }

  private _press(id: string) {
    this.hass?.callService("button", "press", { entity_id: id })
      .catch((err) => console.error(`${CARD_TYPE}: button.press failed`, err));
  }

  // Burst fires as the key goes down. Deadman fogs only while held: each press
  // is a heartbeat the controller turns into 750 ms of fog, so letting go (or
  // losing the connection) stops the fog.
  private _down(ev: PointerEvent, which: "burst" | "deadman", id?: string) {
    if (!id) return;
    ev.preventDefault();
    const target = ev.currentTarget as HTMLElement;
    try { target.setPointerCapture(ev.pointerId); } catch { /* the button still gets its own up and cancel events */ }
    if (which === "burst") return this._press(id);
    this._hold(target, id);
    const up = () => {
      this._release();
      for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) target.removeEventListener(type, up);
    };
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) target.addEventListener(type, up);
  }

  private _keyDown(ev: KeyboardEvent, which: "burst" | "deadman", id?: string) {
    if (!id || (ev.key !== "Enter" && ev.key !== " ")) return;
    ev.preventDefault();
    if (which === "burst") {
      if (!ev.repeat) this._press(id);
    } else this._hold(ev.currentTarget as HTMLElement, id);
  }

  private _hold(target: HTMLElement, id: string) {
    if (this._beat) return;
    this._held = target;
    target.classList.add("held");
    this._press(id);
    this._beat = window.setInterval(() => this._press(id), 250);
  }

  private _release() {
    clearInterval(this._beat);
    this._beat = undefined;
    this._held?.classList.remove("held");
    this._held = undefined;
  }

  override disconnectedCallback() {
    super.disconnectedCallback();
    this._release();
  }

  static override styles = [FogMachineFeature.styles, css`
    ha-control-button-group { --control-button-group-spacing: var(--feature-button-spacing, 12px); --control-button-group-thickness: var(--feature-height, 42px); }
    ha-control-button { --control-button-border-radius: var(--feature-border-radius, 12px); touch-action: none; user-select: none; -webkit-user-select: none; }
    ha-control-button span { padding: 0 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    ha-control-button.held { --control-button-background-color: var(--feature-color); --control-button-background-opacity: 0.45; }
  `];
}

export const FEATURE_CLASSES: Record<FeatureKind, CustomElementConstructor> = {
  leds: FogMachineLeds,
  power: FogMachinePower,
  mode: FogMachineMode,
  manual: FogMachineManual,
  timer: FogMachineTimer,
  "output-method": FogMachineOutputMethod,
  output: FogMachineOutput,
};
