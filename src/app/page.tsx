import Link from "next/link";
import { Arrow, Eyebrow, ProjectRow } from "@/components/ui";
import { Capabilities, Contact, Contributions } from "@/components/sections";
import { projects, profile } from "@/content/portfolio";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Software & Platform Engineering",
  "Tom Kapon: approximately 10 years of C#/.NET software development, specializing further in platform and cloud infrastructure. Targeting Dallas–Fort Worth.",
  "/",
);

export default function Home() {
  return (
    <div className="wrap">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-topline">
          <Eyebrow>
            <span className="small-dot" /> Software engineer / Platform & cloud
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
              <span>Systems mindset.</span>
            </h1>
            <p className="hero-description">
              I’m Tom Kapon. An experienced software developer bringing a decade
              of C#/.NET experience to a deeper focus on{" "}
              <strong>platform and cloud infrastructure.</strong>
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
                <p>~10 years · C# / .NET</p>
              </div>
              <div className="thread-step">
                <span className="thread-node current" aria-hidden="true" />
                <span className="thread-label">Building depth</span>
                <h2>Linux & automation</h2>
                <p>Python · RHCSA preparation</p>
              </div>
              <div className="thread-step">
                <span className="thread-node" aria-hidden="true" />
                <span className="thread-label">Direction</span>
                <h2>Platform & cloud</h2>
                <p>Infrastructure through software</p>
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
            <span>Based in</span>Switzerland · U.S. citizen
          </p>
          <p>
            <span>Looking toward</span>Dallas–Fort Worth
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
            <h2 id="work-title">From learning to building.</h2>
          </div>
          <Link className="text-link" href="/projects">
            All projects <Arrow />
          </Link>
        </div>
        {projects.slice(0, 1).map((project) => (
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
            Preparing for RHCSA / EX200, developing Python and Linux expertise,
            and learning GitHub Actions.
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
