import { projects } from "@/content/portfolio";
import { Eyebrow, ProjectRow } from "@/components/ui";
import { Contact } from "@/components/sections";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata(
  "Projects",
  "Explore Tom Kapon’s work in progress: hands-on software learning with an infrastructure direction, starting with Platform Incident Lab.",
  "/projects",
);

export default function ProjectsPage() {
  return (
    <div className="wrap">
      <header className="page-intro">
        <Eyebrow>Selected work / Project index</Eyebrow>
        <h1>
          Software, with
          <br />
          <span>a systems focus.</span>
        </h1>
        <p>
          A growing collection of hands-on work. Each project distinguishes what
          is in progress from what is planned.
        </p>
      </header>
      <section className="project-index" aria-labelledby="projects-heading">
        <div className="index-heading">
          <h2 id="projects-heading">Projects</h2>
          <span className="eyebrow">
            {String(projects.length).padStart(2, "0")} project
            {projects.length !== 1 ? "s" : ""}
          </span>
        </div>
        {projects.map((project, index) => (
          <ProjectRow project={project} index={index} key={project.slug} />
        ))}
      </section>
      <Contact />
    </div>
  );
}
