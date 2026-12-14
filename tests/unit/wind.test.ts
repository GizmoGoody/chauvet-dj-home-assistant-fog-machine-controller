import { describe, expect, it } from "vitest";
import { windView, type WindConfig } from "../../src/wind";
import { makeHass } from "./hass";

const hass = makeHass({ "weather.home": "sunny" }, { "weather.home": { wind_bearing: 180, wind_speed: 7, wind_speed_unit: "mph" } });
const wind = (extra: Partial<WindConfig> = {}): WindConfig => ({ direction: "weather.home", speed: "weather.home", machine: 90, ...extra });

describe("wind", () => {
  it("where ranges overlap, the later one wins", () => {
    const view = windView(hass, wind({ caret: { ranges: [{ from: 0, to: 10, color: "green" }, { from: 5, to: 10, color: "yellow" }] } }));
    expect(view?.caret?.color).toBe("var(--yellow-color)");
  });
  it("uses the default color outside every range, and no caret without either", () => {
    expect(windView(hass, wind({ caret: { default: "red", ranges: [{ from: 20, color: "green" }] } }))?.caret?.color).toBe("var(--red-color)");
    expect(windView(hass, wind())?.caret).toBeNull();
  });
  it("aligns to the machine, or to true north", () => {
    expect(windView(hass, wind({ caret: { default: "red" } }))?.caret?.angle).toBe(90);
    expect(windView(hass, wind({ align: "north", caret: { default: "red" } }))?.caret?.angle).toBe(90);
    expect(windView(hass, wind({ machine: 135, caret: { default: "red" } }))?.caret?.angle).toBe(45);
  });
  it("keeps a transparent ring", () => {
    expect(windView(hass, wind({ rings: { ranges: [{ from: 0, to: 90, color: "transparent" }] } }))?.rings[0]?.color).toBe("transparent");
  });
});
