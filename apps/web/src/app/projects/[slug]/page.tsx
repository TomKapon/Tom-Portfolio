import { notFound } from "next/navigation";
import { categoryLabels, findProject, projects } from "@portfolio/content";
import { Metrics, Tags, TextLink } from "../../../components/editorial";
import { caseStudies } from "../../../content/case-studies";
import { DiagramFigure } from "../../../features/diagrams/diagram-figure";
import {
  auditedOn,
  detailed,
  detailedLayout,
  detailedNarrow,
  observability,
  observabilityLayout,
  observabilityNarrow,
  publishing,
  publishingLayout,
  publishingNarrow,
} from "../../../features/diagrams/infrastructure";
import {
  validationJobs,
  pipeline,
  pipelineWide,
  pipelineNarrow,
} from "../../../features/diagrams/pipeline";
import { pageMetadata } from "../../../lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const project = findProject(slug);
  return project
    ? pageMetadata(project.title, project.summary, `/projects/${slug}`)
    : {};
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const project = findProject(slug);
  if (!project) notFound();

  const caseStudy = caseStudies[project.slug];
  const homelab = project.category === "infrastructure";
  const delivery = project.category === "software";
  const nextProject = homelab ? projects[1] : projects[0];

  return (
    <article className="shell interior">
      <header className="case-hero">
        <div>
          <TextLink href="/projects">All projects</TextLink>
          <p className="eyebrow">
            Case study / {categoryLabels[project.category]}
          </p>
          <h1>{project.title}</h1>
          <p>{project.summary}</p>
          <Tags technologies={project.technologies} />
        </div>
        {homelab && (
          <aside className="audit-panel" aria-label="Audit snapshot">
            <p className="eyebrow">Audit snapshot</p>
            <p>{auditedOn}</p>
            <Metrics />
          </aside>
        )}
      </header>
      <section className="case-overview">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>{caseStudy.heading}</h2>
        </div>
        <p>{caseStudy.introduction}</p>
      </section>
      {homelab && (
        <>
          <section className="case-diagram" aria-labelledby="topology-title">
            <h2 id="topology-title">Verified logical topology</h2>
            <DiagramFigure
              diagram={detailed}
              layout={detailedLayout}
              mobile={detailedNarrow}
              interactive
              note={`Inventory / ${auditedOn}`}
            />
          </section>
          <div className="case-diagram-grid">
            <DiagramFigure
              diagram={publishing}
              layout={publishingLayout}
              mobile={publishingNarrow}
              note="Request paths and identity"
            />
            <DiagramFigure
              diagram={observability}
              layout={observabilityLayout}
              mobile={observabilityNarrow}
              note="Metrics and availability"
            />
          </div>
        </>
      )}
      {delivery && (
        <section className="case-diagram" aria-labelledby="pipeline-title">
          <h2 id="pipeline-title">How changes are verified</h2>
          <DiagramFigure
            diagram={pipeline}
            layout={pipelineWide}
            mobile={pipelineNarrow}
            note="From a change to a release"
          />
          <dl className="lane-list">
            {validationJobs.map((checks, index) => {
              const label = ["Code quality", "Test suites", "Production build"][
                index
              ];
              return (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{checks.join(" · ")}</dd>
                </div>
              );
            })}
          </dl>
        </section>
      )}
      <div className="case-narrative">
        {caseStudy.sections.map((section) => (
          <section key={section.title}>
            <h2>{section.title}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </section>
        ))}
      </div>
      <div className="next-project">
        <p className="eyebrow">More work</p>
        <TextLink href={`/projects/${nextProject.slug}`}>
          {nextProject.title}
        </TextLink>
      </div>
    </article>
  );
}
