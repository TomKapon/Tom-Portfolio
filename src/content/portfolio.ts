export type ProjectStatus = "In progress" | "Completed" | "Archived";
export type CertificationStatus = "Earned" | "In progress" | "Planned";
export type WebUrl = `https://${string}`;

export interface Project {
  slug: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  category: string;
  problem: string;
  role: string;
  architecture?: string;
  technologies: string[];
  currentFunctionality: string[];
  plannedFunctionality?: string[];
  highlights?: string[];
  lessonsLearned?: string[];
  repositoryUrl?: WebUrl;
  demoUrl?: WebUrl;
  documentationUrl?: WebUrl;
}

export interface Certification {
  name: string;
  issuer: string;
  status: CertificationStatus;
  detail: string;
  earnedOn?: string;
  credentialUrl?: WebUrl;
}

export interface Contribution {
  project: string;
  summary: string;
  url: WebUrl;
  kind: "Code" | "Documentation" | "Issue" | "Review";
}

export interface Experience {
  employer: string;
  role: string;
  period: string;
  description: string;
}

export interface Profile {
  name: string;
  githubUrl: WebUrl;
  email?: string;
  resumeUrl?: `/${string}.pdf` | WebUrl;
}

export const profile: Profile = {
  name: "Tom Kapon",
  githubUrl: "https://github.com/TomKapon",
};

export const projects: Project[] = [
  {
    slug: "platform-incident-lab",
    title: "Platform Incident Lab",
    status: "In progress",
    category: "Hands-on learning project",
    summary:
      "A hands-on learning project connecting Python software design with progressively introduced infrastructure topics.",
    problem:
      "Build practical understanding of infrastructure through software: practise Python, object-oriented programming, Git and debugging in a focused learning project.",
    role: "Personal learning project, currently in development.",
    architecture:
      "Modular-monolith architecture is a learning focus. The project is intended to explore module boundaries within a single application; a completed implementation is not yet documented here.",
    technologies: ["Python", "Object-oriented programming", "Git", "Debugging"],
    currentFunctionality: [
      "The project is in progress. Specific working features and implementation evidence have not yet been published in this portfolio.",
    ],
    plannedFunctionality: [
      "Progressively introduce infrastructure topics as the learning project develops. Detailed capabilities will be documented when implemented and verified.",
    ],
  },
];

export const certifications: Certification[] = [
  {
    name: "RHCSA / EX200",
    issuer: "Red Hat",
    status: "In progress",
    detail:
      "Preparing for the Red Hat Certified System Administrator exam. Certification not yet earned.",
  },
  {
    name: "RHCE",
    issuer: "Red Hat",
    status: "Planned",
    detail: "A future certification goal; not yet earned.",
  },
  {
    name: "CCNA",
    issuer: "Cisco",
    status: "Planned",
    detail: "A future certification goal; not yet earned.",
  },
  {
    name: "AWS certification",
    issuer: "Amazon Web Services",
    status: "Planned",
    detail:
      "A future direction. Specific certification and exam are not yet selected.",
  },
  {
    name: "OpenShift certification",
    issuer: "Red Hat",
    status: "Planned",
    detail:
      "A future direction. Specific certification and exam are not yet selected.",
  },
];

export const experience: Experience[] = [];
export const contributions: Contribution[] = [];

export const capabilities = [
  {
    number: "01",
    title: "Software engineering",
    level: "Established experience",
    description:
      "Approximately 10 years of software development, primarily with C# and .NET.",
    topics: ["C#", ".NET", "Software development"],
  },
  {
    number: "02",
    title: "Linux & automation",
    level: "Actively developing",
    description:
      "Building practical expertise in Python, Linux and automation, alongside preparation for RHCSA / EX200.",
    topics: ["Python", "Linux", "Automation", "GitHub Actions · learning"],
  },
  {
    number: "03",
    title: "Platform & cloud",
    level: "Specialization direction",
    description:
      "Extending a software engineering foundation toward platforms, cloud infrastructure, networking and infrastructure software.",
    topics: [
      "Cloud infrastructure",
      "CI/CD",
      "Networking",
      "Kubernetes / OpenShift · future focus",
    ],
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

export function projectLinks(project: Project) {
  return [
    { label: "Source code", href: project.repositoryUrl },
    { label: "Live demo", href: project.demoUrl },
    { label: "Documentation", href: project.documentationUrl },
  ].filter((link): link is { label: string; href: WebUrl } =>
    Boolean(link.href),
  );
}
