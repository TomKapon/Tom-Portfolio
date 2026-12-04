import { readFileSync, writeFileSync } from "node:fs";
import { summarizeWorkflow } from "./pipeline-model.ts";

const workflow = (name: string) =>
  readFileSync(
    new URL(`../.github/workflows/${name}.yml`, import.meta.url),
    "utf8",
  );
const snapshot = {
  validation: summarizeWorkflow(workflow("ci"), [
    "quality",
    "tests",
    "build",
    "validation-gate",
  ]),
  browser: summarizeWorkflow(workflow("browser"), [
    "browser",
    "runtime",
    "browser-gate",
  ]),
  security: summarizeWorkflow(workflow("security"), [
    "workflow-lint",
    "secret-scan",
    "semgrep",
    "dependencies",
    "osv",
    "security-gate",
  ]),
  production: summarizeWorkflow(workflow("release"), [
    "branch",
    "quality",
    "security",
    "codeql",
    "browser",
    "release",
  ]),
};
const output = new URL(
  "../apps/web/src/features/diagrams/workflows.generated.json",
  import.meta.url,
);
const serialized = JSON.stringify(snapshot, null, 2) + "\n";

if (process.argv.includes("--check")) {
  if (readFileSync(output, "utf8") !== serialized)
    throw new Error("Run pnpm pipeline:generate after editing the workflows.");
} else {
  writeFileSync(output, serialized);
}
