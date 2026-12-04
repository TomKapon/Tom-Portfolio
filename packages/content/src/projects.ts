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
      "A self-managed lab for running Linux services across routed networks, with identity, monitoring and service publishing.",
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
      "A Next.js and TypeScript portfolio with a separate Express API, automated checks and repeatable production builds.",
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
      "An in-progress Python learning project connecting software design with infrastructure fundamentals.",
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
