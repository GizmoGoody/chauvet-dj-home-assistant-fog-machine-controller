// A minimal Home Assistant for the unit tests: the Fog Machine device and its controller
import type { HomeAssistant } from "../../src/ha";

export function makeHass(states: Record<string, string> = {}, attributes: Record<string, Record<string, unknown>> = {}): HomeAssistant {
  const machine = {
    "sensor.fog_machine_status": "Ready",
    "select.fog_machine_mode": "Timer",
    "button.fog_machine_manual_burst": "unknown",
    "number.fog_machine_output": "100",
    "binary_sensor.fog_machine_powered": "on",
    "binary_sensor.fog_machine_zero": "on",
    "binary_sensor.fog_machine_fogging": "off",
    "sensor.fog_machine_countdown": "unknown",
    "switch.fog_machine_power": "on",
  };
  const controller = { "sensor.fog_machine_controller_wifi_signal": "-60", "binary_sensor.fog_machine_controller_failsafe": "off" };
  const all: Record<string, string> = { ...machine, ...controller, ...states };
  return {
    states: Object.fromEntries(Object.entries(all).map(([id, state]) => [id, { entity_id: id, state, attributes: attributes[id] ?? {}, last_changed: "", last_updated: "" }])),
    entities: Object.fromEntries(Object.keys(all).map((id) => [id, { entity_id: id, device_id: id in controller ? "ctl" : "fog" }])),
    devices: { fog: { id: "fog", name: "Fog Machine", via_device_id: "ctl" }, ctl: { id: "ctl", name: "Fog Machine Controller" } },
  } as unknown as HomeAssistant;
}
