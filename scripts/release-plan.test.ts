import { describe, expect, it, vi } from "vitest";
import {
  prepareRelease,
  publishRelease,
  recoverRelease,
} from "./release-plan.ts";
import type { Pair, Deployment, ReleaseOperations } from "./release-plan.ts";
import { projects } from "../packages/content/src/projects.ts";
import { verifyCatalogueCompatibility } from "./release-runtime.ts";

const revision = "new";
const previous: Pair<Deployment> = {
  api: { id: "api-old", revision: "old", origin: "api" },
  web: { id: "web-old", revision: "old", origin: "web" },
};
const staged: Pair<Deployment> = {
  api: { id: "api-new", revision, origin: "api-staged" },
  web: { id: "web-new", revision, origin: "web-staged" },
};
const journal = { revision, previous, staged };

function fixture(initial = previous) {
  const live = { ...initial };
  const calls: string[] = [];
  const operations = {
    requireMain: vi.fn<ReleaseOperations["requireMain"]>(async () => {}),
    verifyCandidate: vi.fn<ReleaseOperations["verifyCandidate"]>(
      async () => {},
    ),
    current: vi.fn<ReleaseOperations["current"]>(async (app) => live[app]),
    stage: vi.fn<ReleaseOperations["stage"]>(async (app) => {
      calls.push(`stage:${app}`);
      return staged[app];
    }),
    verifyStaged: vi.fn<ReleaseOperations["verifyStaged"]>(async () => {
      calls.push("verify-staged");
    }),
    promote: vi.fn<ReleaseOperations["promote"]>(async (app, deployment) => {
      live[app] = deployment;
      calls.push(`promote:${app}`);
    }),
    rollback: vi.fn<ReleaseOperations["rollback"]>(async (app, deployment) => {
      live[app] = deployment;
      calls.push(`rollback:${app}`);
    }),
    verifyPublic: vi.fn<ReleaseOperations["verifyPublic"]>(
      async (app, restored) => {
        calls.push(`${restored ? "verify-restored" : "verify-public"}:${app}`);
      },
    ),
    verifyAutomaticAssignmentDisabled: vi.fn<
      ReleaseOperations["verifyAutomaticAssignmentDisabled"]
    >(async () => {}),
    report: vi.fn<ReleaseOperations["report"]>(),
  };
  return { operations, live, calls };
}

describe("production release", () => {
  it("stages and checks both builds before publishing API and web in order", async () => {
    const { operations, live, calls } = fixture();
    const plan = await prepareRelease(operations, revision);
    expect(plan).toEqual(journal);
    expect(live).toEqual(previous);
    await publishRelease(operations, plan);
    expect(calls).toEqual([
      "stage:api",
      "stage:web",
      "verify-staged",
      "promote:api",
      "verify-public:api",
      "verify-public:api",
      "promote:web",
      "verify-public:web",
    ]);
    expect(live).toEqual(staged);
  });

  it("stops when the web stage fails after staging the API", async () => {
    const { operations, live } = fixture();
    operations.stage
      .mockResolvedValueOnce(staged.api)
      .mockRejectedValueOnce(new Error("web build failed"));
    await expect(prepareRelease(operations, revision)).rejects.toThrow(
      "web build failed",
    );
    expect(live).toEqual(previous);
    expect(operations.promote).not.toHaveBeenCalled();
  });

  it("rejects an incompatible API before promotion", async () => {
    const { operations, live } = fixture();
    operations.verifyStaged.mockImplementation(async () => {
      verifyCatalogueCompatibility(projects, projects.slice(1));
    });
    await expect(prepareRelease(operations, revision)).rejects.toThrow(
      "retain the existing route",
    );
    expect(live).toEqual(previous);
    expect(operations.promote).not.toHaveBeenCalled();
  });

  it("rejects a catalogue that disagrees with the new frontend even if old routes remain", () => {
    const candidate = projects.map((project) => ({
      ...project,
      title: "Unexpected",
    }));
    expect(() => verifyCatalogueCompatibility(projects, candidate)).toThrow(
      "match the catalogue",
    );
  });

  it("rejects a new release if production starts on two revisions", async () => {
    const { operations } = fixture({ api: staged.api, web: previous.web });
    await expect(prepareRelease(operations, revision)).rejects.toThrow(
      "Production is split",
    );
    expect(operations.stage).not.toHaveBeenCalled();
  });

  it("stops if the public deployments change while the journal is being saved", async () => {
    const { operations, live } = fixture();
    const plan = await prepareRelease(operations, revision);
    live.web = { ...previous.web, id: "other-web" };
    await expect(publishRelease(operations, plan)).rejects.toThrow(
      "web public deployment ID",
    );
    expect(operations.promote).not.toHaveBeenCalled();
  });

  it("handles API promotion failure with both public deployments unchanged", async () => {
    const { operations, live } = fixture();
    operations.promote.mockRejectedValueOnce(new Error("API promotion failed"));
    await expect(publishRelease(operations, journal)).rejects.toThrow(
      "API promotion failed",
    );
    await recoverRelease(operations, journal);
    expect(operations.rollback).not.toHaveBeenCalled();
    expect(operations.promote).toHaveBeenCalledTimes(1);
    expect(live).toEqual(previous);
  });

  it("restores the API if the public API contract fails", async () => {
    const { operations, live } = fixture();
    operations.verifyPublic.mockRejectedValueOnce(
      new Error("API contract failed"),
    );
    await expect(publishRelease(operations, journal)).rejects.toThrow(
      "API contract failed",
    );
    await recoverRelease(operations, journal);
    expect(operations.rollback.mock.calls).toEqual([["api", previous.api]]);
    expect(live).toEqual(previous);
  });

  it("restores both deployments if web promotion moved the alias before reporting failure", async () => {
    const { operations, live } = fixture();
    const promote = operations.promote.getMockImplementation()!;
    operations.promote.mockImplementation(async (app, deployment) => {
      await promote(app, deployment);
      if (app === "web") throw new Error("web promotion failed");
    });
    await expect(publishRelease(operations, journal)).rejects.toThrow(
      "web promotion failed",
    );
    await recoverRelease(operations, journal);
    expect(operations.rollback.mock.calls).toEqual([
      ["web", previous.web],
      ["api", previous.api],
    ]);
    expect(live).toEqual(previous);
  });

  it("restores both deployments if the public web verification fails", async () => {
    const { operations, live, calls } = fixture();
    operations.verifyPublic
      .mockResolvedValueOnce()
      .mockResolvedValueOnce()
      .mockRejectedValueOnce(new Error("canonical mismatch"));
    await expect(publishRelease(operations, journal)).rejects.toThrow(
      "canonical mismatch",
    );
    await recoverRelease(operations, journal);
    expect(calls.slice(-4)).toEqual([
      "rollback:web",
      "rollback:api",
      "verify-restored:web",
      "verify-restored:api",
    ]);
    expect(live).toEqual(previous);
  });

  it("recovers from cancellation after API promotion and can safely repeat recovery", async () => {
    const { operations, live } = fixture({
      api: staged.api,
      web: previous.web,
    });
    await recoverRelease(operations, structuredClone(journal));
    await recoverRelease(operations, structuredClone(journal));
    expect(operations.rollback.mock.calls).toEqual([["api", previous.api]]);
    expect(live).toEqual(previous);
  });

  it("reports incomplete recovery and retains the new API if web rollback fails", async () => {
    const { operations, live } = fixture(staged);
    operations.rollback.mockRejectedValueOnce(
      new Error("Vercel rejected rollback"),
    );
    await expect(recoverRelease(operations, journal)).rejects.toThrow(
      "Vercel rejected rollback",
    );
    expect(operations.rollback.mock.calls).toEqual([["web", previous.web]]);
    expect(operations.report).toHaveBeenCalledWith("recovery-incomplete");
    expect(live).toEqual(staged);
  });

  it("leaves a later unrelated deployment untouched", async () => {
    const { operations } = fixture({
      api: staged.api,
      web: { ...staged.web, id: "later-web" },
    });
    await expect(recoverRelease(operations, journal)).rejects.toThrow(
      "Unexpected public web deployment",
    );
    expect(operations.rollback).not.toHaveBeenCalled();
  });

  it("halts before web promotion if API promotion enables auto-assignment", async () => {
    const { operations, live } = fixture();
    operations.verifyAutomaticAssignmentDisabled.mockImplementation(
      async (app) => {
        if (app === "api" && live.api.id === staged.api.id)
          throw new Error("automatic assignment enabled");
      },
    );
    await expect(publishRelease(operations, journal)).rejects.toThrow(
      "automatic assignment enabled",
    );
    await recoverRelease(operations, journal);
    expect(operations.promote.mock.calls).toEqual([["api", staged.api]]);
    expect(live).toEqual(previous);
  });
});

it.each([
  "alias",
  "revision",
  "assignment",
  "compatibility",
  "web alias",
  "main",
])(
  "halts before web promotion on %s drift after the API probe",
  async (drift) => {
    const { operations, live } = fixture();
    operations.verifyPublic.mockImplementationOnce(async () => {
      switch (drift) {
        case "alias":
          live.api = previous.api;
          break;
        case "revision":
          live.api = { ...staged.api, revision: "other" };
          break;
        case "web alias":
          live.web = { ...previous.web, id: "unrelated" };
          break;
        case "assignment":
          operations.verifyAutomaticAssignmentDisabled.mockImplementation(
            async (app) => {
              if (app === "api") throw new Error("assignment enabled");
            },
          );
          break;
        case "compatibility":
          operations.verifyPublic.mockRejectedValueOnce(
            new Error("catalogue changed"),
          );
          break;
        case "main":
          operations.requireMain.mockRejectedValueOnce(new Error("new tip"));
      }
    });
    await expect(publishRelease(operations, journal)).rejects.toThrow();
    expect(operations.promote.mock.calls).toEqual([["api", staged.api]]);
  },
);
it("stops a stale dispatch before staging and still allows recovery", async () => {
  const { operations, live } = fixture();
  operations.requireMain.mockRejectedValue(new Error("stale"));
  await expect(prepareRelease(operations, revision)).rejects.toThrow("stale");
  expect(operations.stage).not.toHaveBeenCalled();
  live.api = staged.api;
  await recoverRelease(operations, journal);
  expect(live).toEqual(previous);
});
it("refuses to report success if an alias moves during the final smoke check", async () => {
  const { operations, live } = fixture();
  operations.verifyPublic.mockImplementation(async (app) => {
    if (app === "web") live.api = { ...staged.api, id: "other" };
  });
  await expect(publishRelease(operations, journal)).rejects.toThrow(
    "public deployment ID",
  );
  expect(operations.report).not.toHaveBeenCalled();
});
it("stops an interrupted recovery if the restored web alias moves before API rollback", async () => {
  const { operations, live } = fixture(staged);
  operations.current.mockImplementation(async (app) => {
    if (app === "api" && live.web === previous.web)
      live.web = { ...previous.web, id: "unrelated" };
    return live[app];
  });
  await expect(recoverRelease(operations, journal)).rejects.toThrow(
    "web public deployment ID",
  );
  expect(operations.rollback.mock.calls).toEqual([["web", previous.web]]);
  expect(operations.report).toHaveBeenCalledWith("recovery-incomplete");
});
