import { defineConfig } from "vitest/config";
import base from "./vitest.config.ts";

export default defineConfig({
  test: {
    ...base.test,
    coverage: {
      include: [
        "apps/*/src/**/*.{ts,tsx}",
        "packages/*/src/**/*.ts",
        "scripts/*.ts",
      ],
      exclude: ["**/*.test.ts"],
      reporter: ["text", "json-summary", "lcov"],
      reportsDirectory: "coverage/expanded",
    },
  },
});
