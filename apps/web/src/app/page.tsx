import { getImageProps } from "next/image";
import Link from "next/link";
import { projects } from "@portfolio/content";
import { Metrics, PrimaryLink, TextLink } from "../components/editorial";
import { profile } from "../content/profile";
import {
  aiCopy,
  backgroundCopy,
  deliveryCopy,
  dnsAccount,
  heroCopy,
  labIntroduction,
  studyCopy,
  studyStatus,
} from "../content/portfolio-copy";
import { snapshotNote } from "../content/homelab";
import { DiagramFigure } from "../features/diagrams/diagram-figure";
import {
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
              DEVELOPMENT · LINUX · SECURITY
            </p>
            <h1 id="hero-title">{profile.name}</h1>
            <div className="hero-intro">
              <p className="hero-headline">
                Software development,{" "}
                <span>Linux infrastructure &amp; DevSecOps.</span>
              </p>
              {heroCopy.map((paragraph) => (
                <p className="hero-description" key={paragraph}>
                  {paragraph}
                </p>
              ))}
              <div className="hero-actions">
                <PrimaryLink href={`/projects/${homelab.slug}`}>
                  Explore the homelab
                </PrimaryLink>
                <Link
                  className="button button--quiet"
                  href={`/projects/${delivery.slug}`}
                >
                  See how this site is tested
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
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
        aria-labelledby="dns-title"
      >
        <div className="section-split">
          <h2 id="dns-title">Checking a DNS fix.</h2>
          <div>
            <p>{dnsAccount}</p>
            <TextLink href={`/projects/${homelab.slug}#dns-troubleshooting`}>
              Read the DNS account
            </TextLink>
          </div>
        </div>
      </section>

      <section className="shell work-section" aria-labelledby="homelab-title">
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
            <h2 id="homelab-title">The network and machines I run at home.</h2>
            {labIntroduction.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <TextLink href={`/projects/${homelab.slug}#topology`}>
              Explore the complete homelab
            </TextLink>
          </div>
        </div>
        <Metrics />
        <p className="audit-date">{snapshotNote}</p>
      </section>

      <section
        className="shell delivery-section"
        aria-labelledby="delivery-title"
      >
        <div className="section-split">
          <h2 id="delivery-title">The checks behind this portfolio.</h2>
          <div>
            <p>{deliveryCopy[0]}</p>
            <TextLink href={`/projects/${delivery.slug}`}>
              Explore the tests and workflow results
            </TextLink>
          </div>
        </div>
        <DiagramFigure
          diagram={pipeline}
          layout={pipelineWide}
          mobile={pipelineNarrow}
          note="Example GitHub Actions run"
        />
      </section>

      <section
        className="shell delivery-section study-section"
        aria-labelledby="study-title"
      >
        <div className="section-split">
          <h2 id="study-title">What I’m developing next.</h2>
          <div>
            {studyCopy.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <dl className="lane-list">
              {studyStatus.map(([label, description]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section
        className="background-section"
        aria-labelledby="background-title"
      >
        <div className="shell background-inner">
          <h2 id="background-title">My background.</h2>
          <div>
            {backgroundCopy.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <TextLink href="/about">See my experience by role</TextLink>
          </div>
        </div>
      </section>

      <section className="method-section" aria-labelledby="method-title">
        <div className="shell method-inner">
          <div className="method-intro">
            <h2 id="method-title">How I use AI in the work.</h2>
            {aiCopy.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <DiagramFigure
            diagram={method}
            layout={methodWide}
            mobile={methodNarrow}
          />
        </div>
      </section>
    </>
  );
}
