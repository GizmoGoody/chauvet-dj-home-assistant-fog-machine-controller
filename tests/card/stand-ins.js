// Minimal stand-ins for the Home Assistant parts the card touches (structure and slot names as in HA)
window.makeHass = (over = {}) => {
  const dev = "dev_fog", ctl = "dev_ctl";
  const S = (id, state, attributes = {}) => [id, { entity_id: id, state, attributes, last_changed: over.lc?.[id] ?? new Date().toISOString() }];
  const states = Object.fromEntries([
    S("weather.home", "sunny", { wind_bearing: 180, wind_speed: 7, wind_speed_unit: "mph" }),
    S("sensor.fog_machine_status", over.status ?? "Ready", { friendly_name: "Fog Machine Status" }),
    S("select.fog_machine_mode", over.mode ?? "Manual", { options: ["Manual", "Timer", "Continuous"] }),
    S("select.fog_machine_output_method", "Volumetric", { options: ["Volumetric", "Stroke", "Phase"] }),
    S("number.fog_machine_output", "100", { min: 10, max: 100, step: 5, unit_of_measurement: "%" }),
    S("number.fog_machine_timer_duration", "1.0", { min: 0.5, max: 15, step: 0.5, unit_of_measurement: "s" }),
    S("number.fog_machine_timer_interval", "180", { min: 10, max: 300, step: 5, unit_of_measurement: "s" }),
    S("number.fog_machine_manual_burst_duration", "3.0", { min: 0.5, max: 15, step: 0.5, unit_of_measurement: "s" }),
    S("button.fog_machine_manual_burst", "unknown"),
    S("button.fog_machine_manual_deadman_heartbeat", "unknown"),
    S("binary_sensor.fog_machine_powered", over.powered ?? "on"),
    S("binary_sensor.fog_machine_ready", over.ready ?? "on"),
    S("binary_sensor.fog_machine_heater", over.heater ?? "off"),
    S("binary_sensor.fog_machine_zero_cross_signal", over.zero ?? "on"),
    ...(over.noPower ? [] : [S("switch.fog_machine_power", over.power ?? "off", { friendly_name: "Fog Machine Power" })]),
    S("sensor.fog_machine_controller_wifi_signal", "-58", { unit_of_measurement: "dBm" }),
    S("select.fog_machine_controller_led_test", "Off", { options: ["Off", "All On"] }),
    S("number.fog_machine_controller_led_brightness", "100"),
    ...["red","green","blue","white","yellow"].map((c) => S(`number.fog_machine_controller_led_trim_${c}`, "100")),
  ]);
  const entities = Object.fromEntries(Object.keys(states).map((id) => [id, { entity_id: id, device_id: id.includes("controller") ? ctl : dev }]));
  const hass = {
    states, entities,
    devices: { [dev]: { id: dev, name: "Fog Machine", via_device_id: ctl }, [ctl]: { id: ctl, name: "Fog Machine Controller" } },
    themes: { darkMode: true },
    calls: [],
    callService(domain, service, data) { hass.calls.push({ domain, service, data }); return Promise.resolve(); },
    formatEntityName: () => "Fog Machine",
    ws: [],
    callWS(msg) { hass.ws.push(msg); return new Promise((r) => setTimeout(() => r({ [msg.entity_ids[0]]: (over.zeroHistory ?? []).map((v) => ({ s: v, lu: 1 })) }), 50)); },
  };
  return hass;
};

class Base extends HTMLElement { constructor() { super(); this.attachShadow({ mode: "open" }); } }
customElements.define("ha-tile-container", class extends Base {
  constructor() { super(); this.shadowRoot.innerHTML = `<style>.container{display:flex;flex-direction:column}.row{display:flex}.content{display:flex;align-items:center;gap:10px;padding:0 10px;min-height:56px;flex:1;min-width:0}
    ::slotted([slot=features-inline]){width:calc(50% - 12px);flex:none;padding:0 12px 0 0}::slotted([slot=features]){padding:0 12px 12px}</style>
    <div class="container"><div class="row"><div class="content"><slot name="icon"></slot><slot name="info"></slot></div><slot name="features-inline"></slot></div><slot name="features"></slot></div>`; }
});
customElements.define("ha-tile-icon", class extends Base { constructor() { super(); this.shadowRoot.innerHTML = `<div style="width:36px;height:36px;border-radius:50%;background:color-mix(in srgb,var(--tile-color) 20%,transparent)"></div>`; } });
customElements.define("ha-tile-info", class extends Base { constructor() { super(); this.shadowRoot.innerHTML = `<div><slot name="primary"></slot><br><slot name="secondary"></slot></div>`; } });
customElements.define("hui-card-feature", class extends Base {
  set feature(f) { this._f = f; }
  render(hass, context) {
    if (!this._el) { this._el = document.createElement(this._f.type.replace("custom:", "")); this._el.setConfig(this._f); this.shadowRoot.append(this._el); }
    this._el.hass = hass; this._el.context = context;
  }
});
customElements.define("hui-card-features", class extends Base {
  constructor() { super(); this.shadowRoot.innerHTML = `<style>:host{display:grid;gap:12px;--feature-height:42px;--feature-border-radius:12px;--feature-color:var(--tile-color)}</style>`; }
  set features(list) { this._list = list; this.shadowRoot.querySelectorAll("hui-card-feature").forEach((e) => e.remove());
    this._items = list.map((f) => { const e = document.createElement("hui-card-feature"); e.feature = f; this.shadowRoot.append(e); return e; }); }
  set columns(n) { this.style.gridTemplateColumns = `repeat(${n || 1}, minmax(0,1fr))`; }
  update(hass, context) { this._items.forEach((e) => e.render(hass, context)); }
});
customElements.define("hui-tile-card", class extends Base {
  setConfig(c) { this.config = c; this._render(); }
  set hass(h) { this._hass = h; this._render(); }
  get updateComplete() { return Promise.resolve(true); }
  _render() {
    if (!this.config || !this._hass) return;
    const c = this.config, s = this._hass.states[c.entity];
    if (!this._built) {
      this._built = true;
      this.shadowRoot.innerHTML = `<style>:host{display:block}</style><div class="card" style="--tile-color:var(--blue-color,#2196f3)"><ha-tile-container><ha-tile-icon slot="icon"></ha-tile-icon><ha-tile-info slot="info"><span slot="primary" class="primary"></span><span slot="secondary"></span></ha-tile-info></ha-tile-container></div>`;
      this.shadowRoot.querySelector(".background")?.remove();
      this.shadowRoot.querySelector(".card").addEventListener("click", (ev) => {
        if (ev.composedPath().some((n) => n.localName === "hui-card-features" || n.localName === "ha-tile-icon")) return;
        this.dispatchEvent(new CustomEvent("ll-custom", { detail: c.tap_action, bubbles: true, composed: true }));
      });
    }
    const cont = this.shadowRoot.querySelector("ha-tile-container");
    cont.querySelectorAll("hui-card-features").forEach((e) => e.remove());
    this.shadowRoot.querySelector(".card").style.setProperty("--tile-color", c.color || "grey");
    this.shadowRoot.querySelector(".primary").textContent = typeof c.name === "string" ? c.name : "Fog Machine";
    this.shadowRoot.querySelector('[slot="secondary"]').textContent = s?.state;
    const inl = c.features_position === "inline" ? c.features.slice(0, 1) : [];
    const below = c.features_position === "inline" ? c.features.slice(1) : c.features;
    const ctx = { entity_id: c.entity };
    if (inl.length) { const e = document.createElement("hui-card-features"); e.slot = "features-inline"; e.features = inl; cont.append(e); e.update(this._hass, ctx); }
    if (below.length) { const e = document.createElement("hui-card-features"); e.slot = "features"; e.features = below; e.columns = inl.length ? Math.min(below.length, 2) : 1; cont.append(e); e.update(this._hass, ctx); }
  }
});
