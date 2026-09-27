import Link from "next/link";
import { notFound } from "next/navigation";
import { getProject, projects } from "@/content/portfolio";
import { Eyebrow, ProjectLinks, Status } from "@/components/ui";
import { pageMetadata } from "@/lib/metadata";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) return {};
  return pageMetadata(
    project.title,
    project.summary,
    `/projects/${project.slug}`,
  );
}

function DetailSection({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <section className="detail-section">
      <h2>{title}</h2>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export default async function ProjectPage({ params }: Props) {
  const project = getProject((await params).slug);
  if (!project) notFound();
  return (
    <div className="wrap">
      <header className="page-intro project-intro">
        <Link className="text-link back-link" href="/projects">
          ← All projects
        </Link>
        <div className="flex flex-wrap items-center gap-5">
          <Eyebrow>{project.category}</Eyebrow>
          <Status>{project.status}</Status>
        </div>
        <h1>{project.title}</h1>
        <p>{project.summary}</p>
        <ProjectLinks project={project} />
      </header>
      <div className="project-details">
        <aside className="project-context">
          <Eyebrow>Project context</Eyebrow>
          <h2>Role</h2>
          <p>{project.role}</p>
          <h2>Learning topics</h2>
          <ul className="tags">
            {project.technologies.map((tech) => (
              <li key={tech}>{tech}</li>
            ))}
          </ul>
        </aside>
        <div>
          <section className="detail-section">
            <h2>The problem & purpose</h2>
            <p>{project.problem}</p>
          </section>
          {project.architecture ? (
            <section className="detail-section">
              <h2>Architecture direction</h2>
              <p>{project.architecture}</p>
            </section>
          ) : null}
          <DetailSection
            title="Current functionality"
            items={project.currentFunctionality}
          />
          <DetailSection
            title="Planned direction"
            items={project.plannedFunctionality}
          />
          <DetailSection title="Highlights" items={project.highlights} />
          <DetailSection
            title="Lessons learned"
            items={project.lessonsLearned}
          />
          <div className="project-endnote">
            <Eyebrow>Work in context</Eyebrow>
            <p>
              This page will grow with verified implementation notes and source
              links as the project develops.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
