import { TextLink } from "../../components/editorial";
import { experience, profile } from "../../content/profile";
import { pageMetadata } from "../../lib/seo";

export const metadata = pageMetadata(
  "About",
  "Tom Kapon’s software development and IT support experience and current infrastructure security training.",
  "/about",
);

export default function AboutPage() {
  return (
    <div className="shell interior">
      <header className="page-intro">
        <p className="eyebrow">About Tom Kapon</p>
        <h1>
          From software
          <br /> to systems.
        </h1>
        <p>{profile.introduction}</p>
      </header>
      <section className="case-overview about-context">
        <h2>What I’m working on</h2>
        <div>
          {profile.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </section>
      <section className="experience" aria-labelledby="experience-title">
        <p className="eyebrow">Professional background</p>
        <h2 id="experience-title">Experience</h2>
        <ol className="timeline">
          {experience.map((entry) => (
            <li key={entry.period}>
              <p className="timeline-period">{entry.period}</p>
              <div>
                <h3>{entry.role}</h3>
                <p className="employer">{entry.employer}</p>
                <p>{entry.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
      <div className="next-project">
        <TextLink href="/projects">Explore my projects</TextLink>
      </div>
    </div>
  );
}
