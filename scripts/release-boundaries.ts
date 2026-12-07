import assert from "node:assert/strict";
import { appendFileSync } from "node:fs";
import { applications } from "./release-plan.ts";
import type {
  Application,
  Deployment,
  Pair,
  ReleasePlan,
} from "./release-plan.ts";
import { apex, publicApi, publicWeb } from "./release-runtime.ts";

export const deploymentPattern = /^dpl_[A-Za-z0-9]{1,64}$/;
export const projectPattern = /^prj_[A-Za-z0-9]{1,64}$/;
export const revisionPattern = /^[a-f0-9]{40}$/;
export const teamPattern = /^team_[A-Za-z0-9]{1,64}$/;
export const projectNames = {
  api: "tom-portfolio-api-preview",
  web: "tom-portfolio",
};

function matches(value: unknown, pattern: RegExp): value is string {
  return typeof value === "string" && pattern.test(value);
}

export function record(value: unknown): Record<string, unknown> {
  assert.ok(
    value && typeof value === "object" && !Array.isArray(value),
    "Expected a release record.",
  );
  return value as Record<string, unknown>;
}

export function deploymentOrigin(app: Application, value: unknown): string {
  const pattern =
    app === "api"
      ? /^https:\/\/tom-portfolio-api-preview-[a-z0-9]{8,}-tomkapons-projects\.vercel\.app$/
      : /^https:\/\/tom-portfolio-[a-z0-9]{8,}-tomkapons-projects\.vercel\.app$/;
  assert.ok(
    matches(value, pattern),
    "Expected an immutable HTTPS URL on the release project.",
  );
  return value;
}

const apiOrigin = "https://api.vercel.com";
const aliasHosts = [apex, publicWeb, publicApi].map(
  (origin) => new URL(origin).hostname,
);
type VercelEndpoint = "project" | "deployment" | "alias" | "deployments";

export function vercelRequestUrl(
  team: string,
  endpoint: VercelEndpoint,
  id: string,
  until?: number,
): URL {
  assert.ok(matches(team, teamPattern), "Invalid Vercel team ID.");
  assert.ok(
    until === undefined ||
      (endpoint === "deployments" && Number.isSafeInteger(until) && until > 0),
    "Invalid deployment history cursor.",
  );
  const url = new URL(apiOrigin);
  switch (endpoint) {
    case "project":
      assert.ok(matches(id, projectPattern), "Invalid Vercel project ID.");
      url.pathname = `/v9/projects/${id}`;
      break;
    case "deployment":
      assert.ok(
        matches(id, deploymentPattern),
        "Invalid Vercel deployment ID.",
      );
      url.pathname = `/v13/deployments/${id}`;
      break;
    case "alias":
      assert.ok(aliasHosts.includes(id), "Unexpected production alias.");
      url.pathname = `/v4/aliases/${id}`;
      break;
    case "deployments":
      assert.ok(matches(id, projectPattern), "Invalid Vercel project ID.");
      url.pathname = "/v7/deployments";
      url.searchParams.set("projectId", id);
      url.searchParams.set("target", "production");
      url.searchParams.set("state", "READY");
      url.searchParams.set("limit", "100");
      if (until !== undefined) url.searchParams.set("until", String(until));
      break;
    default:
      throw new Error("Unexpected Vercel API endpoint.");
  }
  url.searchParams.set("teamId", team);
  return url;
}

export async function readVercel<T>(
  team: string,
  token: string,
  endpoint: VercelEndpoint,
  id: string,
  until?: number,
): Promise<T> {
  const url = vercelRequestUrl(team, endpoint, id, until);
  const response = await fetch(url, {
    method: "GET",
    headers: { authorization: `Bearer ${token}` },
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  assert.ok(response.ok, "Vercel API read failed.");
  return record(await response.json()) as T;
}

type JournalContext = {
  revision: string;
  run: string;
  attempt: string;
  team: string;
  projects: Pair<string>;
};

export function parseReleaseJournal(
  source: string,
  expected: JournalContext,
): ReleasePlan {
  let parsed: unknown;
  try {
    parsed = JSON.parse(source);
  } catch {
    throw new Error("Invalid release journal JSON.");
  }
  const journal = record(parsed);
  const projects = record(journal.projects);
  const plan = record(journal.plan);
  assert.ok(
    journal.version === 1 &&
      journal.run === expected.run &&
      journal.attempt === expected.attempt &&
      journal.team === expected.team &&
      projects.api === expected.projects.api &&
      projects.web === expected.projects.web &&
      plan.revision === expected.revision,
    "Release journal does not match the requested run and projects.",
  );
  const ids = new Set<string>();
  function pair(input: unknown, staged: boolean): Pair<Deployment> {
    const deployments = record(input);
    function deployment(app: Application): Deployment {
      const { id, revision, origin } = record(deployments[app]);
      assert.ok(
        matches(id, deploymentPattern) && !ids.has(id),
        "Invalid or duplicate journal deployment ID.",
      );
      assert.ok(
        matches(revision, revisionPattern) &&
          (revision === expected.revision) === staged,
        "Invalid journal deployment revision.",
      );
      ids.add(id);
      return { id, revision, origin: deploymentOrigin(app, origin) };
    }
    return { api: deployment("api"), web: deployment("web") };
  }
  const previous = pair(plan.previous, false);
  const staged = pair(plan.staged, true);
  assert.ok(
    previous.api.revision === previous.web.revision,
    "Invalid prior deployment pair.",
  );
  return { revision: expected.revision, previous, staged };
}

export async function validateJournalDeployments(
  journal: ReleasePlan,
  run: string,
  readPage: (app: Application, until?: number) => Promise<unknown>,
  inspect: (
    app: Application,
    id: string,
    expectedRun?: string,
  ) => Promise<Deployment>,
): Promise<ReleasePlan> {
  async function lookup(app: Application) {
    const prior = journal.previous[app];
    const next = journal.staged[app];
    let previousId: string | undefined;
    let stagedId: string | undefined;
    let until: number | undefined;
    // Only provider-issued IDs can supply the subsequent deployment detail request.
    for (let page = 0; page < 10; page++) {
      const result = record(await readPage(app, until));
      assert.ok(
        Array.isArray(result.deployments),
        "Invalid Vercel deployment history.",
      );
      for (const item of result.deployments as unknown[]) {
        const entry = record(item);
        const { uid } = entry;
        assert.ok(
          matches(uid, deploymentPattern),
          "Invalid ID in Vercel deployment history.",
        );
        if (uid === prior.id) previousId = uid;
        if (uid === next.id) stagedId = uid;
      }
      if (previousId && stagedId) {
        const previous = await inspect(app, previousId);
        const staged = await inspect(app, stagedId, run);
        for (const [actual, expected] of [
          [previous, prior],
          [staged, next],
        ]) {
          assert.ok(
            actual.id === expected.id &&
              actual.revision === expected.revision &&
              actual.origin === expected.origin,
            "Vercel deployment identity does not match the journal.",
          );
        }
        return { previous, staged };
      }
      const cursor = record(result.pagination).next;
      if (cursor == null) break;
      assert.ok(
        typeof cursor === "number" &&
          Number.isSafeInteger(cursor) &&
          cursor > 0 &&
          (until === undefined || cursor < until),
        "Invalid Vercel deployment history cursor.",
      );
      until = cursor;
    }
    throw new Error(
      "Journal deployments were not found in the project production history.",
    );
  }

  const [api, web] = await Promise.all(applications.map(lookup));
  return {
    revision: api.staged.revision,
    previous: { api: api.previous, web: web.previous },
    staged: { api: api.staged, web: web.staged },
  };
}

const releaseMessages = {
  current: "Recorded the current production deployment.",
  staged: "Verified the staged production deployment.",
  compatible: "Verified staged runtime behavior and catalogue compatibility.",
  public: "Verified the promoted public deployment.",
  restored: "Verified the restored public deployment.",
  "recovery-incomplete":
    "Recovery is incomplete. Reconcile both public aliases before retrying.",
  failed:
    "Release operation failed. Review the last completed stage, release journal and Vercel activity.",
} as const;

export type ReleaseEvent = keyof typeof releaseMessages;

export function reportRelease(
  event: ReleaseEvent,
  app?: Application,
  deployment?: Deployment,
  summaryPath?: string,
): void {
  assert.ok(
    Object.hasOwn(releaseMessages, event),
    "Unknown release report event.",
  );
  const label = app === "api" ? "API" : app === "web" ? "Web" : undefined;
  assert.ok(app === undefined || label, "Unknown release application.");
  const heading = label
    ? `${label}: ${releaseMessages[event]}`
    : releaseMessages[event];
  // Summary files interpret Markdown. Write only predefined messages and app labels.
  if (summaryPath) appendFileSync(summaryPath, heading + "\n\n");
  // Console lines may be interpreted as workflow commands. Only display validated IDs and SHAs.
  if (
    deployment &&
    matches(deployment.id, deploymentPattern) &&
    matches(deployment.revision, revisionPattern)
  ) {
    console.info(`${heading} ${deployment.id} (${deployment.revision})`);
  } else {
    console.info(heading);
  }
}
