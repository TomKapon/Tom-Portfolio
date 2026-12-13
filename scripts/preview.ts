import assert from "node:assert/strict";
import {
  deploymentOrigin,
  deploymentPattern,
  projectPattern,
  teamPattern,
  revisionPattern,
  record,
  readVercel,
} from "./release-boundaries.ts";
import { applications, type Pair } from "./release-plan.ts";

type Preview = {
  team: string;
  projects: Pair<string>;
  revision: string;
  run: string;
  results: Pair<unknown>;
};

// Keep bypass values out of this step. Publish neither URL until both provider reads pass.
export async function verifyPreviews(
  { team, projects, revision, run, results }: Preview,
  token: string,
) {
  assert.match(team, teamPattern);
  assert.match(revision, revisionPattern);
  assert.match(run, /^\d+\/\d+$/);
  assert.ok(token && projects.api !== projects.web);
  const identifiers = new Set<string>();
  const origins: Pair<string> = { api: "", web: "" };
  for (const app of applications) {
    assert.match(projects[app], projectPattern);
    const result = record(results[app]);
    const candidate = record(result.deployment ?? result);
    const id = candidate.id;
    assert.ok(
      typeof id === "string" &&
        deploymentPattern.test(id) &&
        !identifiers.has(id),
      "Invalid or repeated Preview ID",
    );
    identifiers.add(id);
    assert.ok(
      candidate.readyState === "READY" && candidate.target === null,
      "Expected a ready Preview",
    );
    const origin = deploymentOrigin(app, candidate.url);
    const live = await readVercel<Record<string, unknown>>(
      team,
      token,
      "deployment",
      id,
    );
    const meta = record(live.meta);
    assert.ok(
      live.id === id &&
        live.projectId === projects[app] &&
        live.ownerId === team &&
        record(live.team).id === team &&
        live.target === null &&
        live.readyState === "READY" &&
        typeof live.url === "string" &&
        "https://" + live.url === origin &&
        meta.portfolioPreviewSha === revision &&
        meta.portfolioPreviewRun === run &&
        (meta.githubCommitSha === undefined ||
          meta.githubCommitSha === revision) &&
        (live.gitSource == null || record(live.gitSource).sha === revision),
      "Preview identity verification failed",
    );
    origins[app] = origin;
  }
  return origins;
}
