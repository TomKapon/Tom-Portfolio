import { getImageProps } from "next/image";
import Link from "next/link";
import { Code2, Cpu, Shield, Workflow } from "lucide-react";
import { projects } from "@portfolio/content";
import { Metrics, PrimaryLink, TextLink } from "../components/editorial";
import { aiApplications, professionalPath, profile } from "../content/profile";
import { DiagramFigure } from "../features/diagrams/diagram-figure";
import {
  auditedOn,
  overview,
  overviewNarrow,
  overviewWide,
} from "../features/diagrams/infrastructure";
import { method, methodNarrow, methodWide } from "../features/diagrams/method";
import {
  pipeline,
  pipelineNarrow,
  pipelineWide,
} from "../features/diagrams/pipeline";

const [homelab, delivery] = projects;
const mobileHeroOrbit = "/editorial/hero-orbit-mobile.svg";
const interests = [
  [Code2, "Software engineering"],
  [Cpu, "Infrastructure engineering"],
  [Shield, "Cybersecurity"],
  [Workflow, "AI-assisted engineering"],
] as const;

function Hero() {
  const { props: portrait } = getImageProps({
    src: "/editorial/portrait.png",
    alt: "",
    width: 954,
    height: 954,
    sizes: "(max-width: 700px) 100vw, (max-width: 1130px) 58vw, 670px",
    loading: "eager",
    className: "portrait-image",
  });
  return (
    <>
      <link
        rel="preload"
        as="image"
        href={mobileHeroOrbit}
        media="(max-width: 700px)"
        fetchPriority="high"
      />
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-art" aria-hidden="true">
          <picture className="hero-orbit">
            <source
              media="(max-width: 700px)"
              srcSet={mobileHeroOrbit}
              width="390"
              height="657"
            />
            <source
              media="(max-width: 1130px)"
              srcSet="/editorial/hero-orbit-tablet.svg"
              width="1024"
              height="565"
            />
            <img
              src="/editorial/hero-orbit-desktop.svg"
              alt=""
              width="1440"
              height="650"
              fetchPriority="high"
            />
          </picture>
          <div className="hero-portrait">
            {/* getImageProps supplies the responsive Next optimizer srcset without style attributes. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={portrait.src}
              srcSet={portrait.srcSet}
              sizes={portrait.sizes}
              fetchPriority="low"
              decoding="async"
              width={954}
              height={954}
              className="portrait-image"
              alt=""
            />
          </div>
          <div className="hero-guides" />
        </div>
        <div className="shell hero-inner">
          <div className="hero-copy">
            <p className="eyebrow hero-eyebrow">
              Personal technology portfolio
            </p>
            <h1 id="hero-title">{profile.name}</h1>
            <div className="hero-intro">
              <p className="hero-headline">
                Building systems.
                <br />
                <span>Exploring their limits.</span>
              </p>
              <p className="hero-description">
                I come from software development and IT support. Today I build
                Linux infrastructure and develop my skills in networking,
                cybersecurity and AI-assisted engineering.
              </p>
              <div className="hero-actions">
                <PrimaryLink href="#work">Explore my work</PrimaryLink>
                <Link className="button button--quiet" href="#contact">
                  Get in touch
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
      <ul className="shell disciplines" aria-label="Technical focus">
        {interests.map(([Icon, label]) => (
          <li key={label}>
            <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </>
  );
}

export default function Homepage() {
  return (
    <>
      <Hero />
      <section
        className="shell work-section"
        id="work"
        aria-labelledby="work-title"
      >
        <p className="eyebrow">Selected work</p>
        <h2 id="work-title">Engineering in practice.</h2>
        <div className="homelab-feature">
          <div className="overview-figure">
            <DiagramFigure
              diagram={overview}
              layout={overviewWide}
              mobile={overviewNarrow}
              note="Infrastructure overview"
            />
          </div>
          <div className="feature-copy">
            <p className="eyebrow">Infrastructure</p>
            <h3>{homelab.title}</h3>
            <p>{homelab.summary}</p>
            <p className="feature-stack">{homelab.technologies.join(" · ")}</p>
            <TextLink href={`/projects/${homelab.slug}`}>
              Explore the homelab case study
            </TextLink>
          </div>
        </div>
        <Metrics />
        <p className="audit-date">Inventory audited {auditedOn}</p>
      </section>

      <section
        className="shell delivery-section"
        aria-labelledby="delivery-title"
      >
        <div className="section-split">
          <div>
            <p className="eyebrow">Software quality</p>
            <h2 id="delivery-title">{delivery.title}</h2>
          </div>
          <div>
            <p>{delivery.summary}</p>
            <TextLink href={`/projects/${delivery.slug}`}>
              View implementation
            </TextLink>
          </div>
        </div>
        <DiagramFigure
          diagram={pipeline}
          layout={pipelineWide}
          mobile={pipelineNarrow}
          note="Illustrative workflow"
        />
      </section>

      <section className="method-section" aria-labelledby="method-title">
        <div className="shell method-inner">
          <div className="method-intro">
            <p className="eyebrow">Engineering practice</p>
            <h2 id="method-title">AI-Assisted Engineering &amp; Automation</h2>
            <p>
              I set the objective, review the work and decide what ships. I used
              AI to organize the homelab audit, compare portfolio architecture
              options and draft tests, then checked the results against the
              evidence.
            </p>
          </div>
          <div>
            <DiagramFigure
              diagram={method}
              layout={methodWide}
              mobile={methodNarrow}
              note="Review and iteration"
            />
            <ul className="application-list">
              {aiApplications.map((application) => (
                <li key={application}>{application}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section
        className="background-section"
        aria-labelledby="background-title"
      >
        <div className="shell background-inner">
          <div>
            <p className="eyebrow">Professional background</p>
            <h2 id="background-title">
              From software
              <br /> to systems.
            </h2>
            <p>
              My work in development and IT support informs how I run
              infrastructure and study security.
            </p>
            <TextLink href="/about">More about my background</TextLink>
          </div>
          <ol className="timeline">
            {professionalPath.map((entry) => (
              <li key={entry.title}>
                <p className="timeline-period">{entry.period}</p>
                <div>
                  <h3>{entry.title}</h3>
                  <p>{entry.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
