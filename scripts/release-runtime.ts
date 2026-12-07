import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import {
  projects,
  projectCategories,
} from "../packages/content/src/projects.ts";
import type { Project } from "../packages/content/src/projects.ts";
import { runtimeRequest } from "./runtime.ts";

export const publicApi = "https://tom-portfolio-api-preview.vercel.app";
export const publicWeb = "https://www.kapon-myportfolio.com";
export const apex = "https://kapon-myportfolio.com";

function isProject(input: unknown): input is Project {
  if (!input || typeof input !== "object") return false;
  const value = input as Record<string, unknown>;
  return (
    typeof value.slug === "string" &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value.slug) &&
    projectCategories.some((category) => category === value.category) &&
    typeof value.title === "string" &&
    typeof value.summary === "string" &&
    Array.isArray(value.technologies) &&
    value.technologies.every((name: unknown) => typeof name === "string")
  );
}

async function apiJson(
  origin: string,
  path: string,
  headers?: HeadersInit,
  status = 200,
) {
  const response = await runtimeRequest(origin, path, headers);
  assert.equal(response.status, status, `API ${path} status`);
  assert.ok(
    response.headers.get("content-type")?.startsWith("application/json"),
    `API ${path} content type`,
  );
  assert.equal(
    response.headers.get("x-content-type-options"),
    "nosniff",
    `API ${path} security header`,
  );
  if (status >= 400 || path === "/health") {
    assert.equal(
      response.headers.get("cache-control"),
      "no-store",
      `API ${path} cache control`,
    );
  }
  return (await response.json()) as Record<string, unknown>;
}

export async function checkReleaseApi(origin: string, headers?: HeadersInit) {
  const health = await apiJson(origin, "/health", headers);
  assert.ok(isDeepStrictEqual(health, { status: "ok" }), "API health contract");
  const catalogue = await apiJson(origin, "/v1/projects", headers);
  assert.ok(
    Array.isArray(catalogue?.projects) &&
      catalogue.projects.length > 0 &&
      catalogue.projects.every(isProject),
    "API project catalogue contract",
  );
  const entries: Project[] = catalogue.projects;
  assert.equal(
    new Set(entries.map(({ slug }) => slug)).size,
    entries.length,
    "API project slugs must be unique",
  );
  for (const category of projectCategories) {
    const filtered = await apiJson(
      origin,
      `/v1/projects?category=${category}`,
      headers,
    );
    assert.ok(
      isDeepStrictEqual(
        filtered?.projects,
        entries.filter((entry) => entry.category === category),
      ),
      "API category filter contract",
    );
  }
  for (const entry of entries) {
    const detail = await apiJson(
      origin,
      `/v1/projects/${encodeURIComponent(entry.slug)}`,
      headers,
    );
    assert.ok(
      isDeepStrictEqual(detail?.project, entry),
      "API project detail contract",
    );
  }
  const invalid = await apiJson(
    origin,
    "/v1/projects?category=missing",
    headers,
    400,
  );
  assert.ok(
    (invalid?.error as { code?: string } | undefined)?.code === "invalid_query",
    "API invalid query contract",
  );
  return entries;
}

export function verifyCatalogueCompatibility(
  previous: readonly Project[],
  candidate: readonly Project[],
) {
  for (const { slug, category } of previous) {
    assert.ok(
      candidate.some(
        (entry) => entry.slug === slug && entry.category === category,
      ),
      `Staged API must retain the existing route and category for ${slug}`,
    );
  }
  verifyCandidateCatalogue(candidate);
}

export function verifyCandidateCatalogue(candidate: readonly Project[]) {
  assert.ok(
    isDeepStrictEqual(candidate, projects),
    "API catalogue must match the catalogue built into the new frontend",
  );
}

export async function checkReleaseWeb(
  origin: string,
  entries: readonly Project[],
  headers?: HeadersInit,
  restored = false,
) {
  const expectedOrigins = restored ? [publicWeb, apex] : [publicWeb];
  for (const path of [
    "/",
    "/about",
    "/projects",
    ...entries.map(({ slug }) => `/projects/${slug}`),
  ]) {
    const response = await runtimeRequest(origin, path, headers);
    assert.equal(response.status, 200, `Web ${path} status`);
    assert.ok(
      response.headers.get("content-type")?.startsWith("text/html"),
      `Web ${path} content type`,
    );
    assert.equal(
      response.headers.get("x-content-type-options"),
      "nosniff",
      `Web ${path} content type protection`,
    );
    assert.equal(
      response.headers.get("x-frame-options"),
      "DENY",
      `Web ${path} frame protection`,
    );
    const csp = response.headers.get("content-security-policy") ?? "";
    assert.ok(
      /script-src 'self' 'nonce-[a-zA-Z0-9+/=]+' 'strict-dynamic'/.test(csp) &&
        csp.includes("form-action 'self'"),
      `Web ${path} content security policy`,
    );
    const html = await response.text();
    assert.ok(
      expectedOrigins.some((site) =>
        html.includes(
          `<link rel="canonical" href="${path === "/" ? site : new URL(path, site).href}"`,
        ),
      ),
      `Web ${path} canonical URL`,
    );
    if (path === "/")
      assert.ok(html.includes('action="/contact"'), "Homepage contact form");
    if (path === "/projects") {
      for (const { slug } of entries) {
        assert.ok(
          html.includes(`href="/projects/${slug}"`),
          `Frontend catalogue link for ${slug}`,
        );
      }
    }
  }
  const sitemap = await runtimeRequest(origin, "/sitemap.xml", headers);
  assert.equal(sitemap.status, 200, "Web sitemap status");
  const xml = await sitemap.text();
  for (const { slug } of entries) {
    assert.ok(
      expectedOrigins.some((site) =>
        xml.includes(`<loc>${site}/projects/${slug}</loc>`),
      ),
      `Sitemap URL for ${slug}`,
    );
  }
  if (origin === publicWeb) {
    const redirect = await runtimeRequest(apex, "/");
    assert.equal(redirect.status, 308, "Public apex redirect");
    assert.ok(
      new URL(redirect.headers.get("location") ?? "", apex).href ===
        publicWeb + "/",
      "Public apex redirect destination",
    );
    await redirect.body?.cancel();
  }
}
