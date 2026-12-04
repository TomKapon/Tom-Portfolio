import { notFound } from "next/navigation";
import { categoryLabels, findProject } from "@portfolio/content";
import { Metrics, Tags, TextLink } from "../../../components/editorial";
import { dnsAccount } from "../../../content/portfolio-copy";
import { snapshotNote, uncertainties } from "../../../content/homelab";
import { profile } from "../../../content/profile";
import {
  HomelabInventory,
  PhysicalInventory,
} from "../../../features/diagrams/homelab-inventory";
import {
  homeNetwork,
  homeNarrow,
  homeWide,
  servicesLayout,
  servicesNarrow,
  serviceView,
} from "../../../features/diagrams/lab-views";
import { caseStudies, releaseEvidence } from "../../../content/case-studies";
import { DiagramFigure } from "../../../features/diagrams/diagram-figure";
import { PortfolioDomainMap } from "../../../features/diagrams/portfolio-domain-map";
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
  const nextProject = findProject(
    homelab ? "portfolio-ci-cd-testing" : "infrastructure-security-homelab",
  )!;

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
          <aside className="audit-panel" aria-label="Inventory snapshot">
            <p className="eyebrow">Inventory snapshot</p>
            <p>{auditedOn}</p>
            <Metrics />
          </aside>
        )}
      </header>
      {homelab && (
        <section className="case-overview" id="dns-troubleshooting">
          <h2>Tracing a DNS timeout</h2>
          <div>
            {dnsAccount.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      )}
      <section className="case-overview">
        <div>
          <p className="eyebrow">Overview</p>
          <h2>{caseStudy.heading}</h2>
        </div>
        <div>
          {caseStudy.introduction.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>
      {homelab && (
        <>
          <nav className="diagram-jumps" aria-label="Homelab views">
            <TextLink href="#home-network">Home network</TextLink>
            <TextLink href="#topology">Proxmox topology</TextLink>
            <TextLink href="#services">Services by machine</TextLink>
            <TextLink href="#publishing">Publishing and observability</TextLink>
          </nav>
          <section
            className="case-diagram"
            id="home-network"
            aria-labelledby="home-network-title"
          >
            <h2 id="home-network-title">Home network</h2>
            <p className="audit-date">{snapshotNote}</p>
            <DiagramFigure
              diagram={homeNetwork}
              layout={homeWide}
              mobile={homeNarrow}
            />
            <PhysicalInventory />
          </section>
          <section
            className="case-diagram"
            id="topology"
            aria-labelledby="topology-title"
          >
            <h2 id="topology-title">Proxmox topology</h2>
            <DiagramFigure
              diagram={detailed}
              layout={detailedLayout}
              mobile={detailedNarrow}
              interactive
              inventoryLinks
              note={`Inventory snapshot · ${auditedOn}`}
            />
          </section>
          <section
            className="case-diagram"
            id="services"
            aria-labelledby="services-title"
          >
            <h2 id="services-title">Services by machine</h2>
            <HomelabInventory />
            <DiagramFigure
              diagram={serviceView}
              layout={servicesLayout}
              mobile={servicesNarrow}
            />
          </section>
          <section
            className="case-diagram"
            id="publishing"
            aria-labelledby="publishing-title"
          >
            <h2 id="publishing-title">Publishing and observability</h2>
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
            <details className="inventory-card">
              <summary>
                <strong>Unverified and historical details</strong>
              </summary>
              <ul className="uncertainty-list">
                {uncertainties.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </details>
          </section>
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
          <div className="case-evidence">
            <h3>Source and release checks</h3>
            <p>
              Production release example: {releaseEvidence.date}, revision{" "}
              <code>{releaseEvidence.revision.slice(0, 7)}</code>.
            </p>
            <ul className="evidence-links">
              <li>
                <TextLink href={`${profile.repository}/tree/main`}>
                  Portfolio source
                </TextLink>
              </li>
              <li>
                <TextLink
                  href={`${profile.repository}/actions/runs/${releaseEvidence.production}`}
                >
                  Production release checks
                </TextLink>
              </li>
            </ul>
          </div>
        </section>
      )}
      {delivery && <PortfolioDomainMap />}
      {caseStudy.sections.length > 0 && (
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
      )}
      <div className="next-project">
        <p className="eyebrow">More work</p>
        <TextLink href={`/projects/${nextProject.slug}`}>
          {nextProject.title}
        </TextLink>
      </div>
    </article>
  );
}
