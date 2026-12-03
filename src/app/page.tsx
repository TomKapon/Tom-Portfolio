import Link from "next/link";
import { Arrow, Eyebrow, ProjectRow } from "@/components/ui";
import { Capabilities, Contact, Contributions } from "@/components/sections";
import { projects, profile } from "@/content/portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "DevSecOps & Infrastructure Security",
  "Tom Kapon brings C#/.NET and IT support experience to hands-on infrastructure security, monitoring and automated tests.",
  "/",
);

export default function Home() {
  return (
    <div className="wrap">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-topline">
          <Eyebrow>
            <span className="small-dot" /> Software development / DevSecOps
            focus
          </Eyebrow>
          <span className="edition" aria-hidden="true">
            PORTFOLIO — 01
          </span>
        </div>
        <div className="hero-grid">
          <div className="hero-copy">
            <h1 id="hero-title">
              Software
              <br />
              experience.
              <br />
              <span>Security focus.</span>
            </h1>
            <p className="hero-description">
              I’m Tom Kapon. I bring a background in C#/.NET development and IT
              support to <strong>DevSecOps and infrastructure security.</strong>
            </p>
            <div className="hero-actions">
              <Link className="button primary" href="/projects">
                Explore my work <Arrow />
              </Link>
              <Link className="button secondary" href="/about">
                The background <Arrow />
              </Link>
            </div>
          </div>
          <aside className="engineering-note" aria-label="Engineering focus">
            <div className="note-header">
              <span className="eyebrow">The engineering thread</span>
              <span aria-hidden="true">[ 01 → 03 ]</span>
            </div>
            <div className="thread">
              <div className="thread-step">
                <span className="thread-node filled" aria-hidden="true" />
                <span className="thread-label">Foundation</span>
                <h2>Software development</h2>
                <p>C# / .NET · IT support</p>
              </div>
              <div className="thread-step">
                <span className="thread-node current" aria-hidden="true" />
                <span className="thread-label">Building depth</span>
                <h2>Linux & monitoring</h2>
                <p>Proxmox · Prometheus · Grafana</p>
              </div>
              <div className="thread-step">
                <span className="thread-node" aria-hidden="true" />
                <span className="thread-label">Direction</span>
                <h2>Infrastructure security</h2>
                <p>Hack The Box Academy · DevSecOps</p>
              </div>
            </div>
            <div className="note-footer">
              <span aria-hidden="true">↳</span> A software foundation. A systems
              focus.
            </div>
          </aside>
        </div>
        <div className="hero-facts">
          <p>
            <span>Experience</span>~10 years in software
          </p>
          <p>
            <span>Based in</span>Vaud, Switzerland
          </p>
          <p>
            <span>Languages</span>French · English · Portuguese
          </p>
          <a href={profile.githubUrl}>
            GitHub <Arrow />
          </a>
        </div>
      </section>
      <section className="section" aria-labelledby="work-title">
        <div className="section-heading">
          <div>
            <Eyebrow>01 / Selected work</Eyebrow>
            <h2 id="work-title">Projects I can walk you through.</h2>
          </div>
          <Link className="text-link" href="/projects">
            All projects <Arrow />
          </Link>
        </div>
        {projects.slice(0, 2).map((project) => (
          <ProjectRow project={project} key={project.slug} />
        ))}
      </section>
      <Capabilities />
      <section className="learning-strip" aria-labelledby="learning-title">
        <div className="learning-symbol" aria-hidden="true">
          ↳
        </div>
        <div>
          <Eyebrow>Currently in focus</Eyebrow>
          <h2 id="learning-title">Building the next layer.</h2>
          <p>
            I’m taking the Junior Cybersecurity Analyst path at Hack The Box
            Academy, with offensive security as my longer-term direction.
          </p>
        </div>
        <Link className="text-link" href="/about#learning">
          Explore my direction <Arrow />
        </Link>
      </section>
      <Contributions />
      <Contact />
    </div>
  );
}
