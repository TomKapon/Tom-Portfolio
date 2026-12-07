import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { git, requirePolicy } from "./branch-policy.mjs";

const hooks = ["pre-commit", "pre-push"];
const templates = new URL("../../.githooks/", import.meta.url);
const content = (name) => readFileSync(new URL(name, templates));

function configuredHooksPath() {
  try {
    return git("config", "--show-origin", "--get-all", "core.hooksPath");
  } catch (error) {
    if (error.status === 1) return null;
    throw error;
  }
}

try {
  const operation = process.argv[2];
  requirePolicy(
    ["install", "uninstall"].includes(operation),
    "Use install or uninstall.",
  );
  requirePolicy(
    configuredHooksPath() === null,
    "core.hooksPath is already configured. Preserve it and integrate the documented commands with your existing hooks.",
  );
  const directory = resolve(git("rev-parse", "--git-path", "hooks"));
  const path = (name) => join(directory, name);
  if (operation === "install") {
    requirePolicy(
      hooks.every((name) => !existsSync(path(name))),
      "A pre-commit or pre-push hook already exists. Preserve it and integrate the documented commands manually.",
    );
    mkdirSync(directory, { recursive: true });
    const installed = [];
    try {
      for (const name of hooks) {
        writeFileSync(path(name), content(name), { flag: "wx", mode: 0o755 });
        installed.push(name);
        chmodSync(path(name), 0o755);
      }
    } catch (error) {
      for (const name of installed)
        if (readFileSync(path(name)).equals(content(name)))
          unlinkSync(path(name));
      throw error;
    }
  } else {
    const present = hooks.filter((name) => existsSync(path(name)));
    requirePolicy(
      present.every((name) => readFileSync(path(name)).equals(content(name))),
      "A hook differs from the distributed version. Preserve the file and remove the portfolio command manually.",
    );
    for (const name of present) unlinkSync(path(name));
  }
  console.log(
    operation === "install"
      ? "Installed the two portfolio hooks."
      : "Removed matching portfolio hooks.",
  );
} catch (error) {
  console.error(`Portfolio hooks: ${error.message}`);
  process.exitCode = 1;
}
