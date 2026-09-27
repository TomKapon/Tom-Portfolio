import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { pageMetadata, siteOrigin } from "@/lib/metadata";

afterEach(() => vi.unstubAllEnvs());

describe("SEO configuration boundaries", () => {
  it("does not publish a fabricated sitemap location when no origin is configured", () => {
    vi.stubEnv("SITE_URL", "");
    expect(robots()).toEqual({ rules: { userAgent: "*", allow: "/" } });
    expect(sitemap()).toEqual([]);
  });

  it("keeps robots, canonical, Open Graph and sitemap origins consistent", () => {
    vi.stubEnv("SITE_URL", "https://portfolio.example.org/");
    const metadata = pageMetadata("About", "About Tom", "/about");
    expect(robots().sitemap).toBe("https://portfolio.example.org/sitemap.xml");
    expect(metadata.alternates?.canonical?.toString()).toBe(
      "https://portfolio.example.org/about",
    );
    expect(metadata.openGraph?.url?.toString()).toBe(
      "https://portfolio.example.org/about",
    );
    expect(metadata.openGraph?.title).toBe("About | Tom Kapon");
    expect(metadata.twitter?.description).toBe("About Tom");
    expect(sitemap().map((entry) => entry.url)).toContain(
      "https://portfolio.example.org/about",
    );
  });

  it("does not infer a public canonical origin from a Vercel preview hostname", () => {
    vi.stubEnv("SITE_URL", "");
    vi.stubEnv("VERCEL_URL", "private-preview.example.org");
    expect(
      pageMetadata("About", "About Tom", "/about").alternates,
    ).toBeUndefined();
    expect(robots().sitemap).toBeUndefined();
  });

  it.each([
    "https://example.org/?secret=value",
    "https://example.org/#fragment",
  ])("rejects non-origin URL %s", (value) => {
    vi.stubEnv("SITE_URL", value);
    expect(siteOrigin).toThrow();
  });
});
