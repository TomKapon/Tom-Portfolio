import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";

export const protectedBranches = ["main", "development"];
export const isSha = (value) =>
  typeof value === "string" && /^[a-f0-9]{40}$/.test(value);
export const isTopic = (value) =>
  typeof value === "string" &&
  /^(feat|fix|security|chore|docs|sync)\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);

// Only GitHub's read-only PR evaluator can establish the accompanying bot identity.
export const isDependencyBranch = (value) =>
  typeof value === "string" &&
  /^dependabot\/npm_and_yarn\/development\/(?:[a-z0-9][a-z0-9_-]*\/)?[a-z0-9][a-z0-9_-]*-\d+\.\d+\.\d+$/.test(
    value,
  );

export class PolicyError extends Error {}

export function requirePolicy(condition, message) {
  if (!condition) throw new PolicyError(message);
}

export function git(...args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

export function isAncestor(older, newer) {
  requirePolicy(
    isSha(older) && isSha(newer),
    "Invalid revision for ancestry check.",
  );
  try {
    git("merge-base", "--is-ancestor", older, newer);
    return true;
  } catch (error) {
    if (error.status === 1) return false;
    throw new Error(
      "Ancestry is unavailable. Fetch verified branch objects and retry.",
    );
  }
}

export function isExactSync(head, development, main) {
  requirePolicy(
    [head, development, main].every(isSha),
    "Invalid synchronization revision.",
  );
  const parents = git("show", "-s", "--format=%P", head);
  if (parents !== `${development} ${main}`) return false;
  const actual = git("show", "-s", "--format=%T", head);
  const original = git(
    "rev-parse",
    "--path-format=absolute",
    "--git-path",
    "objects",
  );
  const objects = mkdtempSync(`${tmpdir()}/portfolio-merge-tree-`);
  try {
    // Keep Git's computed tree objects out of the checkout's object store.
    const expected = execFileSync(
      "git",
      ["merge-tree", "--write-tree", development, main],
      {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        env: {
          ...process.env,
          GIT_OBJECT_DIRECTORY: objects,
          GIT_ALTERNATE_OBJECT_DIRECTORIES: original,
        },
      },
    ).trim();
    return isSha(expected) && actual === expected;
  } catch {
    throw new Error(
      "Automatic synchronization has conflicts or unavailable history. Stop for separately authorized recovery.",
    );
  } finally {
    rmSync(objects, { recursive: true, force: true });
  }
}

export async function evaluatePolicy(snapshot, graph) {
  const {
    repositoryId,
    headRepositoryId,
    baseRepositoryId,
    source,
    target,
    head,
    base,
    sourceTip,
    main,
    development,
  } = snapshot;
  requirePolicy(
    Number.isSafeInteger(repositoryId) &&
      repositoryId > 0 &&
      headRepositoryId === repositoryId &&
      baseRepositoryId === repositoryId,
    "Both PR branches must belong to this repository.",
  );
  requirePolicy(
    protectedBranches.includes(target),
    "Destination must be main or development.",
  );
  requirePolicy(
    [head, base, sourceTip, main, development].every(isSha),
    "Missing or malformed branch revision.",
  );
  requirePolicy(
    head === sourceTip,
    "PR head does not match the current source branch.",
  );
  requirePolicy(
    base === snapshot[target],
    "PR base does not match the current protected destination.",
  );
  requirePolicy(
    head !== base && source !== target,
    "Source and destination must differ.",
  );

  async function contains(older, newer) {
    const result = await graph.isAncestor(older, newer);
    requirePolicy(
      typeof result === "boolean",
      "Ancestry verification returned invalid data.",
    );
    return result;
  }

  if (target === "main") {
    requirePolicy(
      source === "development" && head === development,
      "Only the repository's current development branch can release to main.",
    );
    requirePolicy(
      await contains(main, development),
      "Development must contain current production history before release.",
    );
    return "release";
  }
  if (source === "main") {
    requirePolicy(
      head === main && (await contains(development, main)),
      "Direct synchronization requires main to contain development. Use a reviewed sync branch for divergence.",
    );
    return "synchronization";
  }
  requirePolicy(
    isTopic(source) ||
      (isDependencyBranch(source) && snapshot.verifiedDependency === true),
    "Use an approved temporary branch name.",
  );
  if (source.startsWith("sync/")) {
    requirePolicy(
      !(await contains(main, development)),
      "Use ordinary development branches when production history is already included.",
    );
    requirePolicy(
      (await contains(development, head)) && (await contains(main, head)),
      "Synchronization must contain both current protected tips.",
    );
    requirePolicy(
      (await graph.isExactSync(head, development, main)) === true,
      "Synchronization must be the exact two-parent Git merge of development and main.",
    );
    return "synchronization";
  }
  requirePolicy(
    await contains(main, development),
    "Development is missing production history. Synchronize before integrating ordinary work.",
  );
  requirePolicy(
    await contains(development, head),
    "Update the topic branch to the current development baseline with an authorized merge.",
  );
  requirePolicy(
    await contains(main, head),
    "The source branch is missing production history.",
  );
  return "integration";
}
