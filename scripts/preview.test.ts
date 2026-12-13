import { afterEach, expect, it, vi } from "vitest";
import { verifyPreviews } from "./preview.ts";

const team = "team_expected",
  revision = "a".repeat(40),
  run = "412/1";
const projects = { api: "prj_api", web: "prj_web" };
function candidate(app: "web" | "api") {
  const name = app === "web" ? "tom-portfolio" : "tom-portfolio-api-preview";
  return {
    id: "dpl_" + app,
    url: "https://" + name + "-123456789-tomkapons-projects.vercel.app",
    target: null,
    readyState: "READY",
  };
}
const api = candidate("api"),
  web = candidate("web");
const context = {
  team,
  projects,
  revision,
  run,
  results: { api, web: { deployment: web } },
};
function provider(change: Record<string, unknown> = {}) {
  const fetch = vi.fn(async (url: URL, init: RequestInit) => {
    expect(url.origin).toBe("https://api.vercel.com");
    expect(url.searchParams.get("teamId")).toBe(team);
    expect(init.redirect).toBe("error");
    expect(new Headers(init.headers).has("x-vercel-protection-bypass")).toBe(
      false,
    );
    const app = url.pathname.endsWith("/dpl_api") ? "api" : "web";
    const cli = candidate(app);
    return Response.json({
      ...cli,
      url: new URL(cli.url).host,
      ownerId: team,
      team: { id: team },
      projectId: projects[app],
      meta: { portfolioPreviewSha: revision, portfolioPreviewRun: run },
      ...(app === "web" ? change : {}),
    });
  });
  vi.stubGlobal("fetch", fetch);
  return fetch;
}
afterEach(() => {
  vi.unstubAllGlobals();
});
it("returns both bound immutable origins only after checking both IDs", async () => {
  const fetch = provider();
  await expect(verifyPreviews(context, "token")).resolves.toEqual({
    api: api.url,
    web: web.url,
  });
  expect(fetch).toHaveBeenCalledTimes(2);
});
it.each([
  { projectId: projects.api },
  { id: api.id },
  { ownerId: "team_other" },
  { team: null },
  { target: "production" },
  { target: undefined },
  { readyState: "BUILDING" },
  { url: new URL(api.url).hostname },
  { url: "other.vercel.app" },
  { meta: {} },
  { meta: { portfolioPreviewSha: revision, portfolioPreviewRun: "412/2" } },
  { gitSource: { sha: "b".repeat(40) } },
])("stops before runtime requests when the API returns %j", async (change) => {
  const fetch = provider(change);
  const runtime = vi.fn();
  await expect(
    verifyPreviews(context, "token").then(runtime),
  ).rejects.toThrow();
  expect(runtime).not.toHaveBeenCalled();
  expect(fetch).toHaveBeenCalledTimes(2);
});
it("rejects swapped CLI records before provider or runtime checks", async () => {
  const fetch = provider();
  await expect(
    verifyPreviews({ ...context, results: { api: web, web: api } }, "token"),
  ).rejects.toThrow();
  expect(fetch).not.toHaveBeenCalled();
});

it("does not issue a runtime request when a provider read times out", async () => {
  const read = vi
    .fn()
    .mockRejectedValue(new DOMException("timeout", "TimeoutError"));
  vi.stubGlobal("fetch", read);
  await expect(verifyPreviews(context, "token")).rejects.toMatchObject({
    name: "TimeoutError",
  });
  expect(read).toHaveBeenCalledExactlyOnceWith(
    expect.any(URL),
    expect.objectContaining({
      signal: expect.any(AbortSignal),
      redirect: "error",
    }),
  );
});
