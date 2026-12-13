import { readFileSync } from "node:fs";
import {
  evaluatePolicy,
  git,
  isAncestor,
  isExactSync,
  isSha,
  isTopic,
  isDependencyBranch,
  protectedBranches,
  PolicyError,
  requirePolicy,
} from "./branch-policy.mjs";

const repository = "TomKapon/Tom-Portfolio";
const defaultBranch = "development";
const allowedRoots = protectedBranches.map((name) => `refs/heads/${name}`);
const isPullNumber = (number) => Number.isSafeInteger(number) && number > 0;
const isBranch = (branch) =>
  protectedBranches.includes(branch) ||
  isTopic(branch) ||
  isDependencyBranch(branch);

function dependabot(user) {
  return (
    user?.login === "dependabot[bot]" &&
    user.id === 49699333 &&
    user.type === "Bot"
  );
}

async function verifiedDependency(reader, pr, development) {
  if (!isDependencyBranch(pr.head.ref)) return false;
  requirePolicy(
    pr.base.ref === "development" &&
      dependabot(pr.user) &&
      pr.commits === 1 &&
      isSha(pr.head.sha),
    "Expected a Dependabot PR to development with one signed update.",
  );
  const head = await reader.dependencyCommit(pr.head.sha);
  requirePolicy(
    head?.sha === pr.head.sha &&
      dependabot(head.author) &&
      head.committer?.login === "web-flow" &&
      head.commit?.verification?.verified === true &&
      Array.isArray(head.parents) &&
      head.parents.length === 1 &&
      head.parents[0]?.sha === development,
    "Invalid Dependabot head identity or parent.",
  );
  const allowed = new Set([
    "package.json",
    "apps/web/package.json",
    "apps/api/package.json",
    "packages/content/package.json",
    "pnpm-lock.yaml",
  ]);
  requirePolicy(
    Array.isArray(head.files) &&
      head.files.length === pr.changed_files &&
      head.files.length > 0 &&
      head.files.every(
        (file) => file?.status === "modified" && allowed.has(file.filename),
      ) &&
      head.files.some((file) => file.filename === "pnpm-lock.yaml"),
    "Unexpected dependency update files.",
  );
  return true;
}

export function selectPullRequest(env, event, checkedOut) {
  const repositoryId = Number(env.GITHUB_REPOSITORY_ID);
  requirePolicy(
    env.GITHUB_REPOSITORY === repository && isPullNumber(repositoryId),
    "Unexpected workflow repository.",
  );
  requirePolicy(
    allowedRoots.includes(env.GITHUB_REF) &&
      env.GITHUB_WORKFLOW_REF ===
        `${repository}/.github/workflows/branch-policy.yml@${env.GITHUB_REF}` &&
      isSha(env.GITHUB_WORKFLOW_SHA) &&
      checkedOut === env.GITHUB_WORKFLOW_SHA,
    "Use the trusted workflow revision on a protected branch.",
  );
  requirePolicy(
    event?.repository?.id === repositoryId,
    "Unexpected event repository.",
  );
  if (env.GITHUB_EVENT_NAME === "pull_request_target") {
    requirePolicy(
      env.GITHUB_REF === `refs/heads/${defaultBranch}` &&
        event.repository.default_branch === defaultBranch,
      "Pull request policy must run from the repository's trusted default branch.",
    );
    const target = event.pull_request?.base?.ref;
    requirePolicy(
      protectedBranches.includes(target) && target === env.GITHUB_BASE_REF,
      "Unexpected pull request destination.",
    );
    requirePolicy(isPullNumber(event.number), "Invalid pull request number.");
    return { number: event.number, target };
  }
  requirePolicy(
    ["push", "workflow_dispatch"].includes(env.GITHUB_EVENT_NAME),
    "Unsupported policy event.",
  );
  return null;
}

export function ensureGitCommits(revisions, runGit = git) {
  requirePolicy(revisions.every(isSha), "Invalid commit ID for Git ancestry.");
  const missing = [...new Set(revisions)].filter((sha) => {
    let type;
    try {
      type = runGit("cat-file", "-t", sha);
    } catch {
      return true;
    }
    requirePolicy(type === "commit", "Expected a Git commit object.");
    return false;
  });
  if (missing.length === 0) return;
  runGit(
    "-c",
    "credential.helper=",
    "-c",
    "http.followRedirects=false",
    "fetch",
    "--no-tags",
    "--no-write-fetch-head",
    "--no-recurse-submodules",
    "--",
    `https://github.com/${repository}.git`,
    ...missing,
  );
  for (const sha of missing)
    requirePolicy(
      runGit("cat-file", "-t", sha) === "commit",
      "Expected a Git commit object after fetch.",
    );
}

export function githubReader(token) {
  async function get(path) {
    const response = await fetch(
      `https://api.github.com/repos/${repository}${path}`,
      {
        redirect: "error",
        headers: {
          authorization: `Bearer ${token}`,
          accept: "application/vnd.github+json",
        },
        signal: AbortSignal.timeout(15_000),
      },
    );
    requirePolicy(
      response.ok,
      `GitHub verification request failed with HTTP ${response.status}.`,
    );
    return response.json();
  }
  return {
    pull(number) {
      requirePolicy(isPullNumber(number), "Invalid pull request number.");
      return get(`/pulls/${number}`);
    },
    async tip(branch) {
      requirePolicy(isBranch(branch), "Disallowed branch reference.");
      const result = await get(`/git/ref/heads/${branch}`);
      requirePolicy(
        result?.ref === `refs/heads/${branch}` &&
          result?.object?.type === "commit" &&
          isSha(result.object.sha),
        "GitHub returned an invalid branch reference.",
      );
      return result.object.sha;
    },
    dependencyCommit(sha) {
      requirePolicy(isSha(sha), "Invalid dependency commit.");
      return get(`/commits/${sha}`);
    },
    commit(sha) {
      requirePolicy(isSha(sha), "Missing current GitHub test merge commit.");
      return get(`/git/commits/${sha}`);
    },
    async openPulls() {
      const numbers = [];
      for (let page = 1; page <= 10; page++) {
        const pulls = await get(`/pulls?state=open&per_page=100&page=${page}`);
        requirePolicy(
          Array.isArray(pulls),
          "GitHub returned an invalid pull request list.",
        );
        for (const pr of pulls) {
          requirePolicy(
            isPullNumber(pr?.number) &&
              typeof pr.base?.ref === "string" &&
              pr.base.ref.length > 0,
            "GitHub returned invalid pull request metadata.",
          );
          if (protectedBranches.includes(pr.base.ref)) numbers.push(pr.number);
        }
        if (pulls.length < 100) return numbers;
      }
      throw new Error("Open pull request inventory is incomplete.");
    },
  };
}

export async function verifyPull(
  reader,
  number,
  repositoryId,
  graph,
  expectedTarget,
) {
  async function snapshot() {
    const [pr, main, development] = await Promise.all([
      reader.pull(number),
      reader.tip("main"),
      reader.tip("development"),
    ]);
    requirePolicy(
      pr?.number === number && pr.state === "open" && pr.merged === false,
      "The pull request is not open.",
    );
    requirePolicy(
      pr.head?.repo?.id === repositoryId && pr.base?.repo?.id === repositoryId,
      "Both PR branches must belong to this repository.",
    );
    requirePolicy(
      protectedBranches.includes(pr.base.ref),
      "Destination must be main or development.",
    );
    requirePolicy(
      expectedTarget === undefined || pr.base.ref === expectedTarget,
      "Pull request destination changed since the event.",
    );
    requirePolicy(isBranch(pr.head.ref), "Disallowed source branch reference.");
    const sourceTip =
      pr.head.ref === "main"
        ? main
        : pr.head.ref === "development"
          ? development
          : await reader.tip(pr.head.ref);
    return {
      repositoryId,
      verifiedDependency: await verifiedDependency(reader, pr, development),
      headRepositoryId: pr.head.repo.id,
      baseRepositoryId: pr.base.repo.id,
      source: pr.head.ref,
      target: pr.base.ref,
      head: pr.head.sha,
      base: pr.base.sha,
      testMerge: pr.merge_commit_sha,
      sourceTip,
      main,
      development,
    };
  }

  const input = await snapshot();
  const direction = await evaluatePolicy(input, graph);
  requirePolicy(
    isSha(input.testMerge),
    "Current GitHub test merge is unavailable. Retry after GitHub recomputes mergeability.",
  );
  const merge = await reader.commit(input.testMerge);
  requirePolicy(
    merge?.sha === input.testMerge &&
      Array.isArray(merge.parents) &&
      merge.parents.length === 2 &&
      merge.parents[0]?.sha === input.base &&
      merge.parents[1]?.sha === input.head,
    "GitHub's test merge does not match the current base and head.",
  );
  const rechecked = await snapshot();
  requirePolicy(
    Object.keys(input).every((key) => input[key] === rechecked[key]),
    "PR or protected branch state moved during validation. Retry against current refs.",
  );
  return { ...input, direction };
}

async function run() {
  const env = process.env;
  requirePolicy(
    typeof env.GH_TOKEN === "string" && env.GH_TOKEN.length > 0,
    "Missing read-only Actions token.",
  );
  const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, "utf8"));
  const selection = selectPullRequest(env, event, git("rev-parse", "HEAD"));
  const reader = githubReader(env.GH_TOKEN);
  const numbers = selection ? [selection.number] : await reader.openPulls();
  const graph = {
    isAncestor(older, newer) {
      ensureGitCommits([older, newer]);
      return isAncestor(older, newer);
    },
    isExactSync,
  };

  let failures = 0;
  for (const number of numbers) {
    try {
      const result = await verifyPull(
        reader,
        number,
        Number(env.GITHUB_REPOSITORY_ID),
        graph,
        selection?.target,
      );
      console.log(
        `PR #${number} passed ${result.direction}: head=${result.head} base=${result.base} main=${result.main} development=${result.development} test-merge=${result.testMerge}`,
      );
    } catch (error) {
      failures++;
      // The PR number is numeric. Provider error bodies and event text are never logged.
      console.error(
        `PR #${isPullNumber(number) ? number : "unknown"}: ${error instanceof PolicyError ? error.message : "Unable to verify GitHub or Git snapshot data."}`,
      );
    }
  }
  if (failures) process.exitCode = 1;
}

if (process.env.GOVERNANCE_POLICY_RUN === "1") {
  await run().catch(() => {
    console.error(
      "Branch Policy advisory could not verify trusted execution or complete the PR inventory.",
    );
    process.exitCode = 1;
  });
}
