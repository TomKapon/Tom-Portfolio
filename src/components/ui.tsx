import Link from "next/link";
import type { ReactNode } from "react";
import { projectLinks, type Project } from "@/content/portfolio";

export function Arrow() {
  return (
    <span aria-hidden="true" className="arrow">
      ↗
    </span>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow">{children}</p>;
}

export function Status({ children }: { children: ReactNode }) {
  return (
    <span className="status">
      <span aria-hidden="true" />
      {children}
    </span>
  );
}

export function ProjectLinks({ project }: { project: Project }) {
  const links = projectLinks(project);
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap gap-5">
      {links.map((link) => (
        <a className="text-link" key={link.label} href={link.href}>
          {link.label} <Arrow />
        </a>
      ))}
    </div>
  );
}

export function ProjectRow({
  project,
  index = 0,
}: {
  project: Project;
  index?: number;
}) {
  return (
    <article className="project-row">
      <div className="project-number" aria-hidden="true">
        {String(index + 1).padStart(2, "0")} /
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-4 mb-5">
          <Eyebrow>{project.category}</Eyebrow>
          <Status>{project.status}</Status>
        </div>
        <h3>
          <Link href={`/projects/${project.slug}`}>
            {project.title}
            <Arrow />
          </Link>
        </h3>
        <p className="project-summary">{project.summary}</p>
        <ul className="tags" aria-label="Learning topics">
          {project.technologies.map((tech) => (
            <li key={tech}>{tech}</li>
          ))}
        </ul>
        <ProjectLinks project={project} />
      </div>
      <Link
        className="project-open"
        href={`/projects/${project.slug}`}
        aria-label={`Explore ${project.title}`}
      >
        <Arrow />
      </Link>
    </article>
  );
}
