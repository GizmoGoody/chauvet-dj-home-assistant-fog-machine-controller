import { defineConfig } from "vitest/config";

export default defineConfig({
  define: { __VERSION__: JSON.stringify("test"), __NEXT__: "false" },
  test: { include: ["tests/unit/**/*.test.ts"], environment: "node" },
});
