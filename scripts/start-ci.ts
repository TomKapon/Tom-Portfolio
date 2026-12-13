import { privacyCanary } from "./public-boundary.ts";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url);
const webDirectory = fileURLToPath(new URL("apps/web/", root));
const apiDirectory = fileURLToPath(new URL("apps/api/", root));

const children = [
  spawn(
    process.execPath,
    [
      ...(process.argv.includes("--mock-mail")
        ? ["--import", new URL("./mock-mail.mjs", import.meta.url).href]
        : []),
      "node_modules/next/dist/bin/next",
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      "3000",
    ],
    {
      cwd: webDirectory,
      stdio: "inherit",
      env: {
        ...process.env,
        RESEND_API_KEY: process.argv.includes("--mock-mail") ? "fake-key" : "",
        CONTACT_FROM_EMAIL: "mock@example.org",
        CONTACT_TO_EMAIL: privacyCanary + "@example.org",
        VERCEL_ENV: "",
      },
    },
  ),
  spawn(process.execPath, ["--no-strip-types", "dist/server.mjs"], {
    cwd: apiDirectory,
    stdio: "inherit",
    env: { ...process.env, API_PORT: "4000", NODE_ENV: "production" },
  }),
];

let shuttingDown = false;
function stop(exitCode: number) {
  if (shuttingDown) return;
  shuttingDown = true;
  process.exitCode = exitCode;
  for (const child of children) child.kill("SIGTERM");
  const timeout = setTimeout(() => {
    for (const child of children) child.kill("SIGKILL");
  }, 4_000);
  timeout.unref();
}

for (const child of children) {
  child.on("exit", (code) => stop(code || 1));
  child.on("error", (error) => {
    console.error(error.message);
    stop(1);
  });
}

process.on("SIGINT", () => stop(0));
process.on("SIGTERM", () => stop(0));
