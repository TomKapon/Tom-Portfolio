import assert from "node:assert/strict";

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
  current(app: Application): Promise<Deployment>;
  stage(app: Application, revision: string): Promise<Deployment>;
  verifyStaged(plan: ReleasePlan): Promise<void>;
  promote(app: Application, deployment: Deployment): Promise<void>;
  rollback(app: Application, deployment: Deployment): Promise<void>;
  verifyPublic(app: Application, restored: boolean): Promise<void>;
  verifyAutomaticAssignmentDisabled(app: Application): Promise<void>;
  report(message: string): void;
};

async function requireCurrent(
  operations: ReleaseOperations,
  app: Application,
  expected: Deployment,
) {
  const live = await operations.current(app);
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
    operations.report(
      `Current ${app}: ${previous[app].id} (${previous[app].revision})`,
    );
    await operations.verifyAutomaticAssignmentDisabled(app);
  }
  const staged = {
    api: await operations.stage("api", revision),
    web: await operations.stage("web", revision),
  };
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

export async function publishRelease(
  operations: ReleaseOperations,
  plan: ReleasePlan,
) {
  for (const app of applications) {
    await requireCurrent(operations, app, plan.previous[app]);
    await operations.verifyAutomaticAssignmentDisabled(app);
  }
  await operations.promote("api", plan.staged.api);
  await requireCurrent(operations, "api", plan.staged.api);
  await operations.verifyAutomaticAssignmentDisabled("api");
  await operations.verifyPublic("api", false);

  await requireCurrent(operations, "web", plan.previous.web);
  await operations.verifyAutomaticAssignmentDisabled("web");
  await operations.promote("web", plan.staged.web);
  await requireCurrent(operations, "web", plan.staged.web);
  await operations.verifyAutomaticAssignmentDisabled("web");
  await operations.verifyPublic("web", false);

  for (const app of applications) {
    await requireCurrent(operations, app, plan.staged[app]);
    operations.report(
      `Public ${app}: ${plan.staged[app].id} (${plan.revision})`,
    );
  }
}

export async function recoverRelease(
  operations: ReleaseOperations,
  plan: ReleasePlan,
) {
  const restoreOrder = ["web", "api"] as const;
  let phase: string = "checking both public aliases";
  try {
    for (const app of restoreOrder) {
      const live = await operations.current(app);
      assert.ok(
        [plan.previous[app].id, plan.staged[app].id].includes(live.id),
        `Unexpected public ${app} deployment ${live.id}. Investigate before restoring.`,
      );
    }

    for (const app of restoreOrder) {
      phase = `restoring ${app} to ${plan.previous[app].id}`;
      const live = await operations.current(app);
      if (live.id !== plan.previous[app].id) {
        assert.equal(
          live.id,
          plan.staged[app].id,
          `Unexpected public ${app} deployment`,
        );
        await operations.rollback(app, plan.previous[app]);
      }
      await requireCurrent(operations, app, plan.previous[app]);
    }
    for (const app of restoreOrder) {
      phase = `verifying restored ${app}`;
      await operations.verifyAutomaticAssignmentDisabled(app);
      await operations.verifyPublic(app, true);
      operations.report(
        `Verified restored ${app}: ${plan.previous[app].id} (${plan.previous[app].revision})`,
      );
    }
    for (const app of applications)
      await requireCurrent(operations, app, plan.previous[app]);
  } catch (error) {
    operations.report(
      `Recovery incomplete while ${phase}. Reconcile both aliases before retrying.`,
    );
    throw error;
  }
}
