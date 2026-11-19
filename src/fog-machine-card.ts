/**
 * Fog Machine card for Home Assistant, for the Fog Machine Controller
 * (https://github.com/GizmoGoody/chauvet-dj-home-assistant-fog-machine-controller).
 *
 * Source layout:
 *   card.ts               the card: Home Assistant's tile card, wrapped
 *   editor.ts             the card editor: Device, the tile card's own editor, Fog Machine
 *   features/elements.ts  the tile features (Home Assistant's own controls, plus the LEDs)
 *   features/editor.ts    the feature editors
 *   features/kinds.ts     the features' names, options and defaults
 *   machine.ts            the device's entities and the machine's state
 *   fog.ts, wind.ts       the fog effect and the wind on the icon
 *
 * To add a feature: add it to FEATURES in features/kinds.ts, its class to
 * FEATURE_CLASSES in features/elements.ts, and its options to features/editor.ts.
 *
 * Copyright (c) 2026 GizmoGoody (https://github.com/GizmoGoody)
 * PolyForm Noncommercial 1.0.0 (see LICENSES/PolyForm-Noncommercial-1.0.0.md)
 */
import { FogMachineCard } from "./card";
import { CARD_NAME, CARD_TYPE, DOCS_URL, EDITOR_TYPE, FEATURE_EDITOR_TYPE, VERSION } from "./const";
import { FogMachineCardEditor } from "./editor";
import { FogMachineFeatureEditor } from "./features/editor";
import { FEATURE_CLASSES } from "./features/elements";
import { FEATURES, featureTag, type FeatureKind } from "./features/kinds";
import type { FeatureContext, HomeAssistant } from "./ha";
import { deviceOf, isFogMachine, machineRoles, machineView } from "./machine";

const define = (name: string, cls: CustomElementConstructor) => {
  if (!customElements.get(name)) customElements.define(name, cls);
};

if (!customElements.get(CARD_TYPE)) {
  for (const [kind, cls] of Object.entries(FEATURE_CLASSES)) define(featureTag(kind as FeatureKind), cls);
  define(FEATURE_EDITOR_TYPE, FogMachineFeatureEditor);
  define(CARD_TYPE, FogMachineCard);
  define(EDITOR_TYPE, FogMachineCardEditor);

  // Offered for the Status entity of a Fog Machine device
  const supported = (hass: HomeAssistant, context: FeatureContext) => {
    const device = deviceOf(hass, context?.entity_id);
    return Boolean(device) && machineRoles(hass, device).status === context.entity_id && isFogMachine(hass, device);
  };
  // Output Method and Output need the Zero lead
  const needsZero = (hass: HomeAssistant, context: FeatureContext) =>
    supported(hass, context) && machineView(hass, deviceOf(hass, context.entity_id)).zero;
  window.customCardFeatures = window.customCardFeatures || [];
  window.customCardFeatures.push(...(Object.entries(FEATURES) as [FeatureKind, string][]).map(([kind, name]) => ({
    type: featureTag(kind), name, configurable: true,
    isSupported: kind === "output" || kind === "output-method" ? needsZero : supported,
  })));

  window.customCards = window.customCards || [];
  window.customCards.push({
    type: CARD_TYPE,
    name: CARD_NAME,
    description: "A tile card for the Fog Machine Controller: LEDs, controls and a fog effect.",
    preview: true,
    documentationURL: DOCS_URL,
  });
  console.info(`%c FOG MACHINE CARD %c ${VERSION}${CARD_TYPE.endsWith("-next") ? " next" : ""} `,
    "color: #fff; background: #555; font-weight: bold", "color: #fff; background: #3d7bff");
}
