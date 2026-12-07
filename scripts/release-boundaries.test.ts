import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  deploymentOrigin,
  parseReleaseJournal,
  readVercel,
  reportRelease,
  validateJournalDeployments,
  vercelRequestUrl,
} from "./release-boundaries.ts";
import type { ReleaseEvent } from "./release-boundaries.ts";
import type { Application } from "./release-plan.ts";

const context = {
  revision: "a".repeat(40),
  run: "123",
  attempt: "1",
  team: "team_Portfolio",
  projects: { api: "prj_Api", web: "prj_Web" },
};
const priorRevision = "b".repeat(40);
const expected = {
  revision: context.revision,
  previous: {
    api: {
      id: "dpl_ApiPrevious",
      revision: priorRevision,
      origin:
        "https://tom-portfolio-api-preview-abcdefgh-tomkapons-projects.vercel.app",
    },
    web: {
      id: "dpl_WebPrevious",
      revision: priorRevision,
      origin: "https://tom-portfolio-abcdefgh-tomkapons-projects.vercel.app",
    },
  },
  staged: {
    api: {
      id: "dpl_ApiStaged",
      revision: context.revision,
      origin:
        "https://tom-portfolio-api-preview-123456789-tomkapons-projects.vercel.app",
    },
    web: {
      id: "dpl_WebStaged",
      revision: context.revision,
      origin: "https://tom-portfolio-123456789-tomkapons-projects.vercel.app",
    },
  },
};
const artifact = () => ({
  version: 1,
  team: context.team,
  run: context.run,
  attempt: context.attempt,
  projects: { ...context.projects },
  plan: structuredClone(expected),
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("release journal", () => {
  it("reads a compatible journal and discards unrelated fields", () => {
    const input = { ...artifact(), providerNote: "untrusted text" };
    expect(parseReleaseJournal(JSON.stringify(input), context)).toEqual(
      expected,
    );
  });

  it.each(["{", "null", "[]", "{}", '{"version":1,"projects":[],"plan":{}}'])(
    "rejects malformed journal %s",
    (source) => {
      expect(() => parseReleaseJournal(source, context)).toThrow();
    },
  );

  it("rejects mismatched run, team and project binding", () => {
    for (const fields of [
      { run: "124" },
      { team: "team_Other" },
      { projects: { ...context.projects, web: "prj_Other" } },
    ]) {
      expect(() =>
        parseReleaseJournal(
          JSON.stringify({ ...artifact(), ...fields }),
          context,
        ),
      ).toThrow("does not match");
    }
  });

  it("rejects nested ID coercion, path segments, duplicate IDs and unsafe revisions", () => {
    for (const fields of [
      { id: ["dpl_ApiPrevious"] },
      { id: "dpl_ApiPrevious/extra" },
      { id: expected.staged.api.id },
      { revision: [priorRevision] },
      { revision: context.revision },
      {
        origin:
          "https://tom-portfolio-api-preview-abcdefgh-other-team.vercel.app",
      },
    ]) {
      const input = artifact();
      Object.assign(input.plan.previous.api, fields);
      expect(() =>
        parseReleaseJournal(JSON.stringify(input), context),
      ).toThrow();
    }
  });

  it("reconstructs the release plan using matching provider IDs from project history", async () => {
    const journal = parseReleaseJournal(JSON.stringify(artifact()), context);
    const readPage = vi.fn(async (app: Application, until?: number) => ({
      deployments: (until
        ? [expected.previous[app]]
        : [expected.staged[app]]
      ).map(({ id }) => ({ uid: id })),
      pagination: { next: until ? null : 123 },
    }));
    const inspect = vi.fn(async (app: Application, id: string) =>
      structuredClone(
        id === expected.previous[app].id
          ? expected.previous[app]
          : expected.staged[app],
      ),
    );
    const plan = await validateJournalDeployments(
      journal,
      "123/1",
      readPage,
      inspect,
    );
    expect(plan).toEqual(expected);
    expect(readPage).toHaveBeenCalledWith("api", 123);
    expect(inspect).toHaveBeenCalledWith("web", expected.previous.web.id);
    expect(inspect).toHaveBeenCalledWith(
      "web",
      expected.staged.web.id,
      "123/1",
    );
  });

  it("stops before inspecting a deployment when journal IDs are missing from the provider list", async () => {
    const journal = parseReleaseJournal(JSON.stringify(artifact()), context);
    const inspect = vi.fn();
    await expect(
      validateJournalDeployments(
        journal,
        "123/1",
        async () => ({
          deployments: [{ uid: "dpl_Unrelated" }],
          pagination: { next: null },
        }),
        inspect,
      ),
    ).rejects.toThrow("not found");
    expect(inspect).not.toHaveBeenCalled();
  });

  it("rejects invalid provider IDs and unsafe pagination cursors", async () => {
    const inspect = vi.fn();
    for (const page of [
      {
        deployments: [{ uid: "dpl_Unexpected/route" }],
        pagination: { next: null },
      },
      { deployments: [], pagination: { next: "https://unexpected.invalid" } },
      { deployments: [], pagination: { next: 123 } },
    ]) {
      await expect(
        validateJournalDeployments(
          expected,
          "123/1",
          async () => page,
          inspect,
        ),
      ).rejects.toThrow();
    }
    expect(inspect).not.toHaveBeenCalled();
  });

  it("rejects an inspected provider identity that disagrees with the journal", async () => {
    await expect(
      validateJournalDeployments(
        expected,
        "123/1",
        async (app) => ({
          deployments: [expected.previous[app], expected.staged[app]].map(
            ({ id }) => ({ uid: id }),
          ),
          pagination: { next: null },
        }),
        async (app, id) => ({
          ...expected.previous[app],
          id,
          revision: "c".repeat(40),
        }),
      ),
    ).rejects.toThrow("does not match the journal");
  });
});

describe("Vercel request boundary", () => {
  it("uses only the fixed HTTPS origin and allowed deployment endpoints", async () => {
    const fetch = vi.fn(async () => Response.json({ ok: true }));
    vi.stubGlobal("fetch", fetch);
    await readVercel(context.team, "test-token", "deployment", "dpl_ApiStaged");
    expect(fetch).toHaveBeenCalledExactlyOnceWith(
      new URL(
        "https://api.vercel.com/v13/deployments/dpl_ApiStaged?teamId=team_Portfolio",
      ),
      expect.objectContaining({
        method: "GET",
        redirect: "error",
        headers: { authorization: "Bearer test-token" },
      }),
    );
    const list = vercelRequestUrl(
      context.team,
      "deployments",
      context.projects.api,
      123,
    );
    expect(list.origin).toBe("https://api.vercel.com");
    expect(list.pathname).toBe("/v7/deployments");
    expect(Object.fromEntries(list.searchParams)).toMatchObject({
      teamId: context.team,
      projectId: context.projects.api,
      state: "READY",
      target: "production",
      until: "123",
    });
  });

  it("rejects arbitrary paths, hostnames, and invalid team, project and deployment IDs before fetch", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    for (const [team, endpoint, id] of [
      [context.team, "/v13/deployments" as "project", "prj_Api"],
      [context.team, "project", "prj_Api%2Funexpected"],
      [context.team, "deployment", "dpl_Api?extra=yes"],
      [context.team, "deployment", "dpl_Api\n"],
      [context.team, "alias", "unexpected.invalid"],
      ["team_Portfolio&teamId=other", "project", "prj_Api"],
    ] as const) {
      await expect(
        readVercel(team, "test-token", endpoint, id),
      ).rejects.toThrow();
    }
    expect(fetch).not.toHaveBeenCalled();
  });

  it("fails closed on redirects and malformed provider responses", async () => {
    const fetch = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: { location: "https://unexpected.invalid/" },
        }),
      )
      .mockResolvedValueOnce(Response.json(["wrong shape"]));
    vi.stubGlobal("fetch", fetch);
    const read = () =>
      readVercel(context.team, "test-token", "project", context.projects.api);
    await expect(read()).rejects.toThrow("read failed");
    await expect(read()).rejects.toThrow("Expected a release record");
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it.each([
    "https://tom-portfolio-abcdefgh-tomkapons-projects.vercel.app/extra",
    "https://tom-portfolio-abcdefgh-tomkapons-projects.vercel.app.unexpected.invalid",
    "http://tom-portfolio-abcdefgh-tomkapons-projects.vercel.app",
    "https://other-abcdefgh-tomkapons-projects.vercel.app",
    "https://tom-portfolio-abcdefgh-unrelated-team.vercel.app",
  ])(
    "rejects unexpected staged origin %s before credentials can be used",
    (origin) => {
      expect(() => deploymentOrigin("web", origin)).toThrow();
    },
  );
});

it("keeps provider content out of the step summary and suppresses unsafe console values", () => {
  const directory = mkdtempSync(join(tmpdir(), "portfolio-release-report-"));
  const summary = join(directory, "summary");
  const log = vi.spyOn(console, "info").mockImplementation(() => {});
  const unsafe =
    "::error::unexpected\n[open](https://unexpected.invalid)<b>provider value</b>";
  try {
    reportRelease("staged", "api", expected.staged.api, summary);
    reportRelease(
      "restored",
      "web",
      { ...expected.previous.web, revision: unsafe },
      summary,
    );
    expect(() =>
      reportRelease(unsafe as ReleaseEvent, "web", undefined, summary),
    ).toThrow("Unknown release report event");
    expect(readFileSync(summary, "utf8")).toBe(
      "API: Verified the staged production deployment.\n\nWeb: Verified the restored public deployment.\n\n",
    );
    expect(log.mock.calls).toEqual([
      [
        `API: Verified the staged production deployment. ${expected.staged.api.id} (${context.revision})`,
      ],
      ["Web: Verified the restored public deployment."],
    ]);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
