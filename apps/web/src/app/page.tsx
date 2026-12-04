import { getImageProps } from "next/image";
import { findProject } from "@portfolio/content";
import { Metrics, PrimaryLink, TextLink } from "../components/editorial";
import { reviewedEvidence } from "../content/case-studies";
import { profile } from "../content/profile";
import {
  aiCopy,
  dnsTeaser,
  heroCopy,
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

const homelab = findProject("infrastructure-security-homelab")!;
const delivery = findProject("portfolio-ci-cd-testing")!;
const incidentLab = findProject("platform-incident-lab")!;
const homelabPath = `/projects/${homelab.slug}`;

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
          <p className="hero-headline">
            Software development,{" "}
            <span>Linux infrastructure &amp; security.</span>
          </p>
          <p className="hero-description">{heroCopy}</p>
          <div className="hero-actions">
            <PrimaryLink href="#work">Explore my work</PrimaryLink>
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
        <div className="selected-lead">
          <article className="selected-project selected-project--lead">
            <p className="eyebrow">Infrastructure</p>
            <h3>{homelab.title}</h3>
            <p>
              I run a Proxmox lab to practise Linux administration, work through
              network problems, and see how services behave across different
              networks.
            </p>
            <TextLink href={homelabPath}>Read the homelab case study</TextLink>
          </article>
          <aside className="investigation" aria-labelledby="dns-title">
            <p className="eyebrow">Troubleshooting</p>
            <h3 id="dns-title">Tracing a DNS timeout</h3>
            <p>{dnsTeaser}</p>
            <TextLink href={`${homelabPath}#dns-troubleshooting`}>
              Read the DNS account
            </TextLink>
          </aside>
        </div>

        <article className="selected-project delivery-project">
          <div className="section-split">
            <div>
              <p className="eyebrow">Software delivery</p>
              <h3>{delivery.title}</h3>
            </div>
            <div>
              <p>
                I use this site to practise shipping changes with checks I can
                inspect, from tests and browser behaviour to build and preview
                verification.
              </p>
              <TextLink href={`/projects/${delivery.slug}`}>
                See the checks and results
              </TextLink>
            </div>
          </div>
          <DiagramFigure
            diagram={pipeline}
            layout={pipelineWide}
            mobile={pipelineNarrow}
            note="Example GitHub Actions run"
          />
        </article>
        <aside
          className="learning-project"
          aria-labelledby="learning-project-title"
        >
          <div>
            <p className="eyebrow">Learning project · Paused</p>
            <h3 id="learning-project-title">{incidentLab.title}</h3>
            <p>
              An earlier Python and object-oriented design exercise. I’ve paused
              it while I focus on Hack The Box Academy.
            </p>
          </div>
          <TextLink href={`/projects/${incidentLab.slug}`}>
            Read the project notes
          </TextLink>
        </aside>
      </section>

      <section
        className="shell home-section homelab-section"
        aria-labelledby="homelab-title"
      >
        <div className="section-intro">
          <h2 id="homelab-title">Inside my homelab</h2>
          <p>
            Follow an example path through the lab, then open the full topology
            to inspect the bridges, guests, and services.
          </p>
          <TextLink href={`${homelabPath}#topology`}>
            Explore the full topology
          </TextLink>
        </div>
        <DiagramFigure
          diagram={overview}
          layout={overviewWide}
          mobile={overviewNarrow}
        />
        <Metrics />
        <p className="audit-date">{snapshotNote}</p>
      </section>

      <section
        className="shell home-section"
        aria-labelledby="background-title"
      >
        <div className="section-split">
          <h2 id="background-title">My background</h2>
          <div>
            <p>
              I worked in software development from 2012 to 2022, building and
              maintaining C#/.NET applications, REST APIs, and React and Angular
              frontends. I then worked in IT support in Switzerland, handling
              Windows, Microsoft 365, Active Directory, VPNs, and connectivity
              incidents.
            </p>
            <TextLink href="/about">See my experience by role</TextLink>
          </div>
        </div>
      </section>

      <section className="shell home-section" aria-labelledby="study-title">
        <div className="section-split">
          <h2 id="study-title">What I’m learning</h2>
          <div>
            <dl className="study-list">
              {studyStatus.map(([label, description]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{description}</dd>
                </div>
              ))}
            </dl>
            <p>
              I’m interested in offensive infrastructure security over the
              longer term. That informs how I think about what a deployment
              exposes and what its checks can catch.
            </p>
          </div>
        </div>
      </section>

      <section className="method-section" aria-labelledby="method-title">
        <div className="shell">
          <div className="section-intro">
            <h2 id="method-title">How I use AI in the work</h2>
            {aiCopy.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <TextLink
              href={`${profile.repository}/blob/${reviewedEvidence.revision}/tests/e2e/portfolio-motion.e2e.ts`}
            >
              See the motion tests
            </TextLink>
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
