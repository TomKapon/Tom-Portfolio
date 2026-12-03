import {
  Capabilities,
  Certifications,
  Contact,
  Contributions,
  ExperienceTimeline,
} from "@/components/sections";
import { Eyebrow } from "@/components/ui";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "About",
  "Meet Tom Kapon: a C#/.NET and IT support background, practical homelab experience and current training in infrastructure security.",
  "/about",
);

export default function AboutPage() {
  return (
    <div className="wrap">
      <header className="page-intro">
        <Eyebrow>About / Tom Kapon</Eyebrow>
        <h1>
          A developer’s foundation.
          <br />
          <span>A broader systems view.</span>
        </h1>
        <p>
          A background in C#/.NET development and IT support, now focused on
          DevSecOps and infrastructure security.
        </p>
      </header>
      <section className="about-story" aria-labelledby="background-title">
        <div>
          <Eyebrow>The background</Eyebrow>
          <h2 id="background-title">
            Experience that
            <br />
            carries forward.
          </h2>
        </div>
        <div className="prose">
          <p>
            I worked in C#/.NET development before moving into IT support in
            Switzerland. Both roles taught me to reproduce an issue, narrow down
            the cause and check that a fix works.
          </p>
          <p>
            I apply that method in my Proxmox homelab, from firewall and DNS
            troubleshooting to service publishing and monitoring. In software
            projects I use AI to explore hypotheses and draft tests, then
            validate the results against available evidence.
          </p>
          <p>
            I’m based in Vaud, Switzerland, and currently taking the Junior
            Cybersecurity Analyst path at Hack The Box Academy. I want to
            specialize in offensive security and use that perspective to improve
            how infrastructure is secured and verified.
          </p>
        </div>
      </section>
      <ExperienceTimeline />
      <Capabilities />
      <div id="learning">
        <Certifications />
      </div>
      <Contributions />
      <Contact />
    </div>
  );
}
