import { describe, expect, it, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { existsSync } from "node:fs";
import {
  certifications,
  contributions,
  experience,
  getProject,
  profile,
  projectLinks,
  projects,
  type Project,
} from "@/content/portfolio";
import {
  Contact,
  Contributions,
  ExperienceTimeline,
  Certifications,
} from "@/components/sections";
import { ProjectLinks } from "@/components/ui";
import ProjectPage, {
  generateMetadata,
  generateStaticParams,
} from "@/app/projects/[slug]/page";
import { pageMetadata, siteOrigin } from "@/lib/metadata";
import sitemap from "@/app/sitemap";

afterEach(() => vi.unstubAllEnvs());

describe("honest, extensible content", () => {
  it("uses unique URL-safe slugs and produces a route for each project", () => {
    expect(new Set(projects.map((item) => item.slug)).size).toBe(
      projects.length,
    );
    for (const project of projects)
      expect(project.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    expect(generateStaticParams()).toEqual(
      projects.map(({ slug }) => ({ slug })),
    );
  });

  it("keeps the incident lab explicitly in progress with no invented functionality", () => {
    const project = getProject("platform-incident-lab")!;
    expect(project.status).toBe("In progress");
    expect(project.currentFunctionality.join(" ")).toContain(
      "not yet been published",
    );
    expect(project.repositoryUrl).toBeUndefined();
    expect(project.demoUrl).toBeUndefined();
  });

  it("does not present preparation or future certification plans as earned", () => {
    expect(
      certifications.find(
        (item) => item.name === "Junior Cybersecurity Analyst",
      )?.status,
    ).toBe("In progress");
    expect(certifications.filter((item) => item.status === "Earned")).toEqual(
      [],
    );
    expect(
      certifications
        .filter((item) => item.name !== "Junior Cybersecurity Analyst")
        .every((item) => item.status === "Planned"),
    ).toBe(true);
    expect(renderToStaticMarkup(<Certifications />)).toContain(
      "not yet earned",
    );
  });

  it("renders documented experience and omits empty contributions", () => {
    expect(experience.length).toBeGreaterThan(0);
    expect(contributions).toEqual([]);
    expect(renderToStaticMarkup(<ExperienceTimeline />)).toContain("La Poste");
    expect(renderToStaticMarkup(<Contributions />)).toBe("");
  });

  it("hides absent links and exposes supplied project URLs", () => {
    const base = getProject("platform-incident-lab")!;
    expect(projectLinks(base)).toEqual([]);
    expect(renderToStaticMarkup(<ProjectLinks project={base} />)).toBe("");
    const fixture: Project = {
      ...base,
      repositoryUrl: "https://example.org/source",
      demoUrl: "https://example.org/demo",
      documentationUrl: "https://example.org/docs",
    };
    const html = renderToStaticMarkup(<ProjectLinks project={fixture} />);
    for (const link of projectLinks(fixture))
      expect(html).toContain(`href="${link.href}"`);
    expect(projectLinks(fixture)).toHaveLength(3);
  });

  it("never renders a missing resume or an invented contact address", () => {
    const html = renderToStaticMarkup(<Contact />);
    if (!profile.resumeUrl) expect(html).not.toContain("View résumé");
    if (!profile.email) expect(html).not.toContain("mailto:");
    expect(html).toContain(profile.githubUrl);
    if (profile.resumeUrl?.startsWith("/"))
      expect(existsSync(`public${profile.resumeUrl}`)).toBe(true);
  });

  it("renders only the supplied source link when demo and documentation are absent", () => {
    const project: Project = {
      ...getProject("platform-incident-lab")!,
      repositoryUrl: "https://example.org/source",
    };
    const html = renderToStaticMarkup(<ProjectLinks project={project} />);
    expect(html).toContain('href="https://example.org/source"');
    expect(html).toContain("Source code");
    expect(html).not.toContain("Live demo");
    expect(html).not.toContain("Documentation");
  });

  it("validates any published external links", () => {
    const urls = [
      profile.githubUrl,
      ...projects.flatMap((project) =>
        projectLinks(project).map((link) => link.href),
      ),
      ...contributions.map((item) => item.url),
      ...certifications.flatMap((item) =>
        item.credentialUrl ? [item.credentialUrl] : [],
      ),
    ];
    for (const value of urls) {
      const url = new URL(value);
      expect(url.protocol).toBe("https:");
      expect(url.hostname).not.toMatch(/^(example\.(com|org)|localhost)$/);
      expect(url.username + url.password).toBe("");
    }
  });
});

describe("project routes and metadata", () => {
  it("renders evidence boundaries without empty optional sections", async () => {
    const page = await ProjectPage({
      params: Promise.resolve({ slug: "platform-incident-lab" }),
    });
    const html = renderToStaticMarkup(page);
    expect(html).toContain("Current functionality");
    expect(html).toContain("Planned direction");
    expect(html).not.toContain("Lessons learned");
    expect(html).not.toContain("Live demo");
  });

  it("returns not found for unknown project slugs", async () => {
    expect(getProject("missing")).toBeUndefined();
    await expect(
      ProjectPage({ params: Promise.resolve({ slug: "missing" }) }),
    ).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });

  it("creates project-specific SEO and Open Graph metadata", async () => {
    const metadata = await generateMetadata({
      params: Promise.resolve({ slug: "platform-incident-lab" }),
    });
    expect(metadata.title).toBe("Platform Incident Lab");
    expect(metadata.openGraph?.description).toBe(
      getProject("platform-incident-lab")?.summary,
    );
  });

  it("does not invent a deployment origin", () => {
    vi.stubEnv("SITE_URL", "");
    expect(siteOrigin()).toBeUndefined();
    expect(pageMetadata("Test", "Description", "/").alternates).toBeUndefined();
    expect(sitemap()).toEqual([]);
  });

  it("uses the configured public origin for canonical and sitemap URLs", () => {
    vi.stubEnv("SITE_URL", "https://portfolio.example.org");
    expect(
      pageMetadata(
        "Projects",
        "Description",
        "/projects",
      ).alternates?.canonical?.toString(),
    ).toBe("https://portfolio.example.org/projects");
    expect(sitemap()).toHaveLength(3 + projects.length);
    expect(
      sitemap().every((entry) =>
        entry.url.startsWith("https://portfolio.example.org/"),
      ),
    ).toBe(true);
  });

  it.each([
    "http://example.org",
    "https://example.org/path",
    "https://user:secret@example.org",
    "not a URL",
  ])("rejects invalid public origin %s", (value) => {
    vi.stubEnv("SITE_URL", value);
    expect(siteOrigin).toThrow();
  });
});
