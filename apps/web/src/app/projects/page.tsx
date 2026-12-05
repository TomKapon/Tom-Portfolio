import { categoryLabels, projects } from "@portfolio/content";
import { Tags, TextLink } from "../../components/editorial";
import { dnsStory } from "../../content/portfolio-copy";
import { pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata(
  "Projects",
  "Technical case studies in Linux infrastructure, software delivery and Python.",
  "/projects",
);

export default function ProjectsPage() {
  return (
    <div className="shell interior">
      <header className="page-intro">
        <p className="eyebrow">Selected work</p>
        <h1>Projects.</h1>
        <p>
          DNS troubleshooting and infrastructure in my Proxmox lab, the delivery
          checks for this portfolio, and an earlier Python project.
        </p>
      </header>
      <section className="project-list" aria-label="Case studies">
        {projects
          .filter(({ category }) => category !== "learning")
          .map((project) => (
            <article key={project.slug}>
              <div>
                <p className="eyebrow">{categoryLabels[project.category]}</p>
                <h2>{project.title}</h2>
              </div>
              <div>
                <p>{project.summary}</p>
                <Tags technologies={project.technologies} />
                <TextLink href={`/projects/${project.slug}`}>
                  Read {project.title}
                </TextLink>
                {project.category === "infrastructure" && (
                  <TextLink href={dnsStory.href}>{dnsStory.link}</TextLink>
                )}
              </div>
            </article>
          ))}
      </section>
      <section
        className="project-list project-list--learning"
        aria-labelledby="earlier-work"
      >
        <h2 id="earlier-work">Earlier learning</h2>
        {projects
          .filter(({ category }) => category === "learning")
          .map((project) => (
            <article key={project.slug}>
              <div>
                <p className="eyebrow">Paused</p>
                <h3>{project.title}</h3>
              </div>
              <div>
                <p>{project.summary}</p>
                <TextLink href={`/projects/${project.slug}`}>
                  Read the project notes
                </TextLink>
              </div>
            </article>
          ))}
      </section>
    </div>
  );
}
