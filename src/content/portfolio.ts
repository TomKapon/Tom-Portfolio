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
    slug: "linux-network-homelab",
    title: "Linux & Network Homelab",
    status: "In progress",
    category: "Infrastructure & security",
    summary:
      "A personal Proxmox lab for Linux, network segmentation, HTTPS service publishing and monitoring.",
    problem:
      "Learn how infrastructure components interact by running them together and troubleshooting failures in a lab I can control.",
    role: "Built the environment on a mini-PC and carried out the configuration and troubleshooting in my own lab.",
    architecture:
      "Proxmox VE runs directly on the mini-PC and hosts Ubuntu Server and RHEL VMs. A MikroTik router and switch provide network connectivity; virtualized OPNsense separates the lab LAN from a DMZ hosting the Traefik reverse proxy.",
    technologies: [
      "Proxmox VE",
      "Ubuntu Server",
      "RHEL",
      "MikroTik",
      "OPNsense",
      "Traefik",
      "AWS DNS",
      "Cloudflare",
      "Authentik",
      "Prometheus",
      "Grafana",
      "Node Exporter",
    ],
    currentFunctionality: [
      "Self-hosted services are published via HTTPS through Traefik. I manage domains and DNS on AWS and use Cloudflare as a proxy; workloads run in the homelab rather than on AWS compute.",
      "Authentik controls access to monitoring interfaces. I have worked with Prometheus, Grafana and Node Exporter for lab monitoring.",
    ],
    highlights: [
      "Traced a DNS timeout to firewall filtering, then confirmed resolution over both UDP and TCP.",
    ],
  },
  {
    slug: "portfolio-ci",
    title: "Portfolio CI & Testing",
    status: "Completed",
    category: "Software quality",
    summary:
      "A Next.js and TypeScript portfolio with automated checks for changes to code and content.",
    problem:
      "Catch regressions early and make the same checks repeatable locally and in CI.",
    role: "Built and maintain the site and its validation workflow.",
    technologies: [
      "Next.js",
      "TypeScript",
      "GitHub Actions",
      "Vitest",
      "ESLint",
    ],
    currentFunctionality: [
      "GitHub Actions runs linting, TypeScript checks, Vitest tests and a production build.",
      "Tests cover content rendering, route behavior and metadata. I use AI to explore diagnoses and draft tests, then check its suggestions against the code, configuration, logs or test output.",
    ],
  },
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
    name: "Junior Cybersecurity Analyst",
    issuer: "Hack The Box Academy",
    status: "In progress",
    detail:
      "Current learning path with practical exercises in security analysis. This is training, not an earned certification.",
  },
  {
    name: "CJCA",
    issuer: "Hack The Box",
    status: "Planned",
    detail:
      "Next certification goal after the current learning path; not yet earned.",
  },
  {
    name: "CPTS",
    issuer: "Hack The Box",
    status: "Planned",
    detail: "A later goal in offensive security; not yet earned.",
  },
];

export const experience: Experience[] = [
  {
    employer: "Independent IT support · Switzerland",
    role: "Independent IT Support",
    period: "Jul 2024 – Oct 2025",
    description: "Troubleshot workstation, software and connectivity issues.",
  },
  {
    employer: "Performance Automobiles · Bussigny",
    role: "IT Consultant",
    period: "Jul 2023 – Jun 2024",
    description:
      "Supported Windows and Microsoft 365 and investigated email and network incidents.",
  },
  {
    employer: "La Poste · Switzerland",
    role: "IT Support Specialist",
    period: "Mar 2022 – Jul 2023",
    description:
      "Provided L1/L2 support for Active Directory, VPN and business applications; documented and tracked incidents.",
  },
  {
    employer: "Atlas",
    role: "Full-stack .NET / React Developer",
    period: "Jul 2020 – Feb 2022",
    description: "Developed, maintained and tested applications.",
  },
  {
    employer: "Independent",
    role: "Full-stack .NET / React Developer",
    period: "Feb 2017 – Mar 2020",
    description: "Software development with C#/.NET and React.",
  },
  {
    employer: "Helasoft",
    role: "Full-stack .NET / Angular Developer",
    period: "Jul 2012 – Dec 2016",
    description: "Software development with C#/.NET and Angular.",
  },
];
export const contributions: Contribution[] = [];

export const capabilities = [
  {
    number: "01",
    title: "Software & testing",
    level: "Professional background",
    description:
      "Prior C#/.NET development and IT support experience. Current project work includes GitHub Actions and automated tests; I am refreshing Python fundamentals and OOP.",
    topics: ["C#/.NET", "Git", "GitHub Actions", "Vitest"],
  },
  {
    number: "02",
    title: "Infrastructure & monitoring",
    level: "Hands-on lab experience",
    description:
      "Comfortable in the Linux terminal. I work with virtual machines, firewall rules, service publishing and monitoring in my homelab, while building depth in systemd and packet analysis.",
    topics: ["Linux", "Proxmox VE", "OPNsense", "Prometheus", "Grafana"],
  },
  {
    number: "03",
    title: "Infrastructure security",
    level: "Current training & direction",
    description:
      "Studying on Hack The Box Academy with the goal of specializing in offensive security. I’m interested in how teams verify that protections work in practice.",
    topics: ["Hack The Box Academy", "DevSecOps", "Offensive security"],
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
