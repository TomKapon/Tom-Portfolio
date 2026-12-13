import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { setTimeout } from "node:timers/promises";
import {
  prepareRelease,
  publishRelease,
  recoverRelease,
} from "./release-plan.ts";
import type {
  Application,
  Deployment,
  ReleaseOperations,
  ReleasePlan,
} from "./release-plan.ts";
import {
  apex,
  checkReleaseApi,
  checkReleaseWeb,
  publicApi,
  publicWeb,
  verifyCandidateCatalogue,
  verifyCatalogueCompatibility,
} from "./release-runtime.ts";
import {
  deploymentOrigin,
  deploymentPattern,
  parseReleaseJournal,
  projectNames,
  projectPattern,
  readVercel,
  record,
  reportRelease,
  revisionPattern,
  teamPattern,
  validateJournalDeployments,
} from "./release-boundaries.ts";

const env = process.env;
function required(key: string, pattern?: RegExp) {
  const value = env[key];
  assert.ok(
    value && (!pattern || pattern.test(value)),
    `Missing or invalid ${key}`,
  );
  return value;
}

const action = process.argv[2];
assert.equal(env.GITHUB_EVENT_NAME, "workflow_dispatch", "Manual release only");
assert.equal(
  env.GITHUB_REF,
  "refs/heads/main",
  "Production releases require main",
);
const revision = required("GITHUB_SHA", revisionPattern);
const checkedOutRevision = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
assert.equal(
  checkedOutRevision,
  revision,
  "Checkout must match the workflow revision",
);
const team = required("VERCEL_ORG_ID", teamPattern);
const token = required("VERCEL_TOKEN");
const temp = required("RUNNER_TEMP");
const planPath = join(temp, "portfolio-release.json");
const recoveryPath = join(temp, "portfolio-recovery", "portfolio-release.json");
const targets = {
  api: {
    name: projectNames.api,
    origin: publicApi,
    framework: "express",
    id: required("VERCEL_API_PROJECT_ID", projectPattern),
  },
  web: {
    name: projectNames.web,
    origin: publicWeb,
    framework: "nextjs",
    id: required("VERCEL_WEB_PROJECT_ID", projectPattern),
  },
};
assert.notEqual(
  targets.api.id,
  targets.web.id,
  "Production project IDs must be distinct",
);

const report: ReleaseOperations["report"] = (event, app, deployment) =>
  reportRelease(event, app, deployment, env.GITHUB_STEP_SUMMARY);

async function project(app: Application) {
  const target = targets[app];
  const value = await readVercel<{
    id: string;
    name: string;
    accountId: string;
    rootDirectory: string;
    framework: string;
    nodeVersion: string;
    sourceFilesOutsideRootDirectory: boolean;
    autoAssignCustomDomains?: boolean;
    lastAliasRequest?: { jobStatus?: string };
    rollingRelease?: unknown;
  }>(team, token, "project", target.id);
  assert.ok(
    value.id === target.id &&
      value.name === target.name &&
      value.accountId === team &&
      value.rootDirectory === `apps/${app}` &&
      value.framework === target.framework &&
      value.nodeVersion === "24.x" &&
      value.sourceFilesOutsideRootDirectory === true,
    `Unexpected production project settings for ${app}`,
  );
  return value;
}

async function inspectDeployment(
  app: Application,
  id: string,
  expectedRun?: string,
): Promise<Deployment> {
  assert.match(id, deploymentPattern, "Invalid deployment ID");
  const value = await readVercel<{
    id: string;
    url: string;
    target: string;
    readyState: string;
    ownerId?: string;
    projectId?: string;
    project?: { id: string };
    meta?: Record<string, string>;
    gitSource?: { sha?: string };
  }>(team, token, "deployment", id);
  assert.ok(
    value.id === id &&
      (value.projectId ?? value.project?.id) === targets[app].id &&
      value.target === "production" &&
      value.readyState === "READY" &&
      value.ownerId === team,
    `Deployment ${id} must be READY in the intended production project`,
  );
  if (expectedRun) {
    assert.ok(
      value.meta?.portfolioReleaseRun === expectedRun,
      `Deployment ${id} does not belong to this release attempt`,
    );
  }
  const sha =
    value.meta?.portfolioReleaseSha ??
    value.gitSource?.sha ??
    value.meta?.githubCommitSha;
  assert.ok(
    typeof sha === "string" && revisionPattern.test(sha),
    `Deployment ${id} has no usable revision`,
  );
  assert.ok(typeof value.url === "string", "Missing Vercel deployment URL.");
  return {
    id,
    revision: sha,
    origin: deploymentOrigin(app, `https://${value.url}`),
  };
}

async function alias(origin: string) {
  const hostname = new URL(origin).hostname;
  const value = await readVercel<{
    alias: string;
    projectId: string;
    deploymentId: string;
    redirect?: string;
    redirectStatusCode?: number;
    deletedAt?: number;
  }>(team, token, "alias", hostname);
  assert.ok(
    value.alias === hostname && !value.deletedAt,
    `Unexpected alias record for ${hostname}`,
  );
  return value;
}

async function current(app: Application) {
  const state = await project(app);
  assert.ok(
    !state.rollingRelease &&
      !["pending", "in-progress"].includes(
        state.lastAliasRequest?.jobStatus ?? "",
      ),
    `Vercel is still changing ${app} routing. Check provider status before continuing.`,
  );
  const record = await alias(targets[app].origin);
  assert.ok(
    record.projectId === targets[app].id && !record.redirect,
    `Invalid public alias for ${app}`,
  );
  if (app === "web") {
    const redirect = await alias(apex);
    assert.ok(
      redirect.projectId === targets.web.id &&
        redirect.redirect === new URL(publicWeb).hostname,
      "Apex must redirect to the production web domain",
    );
  }
  return inspectDeployment(app, record.deploymentId);
}

function runVercel(app: Application, args: string[], timeout: number) {
  const cliEnv: NodeJS.ProcessEnv = {
    ...env,
    VERCEL_PROJECT_ID: targets[app].id,
  };
  delete cliEnv.VERCEL_WEB_RELEASE_BYPASS;
  delete cliEnv.VERCEL_API_RELEASE_BYPASS;
  try {
    return execFileSync(
      "pnpm",
      ["exec", "vercel", ...args, "--scope", team, "--non-interactive"],
      {
        env: cliEnv,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
        timeout,
      },
    );
  } catch (cause) {
    const failure = cause as {
      status?: number;
      signal?: string;
      code?: string;
    };
    throw new Error(
      `Vercel ${args[0]} for ${app} failed (${failure.status ?? failure.signal ?? failure.code ?? "unknown"}). Check the Vercel project activity before retrying.`,
    );
  }
}

async function stage(app: Application, sha: string) {
  const directory = mkdtempSync(join(temp, "portfolio-source-"));
  const archive = directory + ".tar";
  const run = `${required("GITHUB_RUN_ID", /^\d+$/)}/${required("GITHUB_RUN_ATTEMPT", /^\d+$/)}`;
  try {
    execFileSync("git", ["archive", "--output", archive, sha]);
    execFileSync("tar", ["-xf", archive, "-C", directory]);
    const result = record(
      JSON.parse(
        runVercel(
          app,
          [
            "deploy",
            directory,
            "--prod",
            "--skip-domain",
            "--yes",
            "--project",
            targets[app].id,
            "--meta",
            `portfolioReleaseSha=${sha}`,
            "--meta",
            `portfolioReleaseRun=${run}`,
            "--json",
          ],
          12 * 60_000,
        ),
      ),
    );
    const candidate = record(result.deployment ?? result);
    assert.ok(
      typeof candidate.id === "string" &&
        candidate.target === "production" &&
        candidate.readyState === "READY",
      `No ready staged deployment for ${app}`,
    );
    const origin = deploymentOrigin(app, candidate.url);
    const deployment = await inspectDeployment(app, candidate.id, run);
    assert.ok(
      deployment.origin === origin && deployment.revision === sha,
      `Unexpected staged URL or revision for ${app}`,
    );
    report("staged", app, deployment);
    return deployment;
  } finally {
    rmSync(directory, { recursive: true, force: true });
    rmSync(archive, { force: true });
  }
}

async function requireDeployment(
  app: Application,
  expected: Deployment,
  expectedRun?: string,
) {
  const actual = await inspectDeployment(app, expected.id, expectedRun);
  assert.ok(
    actual.origin === expected.origin && actual.revision === expected.revision,
    `Unexpected deployment identity for ${app}`,
  );
}

function bypass(app: Application) {
  return {
    "x-vercel-protection-bypass": required(
      app === "web" ? "VERCEL_WEB_RELEASE_BYPASS" : "VERCEL_API_RELEASE_BYPASS",
    ),
  };
}

const operations: ReleaseOperations = {
  current,
  async requireMain(sha) {
    const ref = "refs/heads/main";
    const output = execFileSync(
      "git",
      [
        "-c",
        "credential.helper=",
        "-c",
        "http.followRedirects=false",
        "ls-remote",
        "--exit-code",
        "--refs",
        "https://github.com/TomKapon/Tom-Portfolio.git",
        ref,
      ],
      { encoding: "utf8", timeout: 15_000 },
    );
    assert.equal(
      output.trim(),
      sha + "\t" + ref,
      "Workflow revision is no longer the main tip",
    );
  },
  verifyCandidate: requireDeployment,
  stage,
  async verifyStaged(plan) {
    const previous = await checkReleaseApi(publicApi);
    const candidate = await checkReleaseApi(
      plan.staged.api.origin,
      bypass("api"),
    );
    verifyCatalogueCompatibility(previous, candidate);
    await checkReleaseWeb(publicWeb, previous, undefined, true);
    await checkReleaseWeb(plan.staged.web.origin, candidate, bypass("web"));
    report("compatible");
  },
  async promote(app, deployment) {
    runVercel(
      app,
      ["promote", deployment.id, "--yes", "--timeout", "2m"],
      150_000,
    );
  },
  async rollback(app, deployment) {
    await requireDeployment(app, deployment);
    try {
      runVercel(app, ["rollback", deployment.id, "--timeout", "2m"], 150_000);
    } catch (error) {
      // A failed CLI response can arrive after Vercel moved the alias.
      if ((await current(app)).id !== deployment.id) throw error;
    }
  },
  async verifyPublic(app, restored) {
    for (let attempt = 1; ; attempt++) {
      try {
        const catalogue = await checkReleaseApi(publicApi);
        if (!restored) verifyCandidateCatalogue(catalogue);
        if (app === "web")
          await checkReleaseWeb(publicWeb, catalogue, undefined, restored);
        return;
      } catch (error) {
        if (attempt === 3) throw error;
        await setTimeout(2_000);
      }
    }
  },
  async verifyAutomaticAssignmentDisabled(app) {
    assert.ok(
      (await project(app)).autoAssignCustomDomains === false,
      `Automatic production domain assignment for ${app} must be disabled. Check the project and release activity in Vercel.`,
    );
  },
  report,
};

async function readPlan(
  path: string,
  sha: string,
  run: string,
  attempt: string,
): Promise<ReleasePlan> {
  const journal = parseReleaseJournal(readFileSync(path, "utf8"), {
    revision: sha,
    run,
    attempt,
    team,
    projects: { api: targets.api.id, web: targets.web.id },
  });
  return validateJournalDeployments(
    journal,
    `${run}/${attempt}`,
    (app, until) =>
      readVercel(team, token, "deployments", targets[app].id, until),
    inspectDeployment,
  );
}

async function execute() {
  const run = required("GITHUB_RUN_ID", /^\d+$/);
  const attempt = required("GITHUB_RUN_ATTEMPT", /^\d+$/);
  if (action === "prepare") {
    bypass("api");
    bypass("web");
    const plan = await prepareRelease(operations, revision);
    writeFileSync(
      planPath,
      JSON.stringify({
        version: 1,
        run,
        attempt,
        team,
        projects: { api: targets.api.id, web: targets.web.id },
        plan,
      }),
      { flag: "wx", mode: 0o600 },
    );
    return;
  }
  if (action === "recover-prior") {
    const previousRun = required("RECOVERY_RUN_ID", /^\d+$/);
    const previousAttempt = required("RECOVERY_RUN_ATTEMPT", /^\d+$/);
    const previousRevision = required("RECOVERY_SHA", revisionPattern);
    await recoverRelease(
      operations,
      await readPlan(
        recoveryPath,
        previousRevision,
        previousRun,
        previousAttempt,
      ),
    );
    return;
  }
  const plan = await readPlan(planPath, revision, run, attempt);
  if (action === "publish") await publishRelease(operations, plan);
  else if (action === "recover") await recoverRelease(operations, plan);
  else throw new Error("Unknown release action");
}

await execute().catch(() => {
  // Exceptions can include provider response text, a journal value or a credential.
  report("failed");
  process.exitCode = 1;
});
