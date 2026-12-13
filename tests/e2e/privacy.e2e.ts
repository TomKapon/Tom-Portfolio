import { test, expect } from "@playwright/test";
import {
  projects,
  projectCategories,
} from "../../packages/content/src/projects.ts";
import { assertPublicPayload } from "../../scripts/public-boundary.ts";

test("only publishes reviewed data in HTML, Flight, browser scripts and catalogue responses", async ({
  request,
}) => {
  const chunks = new Set<string>();
  for (const path of [
    "/",
    "/about",
    "/projects",
    ...projects.map((p) => "/projects/" + p.slug),
  ]) {
    const page = await request.get(path);
    expect(page.status()).toBe(200);
    const html = await page.text();
    assertPublicPayload(html, path);
    if (path.startsWith("/projects/")) {
      expect(html.includes('id="topology"')).toBe(
        path === "/projects/infrastructure-security-homelab",
      );
      expect(html.includes('id="domain-hosting"')).toBe(
        path === "/projects/portfolio-ci-cd-testing",
      );
    }
    for (const match of html.matchAll(
      /<script[^>]* src="(\/[^"]+\.js[^"]*)"/g,
    )) {
      const url = new URL(match[1], "http://127.0.0.1:3000");
      expect(url.origin).toBe("http://127.0.0.1:3000");
      chunks.add(url.href);
    }
    const flight = await request.get(path, { headers: { RSC: "1" } });
    expect(flight.headers()["content-type"]).toContain("text/x-component");
    assertPublicPayload(await flight.text(), path + " Flight");
  }
  expect(chunks.size).toBeGreaterThan(0);
  for (const url of chunks) {
    const response = await request.get(url);
    expect(response.status()).toBe(200);
    assertPublicPayload(await response.text(), "browser script");
  }
  for (const path of [
    "/",
    "/health",
    "/v1/projects",
    ...projects.map((p) => "/v1/projects/" + p.slug),
    ...projectCategories.map((c) => "/v1/projects?category=" + c),
  ]) {
    const response = await request.get("http://127.0.0.1:4000" + path);
    expect(response.status()).toBe(200);
    assertPublicPayload(await response.text(), path);
  }
});
