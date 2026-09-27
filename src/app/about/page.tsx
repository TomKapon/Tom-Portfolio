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
  "Meet Tom Kapon: an experienced C#/.NET software developer building further expertise in Linux, Python, automation and platform engineering.",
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
          Approximately 10 years in software development. Now specializing
          further in the infrastructure that supports software.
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
            My professional foundation is in software development, primarily
            with C# and .NET. That experience is the starting point for my next
            chapter: platform engineering, cloud infrastructure and
            infrastructure software.
          </p>
          <p>
            I’m currently developing my Python, Linux and automation expertise,
            preparing for RHCSA / EX200 and learning GitHub Actions. Platform
            Incident Lab is where I’m practising software fundamentals while
            progressively exploring infrastructure topics.
          </p>
          <p>
            I’m a U.S. citizen currently based in Switzerland, targeting
            software, platform and cloud-infrastructure opportunities in
            Dallas–Fort Worth.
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
