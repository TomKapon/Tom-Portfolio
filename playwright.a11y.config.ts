import { defineConfig, devices } from "@playwright/test";
import { browserSetup } from "./playwright.shared.ts";

export default defineConfig({
  ...browserSetup,
  testMatch: "**/*.a11y.ts",
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report/a11y", open: "never" }],
  ],
  outputDir: "test-results/a11y",
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], reducedMotion: "reduce" },
    },
  ],
});
