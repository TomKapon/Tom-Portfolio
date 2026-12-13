import type { PlaywrightTestConfig } from "@playwright/test";

export const browserSetup = {
  testDir: "./tests/e2e",
  // Git diffs and author email addresses can persist in uploaded reports.
  captureGitInfo: { commit: false, diff: false },
  forbidOnly: !!process.env.CI,
  workers: 2,
  retries: 0,
  timeout: 35_000,
  use: {
    baseURL: "http://127.0.0.1:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: {
    command: "node scripts/start-ci.ts",
    url: "http://127.0.0.1:4000/health",
    timeout: 45_000,
    reuseExistingServer: false,
    gracefulShutdown: { signal: "SIGTERM", timeout: 5_000 },
  },
} satisfies PlaywrightTestConfig;
