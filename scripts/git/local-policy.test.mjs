import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "portfolio-hook-tests-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const work = join(root, "working tree");
  const peer = join(root, "peer");
  const remote = join(root, "remote.git");
  const env = {
    ...process.env,
    GIT_CONFIG_GLOBAL: join(root, "fixture.gitconfig"),
    GIT_CONFIG_NOSYSTEM: "1",
    GIT_AUTHOR_NAME: "Fixture",
    GIT_AUTHOR_EMAIL: "fixture@example.test",
    GIT_COMMITTER_NAME: "Fixture",
    GIT_COMMITTER_EMAIL: "fixture@example.test",
  };
  function run(cwd, program, args, mustPass = true) {
    const result = spawnSync(program, args, { cwd, env, encoding: "utf8" });
    assert.ifError(result.error);
    if (mustPass) assert.equal(result.status, 0, result.stderr);
    return result;
  }
  const git = (...args) => run(work, "git", args).stdout.trim();
  const node = (...args) => run(work, process.execPath, args).stdout.trim();
  function reject(pattern, program, ...args) {
    const result = run(work, program, args, false);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, pattern);
  }
  mkdirSync(work);
  run(root, "git", ["init", "--bare", "--initial-branch=development", remote]);
  git("init", "--initial-branch=development");
  git("commit", "--allow-empty", "-m", "Initial revision");
  git("branch", "main");
  git("remote", "add", "origin", remote);
  git("push", "origin", "development", "main");
  git("fetch", "origin");
  git("switch", "-c", "feat/fixture-work");
  mkdirSync(join(work, "scripts/git"), { recursive: true });
  mkdirSync(join(work, ".githooks"));
  for (const name of ["branch-policy.mjs", "local-policy.mjs", "hooks.mjs"])
    copyFileSync(
      new URL(name, import.meta.url),
      join(work, "scripts/git", name),
    );
  for (const name of ["pre-commit", "pre-push"])
    copyFileSync(
      new URL(`../../.githooks/${name}`, import.meta.url),
      join(work, ".githooks", name),
    );
  const hooks = join(work, ".git", "hooks");
  return {
    work,
    peer,
    remote,
    run,
    root,
    git,
    node,
    reject,
    install: () => node("scripts/git/hooks.mjs", "install"),
    hooks,
  };
}

test("hooks reject protected commits and pushes and preserve state on rejection", (t) => {
  const { git, reject, install, work, run, remote } = fixture(t);
  install();
  for (const protectedBranch of ["main", "development"]) {
    git("switch", protectedBranch);
    const before = git("rev-parse", "HEAD");
    reject(
      /approved temporary branch/,
      "git",
      "commit",
      "--allow-empty",
      "-m",
      "Reject",
    );
    assert.equal(git("rev-parse", "HEAD"), before);
  }
  git("switch", "feat/fixture-work");
  writeFileSync(join(work, "change.txt"), "authorized fixture");
  git("add", "change.txt");
  git("commit", "-m", "Use valid temporary branch");
  const status = git("status", "--porcelain");
  for (const destination of [
    "main",
    "development",
    "feat/other-task",
    "refs/tags/invalid",
  ])
    reject(
      /matching remote ref/,
      "git",
      "push",
      "origin",
      `feat/fixture-work:${destination}`,
    );
  git("push", "-u", "origin", "feat/fixture-work");
  const commit = git("rev-parse", "HEAD");
  assert.equal(
    run(remote, "git", ["rev-parse", "feat/fixture-work"]).stdout.trim(),
    commit,
  );
  assert.equal(git("status", "--porcelain"), status);
  git("switch", "-c", "scratch-branch");
  reject(
    /approved temporary branch/,
    "git",
    "commit",
    "--allow-empty",
    "-m",
    "Reject",
  );
});

test("failed pushes preserve remote and local tips when origin moves", (t) => {
  const { git, reject, install, peer, remote, run, root } = fixture(t);
  install();
  git("commit", "--allow-empty", "-m", "Initial topic");
  git("push", "origin", "feat/fixture-work");
  run(root, "git", ["clone", remote, peer]);
  const peerGit = (...args) => run(peer, "git", args).stdout.trim();
  peerGit("commit", "--allow-empty", "-m", "Advance protected baseline");
  peerGit("push", "origin", "development");
  git("commit", "--allow-empty", "-m", "Local topic work");
  const oldRemote = run(remote, "git", [
    "rev-parse",
    "feat/fixture-work",
  ]).stdout.trim();
  const head = git("rev-parse", "HEAD");
  reject(
    /remote-tracking refs are stale/,
    "git",
    "push",
    "origin",
    "feat/fixture-work",
  );
  git("fetch", "origin");
  reject(
    /Working branch is stale/,
    "git",
    "push",
    "origin",
    "feat/fixture-work",
  );
  assert.equal(git("rev-parse", "HEAD"), head);
  assert.equal(
    run(remote, "git", ["rev-parse", "feat/fixture-work"]).stdout.trim(),
    oldRemote,
  );
});

test("non-fast-forward updates are refused even with a force flag", (t) => {
  const { git, install, reject } = fixture(t);
  install();
  git("commit", "--allow-empty", "-m", "Publish");
  git("push", "origin", "feat/fixture-work");
  git("reset", "--hard", "development");
  git("commit", "--allow-empty", "-m", "Replacement history");
  reject(
    /Non-fast-forward push refused/,
    "git",
    "push",
    "--force",
    "origin",
    "feat/fixture-work",
  );
});

test("installer preserves custom hooks and configured paths and safely uninstalls matching wrappers", (t) => {
  const { git, node, install, reject, hooks } = fixture(t);
  const preCommit = join(hooks, "pre-commit");
  const prePush = join(hooks, "pre-push");
  const other = join(hooks, "post-checkout");
  writeFileSync(other, "other hook");
  writeFileSync(preCommit, "custom hook");
  reject(
    /already exists/,
    process.execPath,
    "scripts/git/hooks.mjs",
    "install",
  );
  assert.equal(readFileSync(preCommit, "utf8"), "custom hook");
  assert.equal(existsSync(prePush), false);
  rmSync(preCommit);
  git("config", "core.hooksPath", "other-hooks");
  reject(
    /core.hooksPath is already configured/,
    process.execPath,
    "scripts/git/hooks.mjs",
    "install",
  );
  assert.equal(git("config", "core.hooksPath"), "other-hooks");
  git("config", "--unset", "core.hooksPath");
  install();
  const installedPreCommit = readFileSync(preCommit, "utf8");
  assert.equal(
    installedPreCommit,
    readFileSync(
      new URL("../../.githooks/pre-commit", import.meta.url),
      "utf8",
    ),
  );
  assert.ok(existsSync(prePush));
  writeFileSync(preCommit, "locally edited wrapper");
  reject(
    /differs from the distributed version/,
    process.execPath,
    "scripts/git/hooks.mjs",
    "uninstall",
  );
  assert.ok(existsSync(prePush));
  rmSync(preCommit);
  node("scripts/git/hooks.mjs", "uninstall");
  assert.equal(existsSync(prePush), false);
  assert.equal(readFileSync(other, "utf8"), "other hook");
});

test("real Git accepts an exact divergent sync and rejects extra changes in its merge tree", (t) => {
  const { git, work, install, reject } = fixture(t);
  git("switch", "main");
  writeFileSync(join(work, "production.txt"), "production history");
  git("add", "production.txt");
  git("commit", "-m", "Advance production fixture");
  git("push", "origin", "main");
  git("switch", "development");
  writeFileSync(join(work, "integration.txt"), "development history");
  git("add", "integration.txt");
  git("commit", "-m", "Advance development fixture");
  git("push", "origin", "development");
  git("fetch", "origin");
  git("switch", "-c", "sync/restore-history");
  git("merge", "--no-ff", "--no-edit", "main");
  install();
  git("push", "origin", "sync/restore-history");
  git("switch", "-c", "sync/unrelated-edit");
  writeFileSync(join(work, "unrelated.txt"), "unrelated change");
  git("add", "unrelated.txt");
  git("commit", "--amend", "--no-edit");
  reject(
    /exact two-parent merge/,
    "git",
    "push",
    "origin",
    "sync/unrelated-edit",
  );
});
