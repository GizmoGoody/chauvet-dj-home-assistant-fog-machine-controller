// The card's tile features, their options and their defaults.
import { FEATURE_PREFIX } from "../const";
import type { FeatureConfig } from "../ha";
import { LED_IDS, type LedId } from "../machine";

export const FEATURES = {
  leds: "Fog Machine LEDs",
  power: "Fog Machine power",
  mode: "Fog Machine mode",
  manual: "Fog Machine manual",
  timer: "Fog Machine timer",
  "output-method": "Fog Machine output method",
  output: "Fog Machine output",
} as const;
export type FeatureKind = keyof typeof FEATURES;

export const featureTag = (kind: FeatureKind) => `${FEATURE_PREFIX}${kind}`;
export const featureType = (kind: FeatureKind) => `custom:${featureTag(kind)}`;
export const kindOf = (feature: FeatureConfig | undefined) =>
  String(feature?.type ?? "").replace(`custom:${FEATURE_PREFIX}`, "") as FeatureKind;
export const isOurs = (feature: FeatureConfig | undefined) =>
  String(feature?.type ?? "").startsWith(`custom:${FEATURE_PREFIX}`) && kindOf(feature) in FEATURES;

// Manual and Timer hold more than one control; the card gives each its own place
export const CONTROLS: Partial<Record<FeatureKind, string[]>> = { manual: ["buttons", "burst_duration"], timer: ["duration", "interval"] };
export const CONTROL_NAMES: Record<string, string> = {
  buttons: "Burst and Deadman", burst_duration: "Burst Duration", duration: "Duration", interval: "Interval",
};

export const ledsOf = (f: FeatureConfig): LedId[] =>
  Array.isArray(f.leds) ? f.leds.filter((id: LedId) => LED_IDS.includes(id)) : [...LED_IDS];
export const controlsOf = (f: FeatureConfig): string[] => {
  const all = CONTROLS[kindOf(f)] ?? [];
  return Array.isArray(f.controls) ? f.controls.filter((c: string) => all.includes(c)) : all;
};
export const buttonsOf = (f: FeatureConfig): ("burst" | "deadman")[] =>
  Array.isArray(f.buttons) ? f.buttons.filter((b: string) => b === "burst" || b === "deadman") : ["burst", "deadman"];
// Icons and/or labels on Burst and Deadman: at least one; labels by default
export const buttonShow = (f: FeatureConfig) => {
  const labels = f.button_labels !== false;
  return { labels, icons: f.button_icons === true || !labels };
};
// Icons and/or labels on Mode and Output Method buttons: at least one; labels by default
export const selectorShow = (f: FeatureConfig) => {
  const labels = f.labels !== false;
  return { labels, icons: f.icons === true || !labels };
};
// Home Assistant's numeric-input styles
export const numberStyle = (f: FeatureConfig, control: string): "slider" | "buttons" =>
  (f.styles?.[control] ?? (control === "output" ? f.style : undefined)) === "slider" ? "slider" : "buttons";
// Home Assistant's select-options styles
export const selectStyle = (f: FeatureConfig): "dropdown" | "buttons" => (f.style === "buttons" ? "buttons" : "dropdown");

// Selector buttons with labels need the full width; everything else fits half
export const isWide = (f: FeatureConfig) => {
  const kind = kindOf(f);
  return (kind === "mode" || kind === "output-method") && selectStyle(f) === "buttons" && selectorShow(f).labels;
};
