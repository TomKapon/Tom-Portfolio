import {
  capabilities,
  certifications,
  contributions,
  experience,
  profile,
} from "@/content/portfolio";
import { Arrow, Eyebrow, Status } from "./ui";

export function Capabilities() {
  return (
    <section className="section" aria-labelledby="capabilities-title">
      <div className="section-heading">
        <div>
          <Eyebrow>02 / Engineering foundation</Eyebrow>
          <h2 id="capabilities-title">
            Software depth.
            <br />
            Infrastructure security.
          </h2>
        </div>
        <p>
          Professional software and support experience.
          <br />
          Hands-on infrastructure and current security training.
        </p>
      </div>
      <div className="capabilities">
        {capabilities.map((item) => (
          <article key={item.title}>
            <div className="capability-top">
              <span>{item.number}</span>
              <span>{item.level}</span>
            </div>
            <h3>{item.title}</h3>
            <p>{item.description}</p>
            <ul>
              {item.topics.map((topic) => (
                <li key={topic}>{topic}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Certifications() {
  const active = certifications.filter((item) => item.status !== "Planned");
  const planned = certifications.filter((item) => item.status === "Planned");
  return (
    <section className="section" aria-labelledby="certifications-title">
      <div className="section-heading">
        <div>
          <Eyebrow>Learning, with intent</Eyebrow>
          <h2 id="certifications-title">Security training & goals</h2>
        </div>
        <p>
          Current training and future exam plans are shown separately.
          <br />
          They are not earned credentials.
        </p>
      </div>
      {active.map((item) => (
        <article className="certification-row" key={item.name}>
          <div>
            <p className="eyebrow">{item.issuer}</p>
            <h3>{item.name}</h3>
            <p>{item.detail}</p>
            {item.earnedOn && item.status === "Earned" ? (
              <p>Earned {item.earnedOn}</p>
            ) : null}
            {item.credentialUrl ? (
              <a className="text-link" href={item.credentialUrl}>
                View credential <Arrow />
              </a>
            ) : null}
          </div>
          <Status>{item.status}</Status>
        </article>
      ))}
      {planned.length ? (
        <details className="planned-certifications">
          <summary>
            Future certification plans{" "}
            <span>
              {planned.length} planned <span aria-hidden="true">+</span>
            </span>
          </summary>
          <ul>
            {planned.map((item) => (
              <li key={item.name}>
                <strong>{item.name}</strong>
                <span className="eyebrow">Planned</span>
                <p>{item.detail}</p>
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </section>
  );
}

export function ExperienceTimeline() {
  if (!experience.length) return null;
  return (
    <section className="section" aria-labelledby="experience-title">
      <h2 id="experience-title">Experience</h2>
      {experience.map((item) => (
        <article
          className="certification-row"
          key={`${item.employer}-${item.period}`}
        >
          <div>
            <h3>{item.role}</h3>
            <p>
              {item.employer} · {item.period}
            </p>
            <p>{item.description}</p>
          </div>
        </article>
      ))}
    </section>
  );
}

export function Contributions() {
  if (!contributions.length) return null;
  return (
    <section className="section" aria-labelledby="contributions-title">
      <h2 id="contributions-title">Open-source contributions</h2>
      {contributions.map((item) => (
        <article className="certification-row" key={item.url}>
          <div>
            <Eyebrow>{item.kind}</Eyebrow>
            <h3>
              <a href={item.url}>
                {item.project} <Arrow />
              </a>
            </h3>
            <p>{item.summary}</p>
          </div>
        </article>
      ))}
    </section>
  );
}

export function Contact() {
  return (
    <section
      className="contact section"
      id="contact"
      aria-labelledby="contact-title"
    >
      <div>
        <Eyebrow>Contact / Switzerland</Eyebrow>
        <h2 id="contact-title">
          Let’s build
          <br />
          <span>what comes next.</span>
        </h2>
        <p>
          I’m interested in junior DevSecOps and infrastructure security
          opportunities. You can find my work and professional background here.
        </p>
        <div className="flex flex-wrap gap-4 mt-7">
          {profile.email ? (
            <a className="button primary" href={`mailto:${profile.email}`}>
              Get in touch <Arrow />
            </a>
          ) : null}
          <a className="button primary" href={profile.githubUrl}>
            Find me on GitHub <Arrow />
          </a>
          {profile.resumeUrl ? (
            <a className="button secondary" href={profile.resumeUrl}>
              View résumé <Arrow />
            </a>
          ) : null}
        </div>
      </div>
      <div className="contact-location">
        <span className="location-marker" aria-hidden="true">
          ↗
        </span>
        <p>Based in Vaud, Switzerland</p>
        <p className="muted">French · English · Portuguese</p>
      </div>
    </section>
  );
}
