import { defineConfig, devices } from "@playwright/test";
import { browserSetup } from "./playwright.shared.ts";

export default defineConfig({
  ...browserSetup,
  webServer: {
    ...browserSetup.webServer,
    command: "node scripts/start-ci.ts --mock-mail",
  },
  testMatch: "**/*.e2e.ts",
  reporter: [
    ["list"],
    ["html", { outputFolder: "playwright-report/e2e", open: "never" }],
  ],
  outputDir: "test-results/e2e",
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"] } },
    { name: "webkit", use: { ...devices["Desktop Safari"] } },
  ],
});
