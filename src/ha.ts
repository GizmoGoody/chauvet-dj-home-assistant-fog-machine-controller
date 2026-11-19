// The parts of Home Assistant's frontend the card uses. Home Assistant does not
// publish its frontend types as a package, so these are written to match it.

export interface HassEntity {
  entity_id: string;
  state: string;
  attributes: Record<string, any>;
  last_changed: string;
  last_updated: string;
}

export interface EntityRegistryDisplayEntry {
  entity_id: string;
  device_id?: string;
  platform?: string;
  name?: string;
}

export interface DeviceRegistryEntry {
  id: string;
  name?: string | null;
  name_by_user?: string | null;
  via_device_id?: string | null;
  model?: string | null;
}

export interface HomeAssistant {
  states: Record<string, HassEntity>;
  entities: Record<string, EntityRegistryDisplayEntry>;
  devices: Record<string, DeviceRegistryEntry>;
  themes?: { darkMode?: boolean };
  config?: { unit_system?: Record<string, string> };
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  callWS<T>(message: Record<string, unknown>): Promise<T>;
  formatEntityState?(stateObj: HassEntity, state?: string): string;
  formatEntityAttributeName?(stateObj: HassEntity, attribute: string): string;
}

export interface LovelaceCardConfig {
  type: string;
  [key: string]: any;
}

export interface FeatureConfig {
  type: string;
  [key: string]: any;
}

export interface FeatureContext {
  entity_id?: string;
}

export interface LovelaceCard extends HTMLElement {
  hass?: HomeAssistant;
  preview?: boolean;
  layout?: string;
  setConfig(config: LovelaceCardConfig): void;
  getGridOptions?(): Record<string, unknown>;
  updateComplete?: Promise<boolean>;
}

export interface LovelaceCardEditor extends HTMLElement {
  hass?: HomeAssistant;
  lovelace?: unknown;
  setConfig(config: LovelaceCardConfig): void;
}

declare global {
  interface Window {
    loadCardHelpers?: () => Promise<{ createCardElement(config: LovelaceCardConfig): LovelaceCard }>;
    customCards?: Array<Record<string, unknown>>;
    customCardFeatures?: Array<Record<string, unknown>>;
  }
}

export const fire = (node: EventTarget, type: string, detail?: unknown) =>
  node.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));

/**
 * The tile card is loaded on demand by Home Assistant. Asking the card helpers
 * for a tile card loads it, and with it hui-card-feature and every core feature.
 */
let tileLoading: Promise<void> | undefined;
export function loadTileCard(): Promise<void> {
  if (customElements.get("hui-tile-card")) return Promise.resolve();
  tileLoading ??= (async () => {
    const helpers = await window.loadCardHelpers?.();
    helpers?.createCardElement({ type: "tile", entity: "sensor.fog_machine_status" });
    await customElements.whenDefined("hui-tile-card");
  })();
  return tileLoading;
}
