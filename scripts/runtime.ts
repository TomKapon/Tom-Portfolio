import assert from "node:assert/strict";

export const localWeb = "http://127.0.0.1:3000";
export const localApi = "http://127.0.0.1:4000";

const removedDnsIncident =
  /Fixing DNS timeouts on a lab server|corrected the firewall permissions for the service|See the lab topology|dns-troubleshooting|Troubleshooting account/i;

export function previewOrigin(value: string | undefined) {
  if (!value) throw new Error("Supply the Vercel preview deployment URL.");
  const address = new URL(value);
  if (
    address.protocol !== "https:" ||
    address.port ||
    address.username ||
    address.password ||
    address.pathname !== "/" ||
    address.search ||
    address.hash ||
    !/^[-a-z0-9]+-[a-z0-9]{8,}-[-a-z0-9]+\.vercel\.app$/.test(address.hostname)
  ) {
    throw new Error("Supply an immutable HTTPS Vercel deployment URL.");
  }
  return address.origin;
}

export function runtimeRequest(
  origin: string,
  pathname: string,
  headers?: HeadersInit,
) {
  return fetch(new URL(pathname, origin), {
    redirect: "manual",
    signal: AbortSignal.timeout(15_000),
    headers,
  });
}

export async function checkWeb(
  origin: string,
  headers?: HeadersInit,
  preview = false,
) {
  const response = await runtimeRequest(origin, "/", headers);
  assert.equal(response.status, 200, "Homepage response");
  assert.match(
    response.headers.get("content-security-policy") ?? "",
    /script-src 'self' 'nonce-[a-zA-Z0-9+/=]+' 'strict-dynamic'/,
  );
  assert.match(
    response.headers.get("content-security-policy") ?? "",
    /form-action 'self'/,
  );
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  if (preview) {
    assert.match(response.headers.get("x-robots-tag") ?? "", /noindex/);
    const robots = await runtimeRequest(origin, "/robots.txt", headers);
    assert.equal(robots.status, 200);
    assert.match(await robots.text(), /^Disallow: \/$/m);
  }
  const home = await response.text();
  assert.match(home, /<h1[^>]*>Tom Kapon<\/h1>/);
  assert.match(home, /rel="canonical"/);
  assert.match(home, /name="viewport"/);
  assert.match(home, /property="og:image"/);
  assert.ok(
    home.includes('href="https://github.com/TomKapon"'),
    "Homepage GitHub profile link",
  );
  assert.match(home, /Homelab logical map/);
  assert.match(home, /Running my infrastructure lab/);
  assert.match(home, /Automating software tests and security checks/);
  assert.doesNotMatch(home, removedDnsIncident, "Removed DNS incident on /");
  assert.match(home, /View my work/);

  for (const [path, pattern] of [
    ["/about", /My background/],
    ["/projects", /Platform Incident Lab/],
    ["/projects/infrastructure-security-homelab", /Services by machine/],
    ["/projects/portfolio-ci-cd-testing", /How changes are verified/],
    ["/projects/platform-incident-lab", /Platform Incident Lab/],
    ["/sitemap.xml", /infrastructure-security-homelab/],
  ] as const) {
    const page = await runtimeRequest(origin, path, headers);
    assert.equal(page.status, 200, path);
    const content = await page.text();
    assert.match(content, pattern);
    assert.doesNotMatch(
      content,
      removedDnsIncident,
      `Removed DNS incident on ${path}`,
    );
  }
  const asset = await runtimeRequest(
    origin,
    "/editorial/portrait.png",
    headers,
  );
  assert.equal(asset.status, 200);
  assert.match(asset.headers.get("content-type") ?? "", /image\/png/);
  await asset.body?.cancel();
  const social = await runtimeRequest(origin, "/opengraph-image", headers);
  assert.equal(social.status, 200);
  assert.match(social.headers.get("content-type") ?? "", /image\/png/);
  await social.body?.cancel();
  const invalid = await runtimeRequest(origin, "/projects/missing", headers);
  assert.equal(invalid.status, 404);
  assert.match(await invalid.text(), /Page not found/);
  const legacy = await runtimeRequest(
    origin,
    "/projects/linux-network-homelab",
    headers,
  );
  assert.equal(legacy.status, 308);
  assert.equal(
    new URL(legacy.headers.get("location") ?? "", origin).href,
    new URL("/projects/infrastructure-security-homelab", origin).href,
  );
}

export async function checkApi(origin: string, headers?: HeadersInit) {
  const health = await runtimeRequest(origin, "/health", headers);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok" });
  const catalogue = await runtimeRequest(
    origin,
    "/v1/projects?category=infrastructure",
    headers,
  );
  assert.equal(catalogue.status, 200);
  assert.match(
    catalogue.headers.get("content-type") ?? "",
    /application\/json/,
  );
  assert.equal(catalogue.headers.get("x-content-type-options"), "nosniff");
  const body: unknown = await catalogue.json();
  assert.deepEqual(Object.keys(body as Record<string, unknown>), ["projects"]);
  assert.match(JSON.stringify(body), /infrastructure-security-homelab/);
  const error = await runtimeRequest(
    origin,
    "/v1/projects?category=missing",
    headers,
  );
  assert.equal(error.status, 400);
  assert.equal(error.headers.get("cache-control"), "no-store");
}
