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
      "My own Linux lab, where I run services, work through network problems and test changes across production, DMZ and staging networks.",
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
      "The code behind this portfolio: a Next.js site, an Express API and automated checks for the changes I make.",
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
      "A project I’m using to learn Python and practise software design through infrastructure problems. Still in progress.",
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
