export const projectCategories = [
  "infrastructure",
  "software",
  "learning",
] as const;
export type ProjectCategory = (typeof projectCategories)[number];

export interface Project {
  slug: string;
  category: ProjectCategory;
  title: string;
  summary: string;
  technologies: readonly string[];
}

export const projects = [
  {
    slug: "infrastructure-security-homelab",
    title: "Infrastructure & Security Homelab",
    category: "infrastructure",
    summary:
      "A DNS troubleshooting account and the dated inventory of my Proxmox homelab, with nine guests across the Home LAN, production, DMZ and staging.",
    technologies: [
      "Proxmox",
      "OPNsense",
      "Linux",
      "Traefik",
      "Authentik",
      "Grafana",
    ],
  },
  {
    slug: "portfolio-ci-cd-testing",
    title: "Portfolio CI/CD & Testing",
    category: "software",
    summary:
      "A Next.js site and Express API with GitHub Actions for testing, security checks, production builds and preview verification.",
    technologies: [
      "Next.js",
      "TypeScript",
      "Express",
      "Vitest",
      "Playwright",
      "GitHub Actions",
    ],
  },
  {
    slug: "platform-incident-lab",
    title: "Platform Incident Lab",
    category: "learning",
    summary:
      "An earlier project for practising Python, object-oriented design and Git. Paused while I prioritise Hack The Box Academy.",
    technologies: ["Python", "Git", "Object-oriented programming"],
  },
] as const satisfies readonly Project[];

export type ProjectSlug = (typeof projects)[number]["slug"];

export function getProjects(category?: ProjectCategory): readonly Project[] {
  return category
    ? projects.filter((project) => project.category === category)
    : projects;
}

export function findProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}

export const categoryLabels: Record<ProjectCategory, string> = {
  infrastructure: "Infrastructure",
  software: "Software quality",
  learning: "Learning project",
};
