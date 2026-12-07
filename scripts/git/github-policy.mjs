import { readFileSync } from "node:fs";
import {
  evaluatePolicy,
  git,
  isAncestor,
  isExactSync,
  isSha,
  isTopic,
  protectedBranches,
  PolicyError,
  requirePolicy,
} from "./branch-policy.mjs";

const repository = "TomKapon/Tom-Portfolio";
const allowedRoots = protectedBranches.map((name) => `refs/heads/${name}`);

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
      requirePolicy(
        Number.isSafeInteger(number) && number > 0,
        "Invalid pull request number.",
      );
      return get(`/pulls/${number}`);
    },
    async tip(branch) {
      requirePolicy(
        protectedBranches.includes(branch) || isTopic(branch),
        "Disallowed branch reference.",
      );
      const result = await get(`/git/ref/heads/${branch}`);
      requirePolicy(
        result?.ref === `refs/heads/${branch}` &&
          result?.object?.type === "commit" &&
          isSha(result.object.sha),
        "GitHub returned an invalid branch reference.",
      );
      return result.object.sha;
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
        for (const pr of pulls)
          if (protectedBranches.includes(pr?.base?.ref))
            numbers.push(pr.number);
        if (pulls.length < 100) return numbers;
      }
      throw new Error("Open pull request inventory is incomplete.");
    },
  };
}

export async function verifyPull(reader, number, repositoryId, graph) {
  async function snapshot() {
    const [pr, main, development] = await Promise.all([
      reader.pull(number),
      reader.tip("main"),
      reader.tip("development"),
    ]);
    requirePolicy(
      pr?.number === number && pr.state === "open" && !pr.merged,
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
    const sourceTip =
      pr.head.ref === "main"
        ? main
        : pr.head.ref === "development"
          ? development
          : await reader.tip(pr.head.ref);
    return {
      repositoryId,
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
    env.GITHUB_REPOSITORY === repository &&
      Number.isSafeInteger(Number(env.GITHUB_REPOSITORY_ID)) &&
      Number(env.GITHUB_REPOSITORY_ID) > 0,
    "Unexpected workflow repository.",
  );
  requirePolicy(
    allowedRoots.includes(env.GITHUB_REF) &&
      isSha(env.GITHUB_WORKFLOW_SHA) &&
      git("rev-parse", "HEAD") === env.GITHUB_WORKFLOW_SHA,
    "Use the trusted workflow revision on a protected branch.",
  );
  requirePolicy(
    typeof env.GH_TOKEN === "string" && env.GH_TOKEN.length > 0,
    "Missing read-only Actions token.",
  );
  const reader = githubReader(env.GH_TOKEN);
  const event = JSON.parse(readFileSync(env.GITHUB_EVENT_PATH, "utf8"));
  requirePolicy(
    event?.repository?.id === Number(env.GITHUB_REPOSITORY_ID),
    "Unexpected event repository.",
  );
  let numbers;
  if (env.GITHUB_EVENT_NAME === "pull_request_target") {
    requirePolicy(
      env.GITHUB_REF === `refs/heads/${event.pull_request?.base?.ref}`,
      "Unexpected trusted base ref.",
    );
    numbers = [event.number];
  } else {
    requirePolicy(
      ["push", "workflow_dispatch"].includes(env.GITHUB_EVENT_NAME),
      "Unsupported policy event.",
    );
    numbers = await reader.openPulls();
  }

  let failures = 0;
  for (const number of numbers) {
    try {
      const result = await verifyPull(
        reader,
        number,
        Number(env.GITHUB_REPOSITORY_ID),
        { isAncestor, isExactSync },
      );
      console.log(
        `PR #${number} passed ${result.direction}: head=${result.head} base=${result.base} main=${result.main} development=${result.development} test-merge=${result.testMerge}`,
      );
    } catch (error) {
      failures++;
      // The PR number is numeric. Provider error bodies and event text are never logged.
      console.error(
        `PR #${Number.isSafeInteger(number) ? number : "unknown"}: ${error instanceof PolicyError ? error.message : "Unable to verify GitHub or Git snapshot data."}`,
      );
    }
  }
  if (failures) process.exitCode = 1;
}

if (process.env.GOVERNANCE_POLICY_RUN === "1") {
  await run().catch(() => {
    console.error(
      "Branch Policy gate could not verify trusted execution or complete the PR inventory.",
    );
    process.exitCode = 1;
  });
}
