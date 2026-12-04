import { describe, expect, it } from "vitest";
import { findProject, getProjects, projects } from "@portfolio/content";
import { caseStudies } from "../src/content/case-studies";
import { profile } from "../src/content/profile";
import { pageMetadata, personStructuredData, siteOrigin } from "../src/lib/seo";

describe("public project and metadata content", () => {
  it("gives each project a unique slug, a case study and a canonical URL", () => {
    expect(new Set(projects.map(({ slug }) => slug)).size).toBe(
      projects.length,
    );
    for (const project of projects) {
      expect(findProject(project.slug)).toBe(project);
      expect(caseStudies[project.slug].introduction).not.toHaveLength(0);
      expect(
        pageMetadata(
          project.title,
          project.summary,
          `/projects/${project.slug}`,
        ).alternates?.canonical?.toString(),
      ).toBe(`${profile.origin}/projects/${project.slug}`);
    }
    expect(findProject("missing")).toBeUndefined();
    expect(getProjects("infrastructure")).toHaveLength(1);
    expect(getProjects()).toHaveLength(projects.length);
    expect(pageMetadata("Home", "Description", "/").title).toBe(
      "Tom Kapon — Software, Infrastructure & Cybersecurity",
    );
  });

  it("publishes structured data using only verified personal links", () => {
    expect(personStructuredData()).toMatchObject({
      "@type": "Person",
      name: "Tom Kapon",
      sameAs: ["https://github.com/TomKapon"],
    });
  });

  it.each([
    "http://example.org",
    "https://example.org/path",
    "https://user@example.org",
    "https://user:pass@example.org",
    "https://example.org?q=1",
    "https://example.org/#hash",
  ])("rejects %s as the canonical origin", (value) => {
    expect(() => siteOrigin(value)).toThrow(
      "SITE_URL must be a bare HTTPS origin.",
    );
  });

  it("normalizes a bare HTTPS origin", () => {
    expect(siteOrigin("https://example.org/").origin).toBe(
      "https://example.org",
    );
  });
});
