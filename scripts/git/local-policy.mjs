import { readFileSync } from "node:fs";
import {
  git,
  isAncestor,
  isExactSync,
  isSha,
  isTopic,
  requirePolicy,
} from "./branch-policy.mjs";

const origin = "origin";
const mainRef = "refs/heads/main";
const developmentRef = "refs/heads/development";
const zero = "0".repeat(40);

function branch() {
  return git("branch", "--show-current");
}

function requireTopic() {
  const name = branch();
  requirePolicy(
    isTopic(name),
    "Commit and push from an approved temporary branch. Keep any existing work and review CONTRIBUTING.md.",
  );
  return name;
}

function remoteRefs(location, wanted) {
  const result = new Map();
  const lines = git("ls-remote", "--refs", "--", location, ...wanted);
  for (const line of lines.split("\n").filter(Boolean)) {
    const [sha, ref, ...extra] = line.split("\t");
    requirePolicy(
      isSha(sha) && wanted.includes(ref) && !extra.length && !result.has(ref),
      "Unexpected remote reference response.",
    );
    result.set(ref, sha);
  }
  requirePolicy(
    result.has(mainRef) && result.has(developmentRef),
    "Cannot verify main and development on origin.",
  );
  return result;
}

function currentProtected(refs) {
  const main = refs.get(mainRef);
  const development = refs.get(developmentRef);
  requirePolicy(
    git("rev-parse", "--verify", "refs/remotes/origin/main") === main &&
      git("rev-parse", "--verify", "refs/remotes/origin/development") ===
        development,
    "Protected remote-tracking refs are stale. Fetch origin and review ancestry before pushing.",
  );
  return { main, development };
}

function preflight() {
  console.log(git("status", "--short", "--branch"));
  git(
    "fetch",
    "--no-prune",
    "--no-tags",
    origin,
    "refs/heads/*:refs/remotes/origin/*",
  );
  const refs = remoteRefs(origin, [mainRef, developmentRef]);
  const { main, development } = currentProtected(refs);
  console.log(`origin/main=${main}\norigin/development=${development}`);
  requirePolicy(
    isAncestor(main, development),
    "Development is missing production history. Pause ordinary work and review authorized synchronization.",
  );
  const name = branch();
  if (isTopic(name))
    requirePolicy(
      isAncestor(development, git("rev-parse", "HEAD")),
      "The checked-out branch needs the new development baseline. Review before updating.",
    );
  console.log(
    git(
      "for-each-ref",
      "--format=%(refname:short)",
      "refs/heads",
      "refs/remotes/origin",
    ),
  );
  console.log(
    "Check open PRs for this task with gh pr list --state open before creating or reusing a branch.",
  );
}

function prePush(remote, location, input) {
  const name = requireTopic();
  const ref = `refs/heads/${name}`;
  const configured = git("remote", "get-url", "--push", "--all", origin);
  requirePolicy(
    remote === origin && location === configured && !configured.includes("\n"),
    "Push the approved topic branch to the single configured origin destination.",
  );
  const lines = input.trim().split("\n");
  requirePolicy(lines.length === 1, "Push one working branch at a time.");
  const [source, head, destination, old, ...extra] = lines[0]
    .trim()
    .split(/\s+/);
  requirePolicy(
    source === ref &&
      destination === ref &&
      isSha(head) &&
      head !== zero &&
      isSha(old) &&
      !extra.length &&
      head === git("rev-parse", "HEAD"),
    "Push the checked-out working branch to its matching remote ref. Protected refs, tags, deletions and renamed destinations are refused.",
  );

  const refs = remoteRefs(location, [mainRef, developmentRef, ref]);
  const { main, development } = currentProtected(refs);
  requirePolicy(
    (refs.get(ref) ?? zero) === old,
    "The remote topic moved. Inspect the changes before retrying.",
  );
  requirePolicy(
    old === zero || isAncestor(old, head),
    "Non-fast-forward push refused. Preserve the published topic history.",
  );
  if (name.startsWith("sync/")) {
    requirePolicy(
      !isAncestor(main, development) && isExactSync(head, development, main),
      "An authorized sync branch must contain the exact two-parent merge of current development and main.",
    );
  } else {
    requirePolicy(
      isAncestor(main, development),
      "Development is missing production history. Pause ordinary work.",
    );
    requirePolicy(
      isAncestor(development, head),
      "Working branch is stale. Review and merge the current development baseline before pushing.",
    );
  }
}

try {
  const [command, remote, location] = process.argv.slice(2);
  if (command === "preflight") preflight();
  else if (command === "commit") requireTopic();
  else if (command === "push")
    prePush(remote, location, readFileSync(0, "utf8"));
  else throw new Error("Use preflight, commit, or push.");
} catch (error) {
  const message =
    error.status === undefined
      ? error.message
      : "Git could not verify the repository or remote. Check that origin is reachable and the current objects are fetched.";
  console.error(`Portfolio Git policy: ${message}`);
  process.exitCode = 1;
}
