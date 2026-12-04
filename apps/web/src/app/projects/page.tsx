import { categoryLabels, projects } from "@portfolio/content";
import { Tags, TextLink } from "../../components/editorial";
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
      <div className="project-list">
        {projects.map((project) => (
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
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
