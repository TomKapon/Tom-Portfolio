import { afterEach, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { allowedOrigin, contactLimiter } from "../src/app/contact/guard";
import { profile } from "../src/content/profile";

function allowed(host: string, origin = "https://" + host) {
  return allowedOrigin(
    new NextRequest("http://127.0.0.1:3000/contact", {
      headers: {
        host,
        origin,
        "x-forwarded-host": new URL(profile.origin).host,
        "x-forwarded-proto": "https",
      },
    }),
  );
}
afterEach(() => {
  vi.unstubAllEnvs();
});
it("requires a matching public Host behind a proxy, and never accepts the apex or a foreign host", () => {
  vi.stubEnv("VERCEL_ENV", "production");
  const host = new URL(profile.origin).host;
  expect(allowed(host)).toBe(true);
  expect(allowed(host.slice(4))).toBe(false);
  expect(allowed("other.example", profile.origin)).toBe(false);
  expect(allowed("other.example")).toBe(false);
  expect(allowed(host, "http://" + host)).toBe(false);
  expect(allowed("localhost:3000", "http://localhost:3000")).toBe(false);
});
it("accepts only this Preview or its branch alias on HTTPS", () => {
  vi.stubEnv("VERCEL_ENV", "preview");
  vi.stubEnv("VERCEL_URL", "site-build.vercel.app");
  vi.stubEnv("VERCEL_BRANCH_URL", "site-branch.vercel.app");
  expect(allowed("site-build.vercel.app")).toBe(true);
  expect(allowed("site-branch.vercel.app")).toBe(true);
  expect(allowed("other.vercel.app")).toBe(false);
  expect(
    allowed("site-build.vercel.app", "https://site-branch.vercel.app"),
  ).toBe(false);
  expect(allowed(new URL(profile.origin).host)).toBe(false);
});
it("keeps the two loopback authorities separate, including their ports", () => {
  vi.stubEnv("VERCEL_ENV", "");
  for (const host of ["127.0.0.1:3000", "localhost:3000"])
    expect(allowed(host, "http://" + host)).toBe(true);
  expect(allowed("localhost:3000", "http://127.0.0.1:3000")).toBe(false);
  expect(allowed("localhost:3001", "http://localhost:3001")).toBe(false);
});
it("expires the attempt window and demonstrates that two instances have separate budgets", () => {
  const first = contactLimiter(),
    second = contactLimiter();
  for (let i = 0; i < 5; i++) expect(first("test", i)).toBe(0);
  expect(first("test", 1_000)).toBe(3599);
  expect(second("test", 1_000)).toBe(0);
  expect(first("test", 3_600_000)).toBe(0);
});
