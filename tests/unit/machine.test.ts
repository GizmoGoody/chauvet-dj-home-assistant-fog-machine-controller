import { afterEach, describe, expect, it, vi } from "vitest";
import { countdownLeft, isFogMachine, ledLevels, machineColor, machineRoles, machineView } from "../../src/machine";
import { makeHass } from "./hass";

describe("machine roles", () => {
  it("finds the firmware's entities by name", () => {
    const r = machineRoles(makeHass(), "fog");
    expect(r.zero).toBe("binary_sensor.fog_machine_zero");
    expect(r.fogging).toBe("binary_sensor.fog_machine_fogging");
    expect(r.countdown).toBe("sensor.fog_machine_countdown");
    expect(r.power).toBe("switch.fog_machine_power");
    expect(isFogMachine(makeHass(), "fog")).toBe(true);
  });
});

describe("Zero", () => {
  it.each([["on", true], ["off", false], ["unknown", false]])("Zero %s: Output shown %s", (state, shown) => {
    expect(machineView(makeHass({ "binary_sensor.fog_machine_zero": state }), "fog").zero).toBe(shown);
  });
  it("hides Output while the controller is unreachable", () => {
    expect(machineView(makeHass({ "sensor.fog_machine_status": "unavailable" }), "fog").zero).toBe(false);
  });
});

describe("Fogging", () => {
  it("follows the Fogging sensor, not the Status text", () => {
    expect(machineView(makeHass({ "binary_sensor.fog_machine_fogging": "on", "sensor.fog_machine_status": "Ready" }), "fog").fogging).toBe(true);
    expect(machineView(makeHass({ "sensor.fog_machine_status": "Timer Fogging" }), "fog").fogging).toBe(false);
  });
  it("colors the icon green while fogging", () => {
    expect(machineColor(machineView(makeHass({ "binary_sensor.fog_machine_fogging": "on" }), "fog"))).toBe("green");
  });
});

describe("Countdown", () => {
  afterEach(() => vi.useRealTimers());
  it("gives whole seconds left, rounded up", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-14T12:00:00.000Z"));
    const hass = makeHass({ "sensor.fog_machine_countdown": "2026-12-14T12:00:09.200Z" });
    expect(countdownLeft(hass, "sensor.fog_machine_countdown")).toBe(10);
  });
  it("is 0 when Unknown or passed", () => {
    expect(countdownLeft(makeHass(), "sensor.fog_machine_countdown")).toBe(0);
    expect(countdownLeft(makeHass({ "sensor.fog_machine_countdown": "2000-01-01T00:00:00Z" }), "sensor.fog_machine_countdown")).toBe(0);
  });
});

describe("LEDs", () => {
  it("Yellow is solid after the failsafe fired", () => {
    const view = machineView(makeHass({ "binary_sensor.fog_machine_controller_failsafe": "on" }), "fog");
    expect(ledLevels(view, 0).level.yellow).toBeGreaterThan(0);
    expect(ledLevels(view, 250).level.yellow).toBeGreaterThan(0);
    expect(ledLevels(machineView(makeHass(), "fog"), 0).level.yellow).toBe(0);
  });
});
