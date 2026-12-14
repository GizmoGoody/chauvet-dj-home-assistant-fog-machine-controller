import { describe, expect, it } from "vitest";
import { buttonShow, controlsOf, isWide, numberStyle, selectorShow } from "../../src/features/kinds";

describe("feature options", () => {
  it("Manual and Timer list their controls in order", () => {
    expect(controlsOf({ type: "custom:fog-machine-timer" })).toEqual(["duration", "interval"]);
    expect(controlsOf({ type: "custom:fog-machine-manual", controls: ["burst_duration", "nope"] })).toEqual(["burst_duration"]);
  });
  it("Burst and Deadman always show icons or labels", () => {
    expect(buttonShow({ type: "x", button_labels: false })).toEqual({ labels: false, icons: true });
  });
  it("selectors as buttons take the full width", () => {
    expect(isWide({ type: "custom:fog-machine-mode", style: "buttons" })).toBe(true);
    expect(isWide({ type: "custom:fog-machine-mode" })).toBe(false);
  });
  it("icons-only or dropdown selectors fit half the width", () => {
    expect(isWide({ type: "custom:fog-machine-mode", style: "buttons", icons: true, labels: false })).toBe(false);
    expect(isWide({ type: "custom:fog-machine-output-method", style: "buttons", icons: true })).toBe(true);
  });
  it("selector buttons always show icons or labels", () => {
    expect(selectorShow({ type: "x", labels: false })).toEqual({ labels: false, icons: true });
    expect(selectorShow({ type: "x" })).toEqual({ labels: true, icons: false });
  });
  it("numbers default to buttons", () => {
    expect(numberStyle({ type: "custom:fog-machine-output" }, "output")).toBe("buttons");
    expect(numberStyle({ type: "custom:fog-machine-output", style: "slider" }, "output")).toBe("slider");
  });
});
