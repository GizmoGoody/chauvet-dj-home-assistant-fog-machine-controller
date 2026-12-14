// Builds the card into one file for HACS.
// npm run build:          dist/fog-machine-card-next.js, registered as custom:fog-machine-card-next
//                         (loads next to the released card, for side-by-side and regression testing)
// npm run build:release:  dist/fog-machine-card.js, registered as custom:fog-machine-card
import { readFileSync } from "node:fs";
import resolve from "@rollup/plugin-node-resolve";
import replace from "@rollup/plugin-replace";
import terser from "@rollup/plugin-terser";
import typescript from "@rollup/plugin-typescript";

const next = Boolean(process.env.NEXT);
// VERSION (set by the pre-release workflow) overrides package.json's version
const version = process.env.VERSION || JSON.parse(readFileSync("package.json", "utf8")).version;

export default {
  input: "src/fog-machine-card.ts",
  output: {
    file: next ? "dist/fog-machine-card-next.js" : "dist/fog-machine-card.js",
    format: "es",
    sourcemap: false,
  },
  plugins: [
    replace({
      preventAssignment: true,
      values: { __NEXT__: JSON.stringify(next), __VERSION__: JSON.stringify(version) },
    }),
    resolve(),
    typescript({ noEmit: false }),
    terser({ format: { comments: false } }),
  ],
};
