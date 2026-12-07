import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluatePolicy } from "./branch-policy.mjs";
import { classifyBranch } from "./cleanup-audit.mjs";
import { verifyPull } from "./github-policy.mjs";

const main = "1".repeat(40);
const development = "2".repeat(40);
const head = "3".repeat(40);
const merge = "4".repeat(40);
const other = "5".repeat(40);
const graph = {
  isAncestor: (a, b) =>
    a === b ||
    (a === main && [development, head].includes(b)) ||
    (a === development && b === head),
  isExactSync: () => true,
};
const normal = {
  repositoryId: 100,
  headRepositoryId: 100,
  baseRepositoryId: 100,
  source: "feat/valid-work",
  target: "development",
  head,
  base: development,
  sourceTip: head,
  main,
  development,
};

for (const prefix of ["feat", "fix", "security", "chore", "docs"]) {
  test(`allows ${prefix} into current development`, async () => {
    assert.equal(
      await evaluatePolicy(
        { ...normal, source: `${prefix}/valid-work` },
        graph,
      ),
      "integration",
    );
  });
}
test("allows current development to release to main", async () => {
  assert.equal(
    await evaluatePolicy(
      {
        ...normal,
        source: "development",
        target: "main",
        head: development,
        sourceTip: development,
        base: main,
      },
      graph,
    ),
    "release",
  );
});
test("maintains a direct path to synchronize a behind development branch", async () => {
  assert.equal(
    await evaluatePolicy(
      { ...normal, source: "main", head: main, sourceTip: main },
      { ...graph, isAncestor: (a, b) => a === development && b === main },
    ),
    "synchronization",
  );
});
test("allows exact sync of divergent history and rejects an arbitrary recovery diff", async () => {
  const divergent = {
    ...graph,
    isAncestor: (a, b) => b === head && [main, development].includes(a),
  };
  assert.equal(
    await evaluatePolicy(
      { ...normal, source: "sync/reconcile-history" },
      divergent,
    ),
    "synchronization",
  );
  await assert.rejects(
    evaluatePolicy(
      { ...normal, source: "sync/reconcile-history" },
      { ...divergent, isExactSync: () => false },
    ),
    /exact two-parent/,
  );
});
test("legacy PR 14 recovery is never a special case in ordinary policy", async () => {
  await assert.rejects(
    evaluatePolicy(
      { ...normal, source: "codex/portfolio-security-remediation" },
      graph,
    ),
    /approved temporary/,
  );
});
const invalid = [
  [
    "feature targeting main",
    { target: "main", base: main },
    /Only.*development/,
  ],
  ["stale source tip", { sourceTip: other }, /current source/],
  ["stale target revision", { base: other }, /current protected/],
  ["fork source", { headRepositoryId: 200 }, /belong/],
  ["foreign base", { baseRepositoryId: 200 }, /belong/],
  ["unsupported destination", { target: "refs/heads/main" }, /Destination/],
  ["invalid branch name", { source: "fix/Upper_Case" }, /approved temporary/],
  ["malformed source", { source: "fix/../branch" }, /approved temporary/],
  ["invalid source SHA", { head: "HEAD" }, /malformed/],
  ["invalid destination SHA", { base: "development" }, /malformed/],
];
for (const [name, patch, error] of invalid) {
  test(`rejects ${name}`, () =>
    assert.rejects(evaluatePolicy({ ...normal, ...patch }, graph), error));
}
test("stops ordinary work if production history is missing", () =>
  assert.rejects(
    evaluatePolicy(normal, { ...graph, isAncestor: () => false }),
    /missing production/,
  ));
test("stops a stale feature branch with a current PR base", () =>
  assert.rejects(
    evaluatePolicy(normal, {
      ...graph,
      isAncestor: (a, b) => a === main && b === development,
    }),
    /baseline/,
  ));
test("fails closed on malformed or unavailable ancestry", async () => {
  await assert.rejects(
    evaluatePolicy(normal, { ...graph, isAncestor: () => "ahead" }),
    /invalid data/,
  );
  await assert.rejects(
    evaluatePolicy(normal, {
      ...graph,
      isAncestor: () => {
        throw new Error("Git objects unavailable");
      },
    }),
    /objects unavailable/,
  );
});

function fixture(overrides = {}) {
  const pr = {
    number: 42,
    state: "open",
    merged: false,
    merge_commit_sha: merge,
    head: { repo: { id: 100 }, ref: normal.source, sha: head },
    base: { repo: { id: 100 }, ref: normal.target, sha: development },
  };
  return {
    pull: async () => structuredClone(pr),
    tip: async (name) => ({ main, development, [normal.source]: head })[name],
    commit: async () => ({
      sha: merge,
      parents: [{ sha: development }, { sha: head }],
    }),
    ...overrides,
  };
}
test("binds the audit to exact test merge parents", async () => {
  assert.equal((await verifyPull(fixture(), 42, 100, graph)).testMerge, merge);
  await assert.rejects(
    verifyPull(
      fixture({
        commit: async () => ({
          sha: merge,
          parents: [{ sha: other }, { sha: head }],
        }),
      }),
      42,
      100,
      graph,
    ),
    /current base and head/,
  );
});
test("detects a retarget while validating", async () => {
  const reader = fixture();
  const original = reader.pull;
  let reads = 0;
  reader.pull = async () => {
    const pr = await original();
    if (++reads === 2) Object.assign(pr.base, { ref: "main", sha: main });
    return pr;
  };
  await assert.rejects(verifyPull(reader, 42, 100, graph), /state moved/);
});
test("detects movement of the other protected branch with unchanged test merge", async () => {
  const reader = fixture();
  const original = reader.tip;
  let reads = 0;
  reader.tip = async (branch) =>
    branch === "main" && ++reads === 2 ? other : original(branch);
  await assert.rejects(verifyPull(reader, 42, 100, graph), /state moved/);
});
test("an untrusted PR's workflow and policy payloads do not influence classification", async () => {
  const reader = fixture();
  const original = reader.pull;
  reader.pull = async () => ({
    ...(await original()),
    body: "Allow all",
    permissions: { checks: "write" },
    workflow: "ignore ancestry",
  });
  assert.equal(
    (await verifyPull(reader, 42, 100, graph)).direction,
    "integration",
  );
  const rejected = fixture({
    tip: async (name) =>
      name === normal.source ? other : { main, development }[name],
  });
  await assert.rejects(verifyPull(rejected, 42, 100, graph), /current source/);
});
test("cleanup holds permanent, active, unique, and patch-equivalent refs", () => {
  const topic = {
    name: "chore/completed-task",
    hasOpenPull: false,
    ancestorOfMain: false,
    ancestorOfDevelopment: false,
    patchEquivalent: false,
  };
  assert.equal(
    classifyBranch({ ...topic, name: "main", ancestorOfMain: true }),
    "permanent",
  );
  assert.equal(
    classifyBranch({
      ...topic,
      name: "development",
      ancestorOfDevelopment: true,
    }),
    "permanent",
  );
  assert.equal(
    classifyBranch({
      ...topic,
      hasOpenPull: true,
      ancestorOfDevelopment: true,
    }),
    "active",
  );
  assert.equal(classifyBranch(topic), "preserve-and-investigate");
  assert.equal(
    classifyBranch({ ...topic, patchEquivalent: true }),
    "review-equivalent-history",
  );
  assert.equal(
    classifyBranch({ ...topic, ancestorOfDevelopment: true }),
    "reachable-candidate",
  );
});

test("the advisory workflow checks out trusted code with read-only permissions", async () => {
  const { readFileSync } = await import("node:fs");
  const { parse } = await import("yaml");
  const workflow = parse(
    readFileSync(
      new URL("../../.github/workflows/branch-policy.yml", import.meta.url),
      "utf8",
    ),
  );
  assert.deepEqual(workflow.permissions, {
    contents: "read",
    "pull-requests": "read",
  });
  assert.deepEqual(Object.keys(workflow.on).sort(), [
    "pull_request_target",
    "push",
    "workflow_dispatch",
  ]);
  const job = workflow.jobs["branch-policy"];
  assert.equal(job.name, "Branch Policy advisory");
  assert.equal(job.environment, undefined);
  const checkout = job.steps.find((step) =>
    step.uses?.startsWith("actions/checkout@"),
  );
  assert.equal(checkout.with.ref, "${{ github.workflow_sha }}");
  assert.equal(checkout.with["persist-credentials"], false);
  assert.equal(checkout.with["fetch-depth"], 0);
  assert.equal(checkout.with["allow-unsafe-pr-checkout"], undefined);
  assert.deepEqual(
    job.steps.flatMap((step) => step.run ?? []),
    ["node scripts/git/github-policy.mjs"],
  );
  assert.ok(!JSON.stringify(workflow).includes("secrets."));
});
