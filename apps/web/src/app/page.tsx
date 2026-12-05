import { getImageProps } from "next/image";
import { findProject } from "@portfolio/content";
import { PrimaryLink, SecondaryLink, TextLink } from "../components/editorial";
import { releaseEvidence } from "../content/case-studies";
import { profile, publicLinks } from "../content/profile";
import {
  aiCopy,
  backgroundCopy,
  featuredStories,
  hero,
  homelabPath,
  studyStatus,
} from "../content/portfolio-copy";
import { DiagramFigure } from "../features/diagrams/diagram-figure";
import {
  overview,
  overviewNarrow,
  overviewWide,
} from "../features/diagrams/infrastructure";
const incidentLab = findProject("platform-incident-lab")!;

function Hero() {
  const { props: portrait } = getImageProps({
    src: "/editorial/portrait.png",
    alt: "Tom Kapon",
    width: 954,
    height: 954,
    sizes:
      "(max-width: 488px) 90vw, (max-width: 720px) 440px, (max-width: 1200px) 42vw, 580px",
    loading: "eager",
    className: "portrait-image",
  });

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="shell hero-inner">
        <div className="hero-copy">
          <h1 id="hero-title">{profile.name}</h1>
          <p className="hero-headline">{hero.headline}</p>
          <p className="hero-description">
            My background is in <strong>{hero.background}</strong>.{" "}
            {hero.currentWork} I’m developing my skills in{" "}
            <strong>{hero.direction}</strong>.
          </p>
          <p className="hero-opportunity">{hero.opportunities}</p>
          <p className="hero-location">
            {hero.location} · {hero.languages}
          </p>
          <div className="hero-actions">
            <PrimaryLink href="#work">View my work</PrimaryLink>
            {publicLinks.contact && (
              <SecondaryLink href={publicLinks.contact}>
                Contact me
              </SecondaryLink>
            )}
            {publicLinks.cv && <TextLink href={publicLinks.cv}>CV</TextLink>}
          </div>
        </div>
        <div className="hero-portrait">
          {/* Responsive optimizer sources without style attributes under the strict CSP. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={portrait.src}
            srcSet={portrait.srcSet}
            sizes={portrait.sizes}
            width={portrait.width}
            height={portrait.height}
            alt={portrait.alt}
            decoding={portrait.decoding}
            loading={portrait.loading}
            fetchPriority="high"
            className={portrait.className}
          />
        </div>
      </div>
    </section>
  );
}

export default function Homepage() {
  return (
    <>
      <Hero />
      <section
        className="shell home-section"
        id="work"
        aria-labelledby="work-title"
      >
        <h2 id="work-title">Selected work</h2>
        <div className="featured-stories">
          {featuredStories.map(({ title, summary, href, link }) => (
            <article className="selected-project" key={href}>
              <h3>{title}</h3>
              <p>{summary}</p>
              <TextLink href={href}>{link}</TextLink>
            </article>
          ))}
        </div>
      </section>

      <section
        className="shell home-section"
        aria-labelledby="background-title"
      >
        <div className="section-split">
          <h2 id="background-title">Professional background</h2>
          <div>
            {backgroundCopy.slice(0, 2).map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <TextLink href="/about#experience-title">
              See my experience timeline
            </TextLink>
          </div>
        </div>
      </section>

      <section className="shell home-section" aria-labelledby="homelab-title">
        <div className="section-split">
          <h2 id="homelab-title">Inside my homelab</h2>
          <div>
            <p>
              The full topology shows the bridges and guests, with machine
              details and views for services, publishing and observability.
            </p>
            <TextLink href={`${homelabPath}#topology`}>
              Explore the full topology
            </TextLink>
          </div>
        </div>
        <details className="homelab-preview">
          <summary>Show an example network route</summary>
          <DiagramFigure
            diagram={overview}
            layout={overviewWide}
            mobile={overviewNarrow}
            note="Illustrative route"
          />
        </details>
      </section>

      <section className="shell home-section" aria-labelledby="study-title">
        <h2 id="study-title">What I’m learning</h2>
        <dl className="study-list">
          {studyStatus.map(({ area, description, goals }) => (
            <div key={area}>
              <dt>{area}</dt>
              <dd>{description}</dd>
              <dd>{goals}</dd>
            </div>
          ))}
        </dl>
        <section
          className="learning-project"
          aria-labelledby="earlier-work-title"
        >
          <div>
            <h3 id="earlier-work-title">Earlier learning</h3>
            <p>
              {incidentLab.title}. {incidentLab.summary}
            </p>
          </div>
          <TextLink href={`/projects/${incidentLab.slug}`}>
            Read the project notes
          </TextLink>
        </section>
      </section>

      <section className="method-section" aria-labelledby="method-title">
        <div className="shell">
          <div className="section-intro">
            <h2 id="method-title">How I use AI in the work</h2>
            {aiCopy.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <TextLink
              href={`${profile.repository}/blob/${releaseEvidence.revision}/tests/e2e/portfolio-motion.e2e.ts`}
            >
              See the motion tests
            </TextLink>
          </div>
        </div>
      </section>
    </>
  );
}
