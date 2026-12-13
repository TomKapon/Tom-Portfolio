import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ensureGitCommits,
  githubReader,
  selectPullRequest,
  verifyPull,
} from "./github-policy.mjs";

const repo = "TomKapon/Tom-Portfolio";
const main = "1".repeat(40);
const development = "2".repeat(40);
const feature = "3".repeat(40);
const merge = "4".repeat(40);
const repository = { id: 100, default_branch: "development" };
const execution = (ref = "refs/heads/development") => ({
  GITHUB_REPOSITORY: repo,
  GITHUB_REPOSITORY_ID: "100",
  GITHUB_EVENT_NAME: "pull_request_target",
  GITHUB_REF: ref,
  GITHUB_WORKFLOW_REF: `${repo}/.github/workflows/branch-policy.yml@${ref}`,
  GITHUB_WORKFLOW_SHA: development,
  GITHUB_BASE_REF: "development",
});
const event = (target = "development") => ({
  repository,
  number: 42,
  pull_request: { base: { ref: target } },
});

function fixture(source = "feat/valid-work", target = "development") {
  const tips = { main, development, "feat/valid-work": feature };
  const pr = {
    number: 42,
    state: "open",
    merged: false,
    head: { repo: { id: 100 }, ref: source, sha: tips[source] },
    base: { repo: { id: 100 }, ref: target, sha: tips[target] },
    merge_commit_sha: merge,
  };
  return {
    pr,
    tips,
    reader: {
      pull: async () => structuredClone(pr),
      tip: async (branch) => tips[branch],
      commit: async () => ({
        sha: merge,
        parents: [{ sha: pr.base.sha }, { sha: pr.head.sha }],
      }),
    },
  };
}
const integratedGraph = {
  isAncestor: (older, newer) =>
    (older === main && [development, feature].includes(newer)) ||
    (older === development && newer === feature),
};

for (const [source, target, direction] of [
  ["feat/valid-work", "development", "integration"],
  ["development", "main", "release"],
  ["main", "development", "synchronization"],
]) {
  test(`evaluates ${source} into ${target} from the trusted default ref`, async () => {
    const { reader } = fixture(source, target);
    const selection = selectPullRequest(
      { ...execution(), GITHUB_BASE_REF: target },
      event(target),
      development,
    );
    assert.deepEqual(selection, { number: 42, target });
    const graph =
      direction === "synchronization"
        ? {
            isAncestor: (older, newer) =>
              older === development && newer === main,
          }
        : integratedGraph;
    const result = await verifyPull(
      reader,
      selection.number,
      100,
      graph,
      selection.target,
    );
    assert.equal(result.direction, direction);
    assert.equal(result.testMerge, merge);
  });
}

for (const [name, ref] of [
  ["push", "refs/heads/main"],
  ["workflow_dispatch", "refs/heads/development"],
]) {
  test(`selects a full audit for a protected ${name}`, () => {
    assert.equal(
      selectPullRequest(
        { ...execution(ref), GITHUB_EVENT_NAME: name },
        { repository },
        development,
      ),
      null,
    );
  });
}

test("rejects unexpected refs and attempts to substitute the workflow revision or path", () => {
  for (const env of [
    execution("refs/heads/feat/valid-work"),
    { ...execution(), GITHUB_WORKFLOW_SHA: "development" },
    {
      ...execution(),
      GITHUB_WORKFLOW_REF: `${repo}/.github/workflows/untrusted.yml@refs/heads/development`,
    },
  ]) {
    assert.throws(
      () => selectPullRequest(env, event(), development),
      /trusted workflow revision/,
    );
  }
  assert.throws(
    () => selectPullRequest(execution(), event(), feature),
    /trusted workflow revision/,
  );
  assert.throws(
    () => selectPullRequest(execution("refs/heads/main"), event(), development),
    /trusted default branch/,
  );
});

test("rejects a foreign repository, inconsistent destination or malformed event", () => {
  assert.throws(
    () =>
      selectPullRequest(
        { ...execution(), GITHUB_REPOSITORY: "elsewhere/repo" },
        event(),
        development,
      ),
    /workflow repository/,
  );
  assert.throws(
    () =>
      selectPullRequest(
        execution(),
        { ...event(), repository: { ...repository, id: 200 } },
        development,
      ),
    /event repository/,
  );
  assert.throws(
    () =>
      selectPullRequest(
        execution(),
        { ...event(), repository: { ...repository, default_branch: "main" } },
        development,
      ),
    /trusted default branch/,
  );
  assert.throws(
    () => selectPullRequest(execution(), event("main"), development),
    /destination/,
  );
  assert.throws(
    () =>
      selectPullRequest(
        { ...execution(), GITHUB_BASE_REF: "feature" },
        event("feature"),
        development,
      ),
    /destination/,
  );
  assert.throws(
    () =>
      selectPullRequest(execution(), { ...event(), number: "42" }, development),
    /number/,
  );
  assert.throws(
    () =>
      selectPullRequest(
        { ...execution(), GITHUB_EVENT_NAME: "pull_request" },
        event(),
        development,
      ),
    /Unsupported/,
  );
});

test("fails closed for a fork, invalid branch, stale head or base, and a retargeted event", async () => {
  for (const [change, error] of [
    [(pr) => (pr.head.repo.id = 200), /belong/],
    [(pr) => (pr.head.ref = "feat/../bad"), /source branch reference/],
    [(pr) => (pr.base.ref = "unstable"), /Destination/],
    [(pr) => (pr.base.sha = main), /current protected destination/],
    [(pr) => (pr.head.sha = main), /current source branch/],
    [(pr) => delete pr.merged, /not open/],
    [(pr) => (pr.merge_commit_sha = undefined), /test merge is unavailable/],
  ]) {
    const { reader, pr } = fixture();
    change(pr);
    await assert.rejects(verifyPull(reader, 42, 100, integratedGraph), error);
  }
  await assert.rejects(
    verifyPull(fixture().reader, 42, 100, integratedGraph, "main"),
    /destination changed/,
  );
});

test("rejects unavailable or malformed provider metadata", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch");
  const reader = githubReader("offline-test-token");
  fetch.mock.mockImplementationOnce(
    async () => new Response("", { status: 503 }),
  );
  await assert.rejects(reader.openPulls(), /HTTP 503/);
  fetch.mock.mockImplementationOnce(async () =>
    Response.json([{ number: 42 }]),
  );
  await assert.rejects(reader.openPulls(), /invalid pull request metadata/);
  fetch.mock.mockImplementationOnce(async () =>
    Response.json({
      ref: "refs/heads/main",
      object: { type: "commit", sha: "HEAD" },
    }),
  );
  await assert.rejects(reader.tip("main"), /invalid branch reference/);
  assert.equal(fetch.mock.callCount(), 3);
  assert.ok(
    fetch.mock.calls.every(
      ({ arguments: [url, init] }) =>
        new URL(url).origin === "https://api.github.com" &&
        init.redirect === "error",
    ),
  );
});

test("acquires only missing validated commits from the fixed public repository", () => {
  const calls = [];
  const available = new Set([main]);
  ensureGitCommits([main, feature, feature], (...args) => {
    calls.push(args);
    if (args[0] === "cat-file") {
      if (!available.has(args.at(-1))) throw new Error("missing");
      return "commit";
    }
    available.add(feature);
  });
  assert.deepEqual(calls, [
    ["cat-file", "-t", main],
    ["cat-file", "-t", feature],
    [
      "-c",
      "credential.helper=",
      "-c",
      "http.followRedirects=false",
      "fetch",
      "--no-tags",
      "--no-write-fetch-head",
      "--no-recurse-submodules",
      "--",
      "https://github.com/TomKapon/Tom-Portfolio.git",
      feature,
    ],
    ["cat-file", "-t", feature],
  ]);
});

test("fails closed if a commit is malformed, is not a commit, or remains missing", () => {
  assert.throws(
    () => ensureGitCommits(["refs/heads/main"], assert.fail),
    /Invalid commit ID/,
  );
  assert.throws(
    () => ensureGitCommits([main], () => "blob"),
    /Expected a Git commit/,
  );
  assert.throws(
    () =>
      ensureGitCommits([main], (command) => {
        if (command === "cat-file") throw new Error("object unavailable");
      }),
    /object unavailable/,
  );
});

function dependency() {
  const { pr, reader, tips } = fixture();
  const user = { login: "dependabot[bot]", id: 49699333, type: "Bot" };
  Object.assign(pr, { user, commits: 1, changed_files: 2 });
  pr.head.ref = "dependabot/npm_and_yarn/development/playwright/test-1.65.2";
  tips[pr.head.ref] = feature;
  const head = {
    sha: feature,
    author: { ...user },
    committer: { login: "web-flow" },
    commit: { verification: { verified: true } },
    parents: [{ sha: development }],
    files: ["package.json", "pnpm-lock.yaml"].map((filename) => ({
      filename,
      status: "modified",
    })),
  };
  reader.dependencyCommit = async () => structuredClone(head);
  return { pr, reader, head, tips };
}
test("accepts verified Dependabot metadata through the same protected-ref evaluation", async () => {
  const { reader } = dependency();
  const result = await verifyPull(reader, 42, 100, integratedGraph);
  assert.equal(result.direction, "integration");
  assert.equal(result.testMerge, merge);
});
for (const [label, mutate] of [
  ["spoofed branch", ({ pr }) => (pr.user.login = "other")],
  ["spoofed login", ({ pr }) => pr.user.id++],
  ["human actor", ({ pr }) => (pr.user.type = "User")],
  ["wrong target", ({ pr }) => (pr.base.ref = "main")],
  ["fork", ({ pr }) => pr.head.repo.id++],
  [
    "unverified commit",
    ({ head }) => (head.commit.verification.verified = false),
  ],
  ["changed head author", ({ head }) => head.author.id++],
  ["old parent", ({ head }) => (head.parents[0].sha = main)],
  ["extra commits", ({ pr }) => pr.commits++],
  [
    "workflow edit",
    ({ head }) => (head.files[0].filename = ".github/workflows/ci.yml"),
  ],
  ["missing files", ({ pr }) => pr.changed_files++],
  ["stale source", ({ pr, tips }) => (tips[pr.head.ref] = main)],
  [
    "wrong synthetic merge",
    ({ reader }) =>
      (reader.commit = async () => ({
        sha: merge,
        parents: [{ sha: main }, { sha: feature }],
      })),
  ],
]) {
  test("rejects dependency PR with " + label, async () => {
    const current = dependency();
    mutate(current);
    await assert.rejects(verifyPull(current.reader, 42, 100, integratedGraph));
  });
}
test("rechecks bot authorship after graph verification", async () => {
  const { pr, reader } = dependency();
  const commit = reader.commit;
  reader.commit = async () => {
    pr.user.id++;
    return commit();
  };
  await assert.rejects(verifyPull(reader, 42, 100, integratedGraph));
});
