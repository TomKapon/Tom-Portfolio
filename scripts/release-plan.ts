import assert from "node:assert/strict";
import type { ReleaseEvent } from "./release-boundaries.ts";

export const applications = ["api", "web"] as const;
export type Application = (typeof applications)[number];
export type Pair<T> = Record<Application, T>;
export type Deployment = { id: string; revision: string; origin: string };
export type ReleasePlan = {
  revision: string;
  previous: Pair<Deployment>;
  staged: Pair<Deployment>;
};

export type ReleaseOperations = {
  requireMain(revision: string): Promise<void>;
  verifyCandidate(app: Application, deployment: Deployment): Promise<void>;
  current(app: Application): Promise<Deployment>;
  stage(app: Application, revision: string): Promise<Deployment>;
  verifyStaged(plan: ReleasePlan): Promise<void>;
  promote(app: Application, deployment: Deployment): Promise<void>;
  rollback(app: Application, deployment: Deployment): Promise<void>;
  verifyPublic(app: Application, restored: boolean): Promise<void>;
  verifyAutomaticAssignmentDisabled(app: Application): Promise<void>;
  report(event: ReleaseEvent, app?: Application, deployment?: Deployment): void;
};

async function requireCurrent(
  operations: ReleaseOperations,
  app: Application,
  expected: Deployment,
) {
  const live = await operations.current(app);
  assert.equal(live.origin, expected.origin, `${app} immutable origin`);
  assert.equal(live.id, expected.id, `${app} public deployment ID`);
  assert.equal(live.revision, expected.revision, `${app} public revision`);
}

export async function prepareRelease(
  operations: ReleaseOperations,
  revision: string,
): Promise<ReleasePlan> {
  const previous = {
    api: await operations.current("api"),
    web: await operations.current("web"),
  };
  assert.equal(
    previous.api.revision,
    previous.web.revision,
    "Production is split. Resolve the prior release first.",
  );
  assert.notEqual(
    previous.api.revision,
    revision,
    "This revision is already public.",
  );
  for (const app of applications) {
    operations.report("current", app, previous[app]);
    await operations.verifyAutomaticAssignmentDisabled(app);
  }
  await operations.requireMain(revision);
  const api = await operations.stage("api", revision);
  await operations.requireMain(revision);
  const staged = { api, web: await operations.stage("web", revision) };
  for (const app of applications) {
    assert.equal(staged[app].revision, revision, `${app} staged revision`);
    assert.notEqual(
      staged[app].id,
      previous[app].id,
      `${app} must be separately staged`,
    );
    await requireCurrent(operations, app, previous[app]);
  }
  const plan = { revision, previous, staged };
  await operations.verifyStaged(plan);
  return plan;
}

// Check the API last. These are separate provider reads, so an operator lock is still necessary.
async function requirePair(
  operations: ReleaseOperations,
  expected: Pair<Deployment>,
) {
  for (const app of ["web", "api"] as const) {
    await operations.verifyAutomaticAssignmentDisabled(app);
    await requireCurrent(operations, app, expected[app]);
  }
}

export async function publishRelease(
  operations: ReleaseOperations,
  plan: ReleasePlan,
) {
  const { previous, staged, revision } = plan;
  await operations.verifyCandidate("api", staged.api);
  await operations.requireMain(revision);
  await requirePair(operations, previous);
  await operations.promote("api", staged.api);

  const interim = { api: staged.api, web: previous.web };
  await requirePair(operations, interim);
  await operations.verifyPublic("api", false);

  await operations.verifyCandidate("web", staged.web);
  await operations.requireMain(revision);
  await operations.verifyPublic("api", false);
  await requirePair(operations, interim);
  await operations.promote("web", staged.web);

  await requirePair(operations, staged);
  await operations.verifyPublic("web", false);
  await requirePair(operations, staged);
  for (const app of applications) operations.report("public", app, staged[app]);
}

export async function recoverRelease(
  operations: ReleaseOperations,
  plan: ReleasePlan,
) {
  const restoreOrder = ["web", "api"] as const;
  try {
    for (const app of restoreOrder) {
      const live = await operations.current(app);
      assert.ok(
        [plan.previous[app].id, plan.staged[app].id].includes(live.id),
        `Unexpected public ${app} deployment ${live.id}. Investigate before restoring.`,
      );
    }

    for (const app of restoreOrder) {
      const live = await operations.current(app);
      if (live.id !== plan.previous[app].id) {
        assert.equal(
          live.id,
          plan.staged[app].id,
          `Unexpected public ${app} deployment`,
        );
        assert.equal(live.revision, plan.staged[app].revision);
        assert.equal(live.origin, plan.staged[app].origin);
        if (app === "api")
          await requireCurrent(operations, "web", plan.previous.web);
        await operations.rollback(app, plan.previous[app]);
      }
      await requireCurrent(operations, app, plan.previous[app]);
    }
    for (const app of restoreOrder) {
      await operations.verifyAutomaticAssignmentDisabled(app);
      await operations.verifyPublic(app, true);
      operations.report("restored", app, plan.previous[app]);
    }
    for (const app of applications)
      await requireCurrent(operations, app, plan.previous[app]);
  } catch (error) {
    operations.report("recovery-incomplete");
    throw error;
  }
}
