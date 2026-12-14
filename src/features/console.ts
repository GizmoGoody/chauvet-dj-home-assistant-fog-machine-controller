// Features style Console: Home Assistant's controls as raised keys on a dark
// panel, the way the card drew its own controls before it used Home
// Assistant's. Those controls expose only colors as variables, so the card
// adds a style sheet to each control's own shadow root.
import { css, type CSSResult } from "lit";

const KEY = css`
  background: linear-gradient(color-mix(in srgb, var(--primary-text-color) 22%, #2a2a2a), color-mix(in srgb, var(--primary-text-color) 8%, #1a1a1a));
  box-shadow: 0 0 0 2px rgba(0, 0, 0, .45), 0 2px 0 rgba(0, 0, 0, .9), 0 3px 5px rgba(0, 0, 0, .4), inset 0 1px 0 rgba(255, 255, 255, .18);
  color: #eee;
  transition: transform .05s, box-shadow .05s, filter .05s;
`;
const PRESSED = css`
  transform: scale(.965); filter: brightness(.8);
  box-shadow: 0 0 0 2px rgba(0, 0, 0, .45), inset 0 2px 5px rgba(0, 0, 0, .85);
`;
const RECESSED = css`box-shadow: inset 0 2px 5px rgba(0, 0, 0, .7), 0 0 0 2px rgba(0, 0, 0, .45);`;

const SHEETS: Record<string, CSSResult> = {
  "ha-control-button": css`
    .button { ${KEY} }
    .button:active { ${PRESSED} }
  `,
  "ha-control-button-group": css`:host { background: none; }`,
  "ha-control-select": css`
    .container::before { display: none; }
    .container { gap: var(--feature-button-spacing, 12px); padding: 0; }
    .container > *:not(:last-child) { margin: 0; }
    .option { ${KEY} border-radius: var(--feature-border-radius, 12px); }
    .option::before { display: none; }
    .option.selected { ${PRESSED} color: var(--control-select-color, var(--feature-color)); filter: brightness(.9); }
  `,
  "ha-control-number-buttons": css`
    .value::before { display: none; }
    .button { ${KEY} width: 42px; border-radius: var(--feature-border-radius, 12px); }
    .button:active { ${PRESSED} }
  `,
  "ha-control-switch": css`
    .switch { ${RECESSED} }
    .switch .background { background-color: #000; opacity: .12; }
    .switch .button { ${KEY} }
    .switch[checked] .button { color: var(--control-switch-on-color, var(--feature-color)); }
  `,
  "ha-control-select-menu": css`
    .select-anchor { ${KEY} }
    .select-anchor:active { ${PRESSED} }
  `,
  "ha-control-slider": css`
    .slider { ${RECESSED} }
    .slider .slider-track-background { background: #000; opacity: .12; }
  `,
};

const sheets = new Map<string, CSSStyleSheet>();
const sheetFor = (tag: string) => {
  let sheet = sheets.get(tag);
  if (!sheet) {
    sheet = new CSSStyleSheet();
    sheet.replaceSync(SHEETS[tag].cssText);
    sheets.set(tag, sheet);
  }
  return sheet;
};

/** Adds (on) or removes (off) the Console sheet in every Home Assistant control under root */
export function skinConsole(root: ShadowRoot | Element, on: boolean) {
  for (const el of root.querySelectorAll("*")) {
    const shadow = el.shadowRoot;
    if (!shadow) continue;
    const tag = el.localName;
    if (tag in SHEETS) {
      const sheet = sheetFor(tag);
      const has = shadow.adoptedStyleSheets.includes(sheet);
      if (on && !has) shadow.adoptedStyleSheets = [...shadow.adoptedStyleSheets, sheet];
      else if (!on && has) shadow.adoptedStyleSheets = shadow.adoptedStyleSheets.filter((s) => s !== sheet);
    }
    skinConsole(shadow, on);
  }
}
