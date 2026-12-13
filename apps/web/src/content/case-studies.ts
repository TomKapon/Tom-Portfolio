import type { ProjectSlug } from "@portfolio/content";
import { deliveryCopy, labIntroduction } from "./portfolio-copy";

interface CaseStudy {
  view: "homelab" | "delivery" | "article";
  next: ProjectSlug;
  heading: string;
  introduction: readonly string[];
  sections: { title: string; paragraphs: readonly string[] }[];
}

export const caseStudies: Record<ProjectSlug, CaseStudy> = {
  "infrastructure-security-homelab": {
    view: "homelab",
    next: "portfolio-ci-cd-testing",
    heading: "Why I run the lab",
    introduction: labIntroduction,
    sections: [],
  },
  "portfolio-ci-cd-testing": {
    view: "delivery",
    next: "infrastructure-security-homelab",
    heading: "Build, checks and deployment",
    introduction: deliveryCopy,
    sections: [],
  },
  "platform-incident-lab": {
    view: "article",
    next: "infrastructure-security-homelab",
    heading: "An earlier Python learning project.",
    introduction: [
      "I used this project to practise Python, object-oriented design and Git with infrastructure problems as the starting point. The project is paused while I prioritise Hack The Box Academy.",
    ],
    sections: [],
  },
};

// A verified, completed production release example, not a live status badge.
export const releaseEvidence = {
  revision: "3fbd960da454fac01bd718dab44299bb593b84ef",
  date: "4 December 2026",
  production: "47401706038",
} as const;
