import type { ProjectSlug } from "@portfolio/content";
import { deliveryCopy, labIntroduction } from "./portfolio-copy";

interface CaseStudy {
  heading: string;
  introduction: readonly string[];
  sections: { title: string; paragraphs: readonly string[] }[];
}

export const caseStudies: Record<ProjectSlug, CaseStudy> = {
  "infrastructure-security-homelab": {
    heading: "Why I run the lab",
    introduction: labIntroduction,
    sections: [
      {
        title: "What I recorded and what still needs checking",
        paragraphs: [
          "The three internal software bridges represent Layer-2 attachment domains. OPNsense routes between them according to its configured rules. The dated audit does not establish that every isolation rule was tested.",
          "Cloudflare was the authoritative DNS provider for the reviewed domain on 3 December 2026. A Route 53 hosted zone existed, but the delegation did not use it. GitHub and Vercel are external source and hosting services for this portfolio.",
        ],
      },
    ],
  },
  "portfolio-ci-cd-testing": {
    heading: "What I’m testing and why",
    introduction: deliveryCopy,
    sections: [
      {
        title: "What the checks establish",
        paragraphs: [
          "The architecture tests check that nodes fit the authored canvas and that orthogonal routes reach their source and destination boxes. A Playwright interaction check closes the expanded diagram with Escape and verifies that focus returns to Expand diagram.",
          "Those checks establish geometry and interaction behavior. Separate normal-motion tests observe the rendered markers after scrolling stops, then check pause, replay and offscreen behavior. Visual baselines run with reduced motion and check layout independently. The results describe the checked revision, scenarios and tools.",
        ],
      },
      {
        title: "Release and hosting",
        paragraphs: [
          "The web app and API have separate Vercel projects. A manual preview workflow checks the hosted responses. The manual production workflow runs on main and reruns validation, security, CodeQL and browser checks before deployment.",
        ],
      },
    ],
  },
  "platform-incident-lab": {
    heading: "An earlier Python learning project.",
    introduction: [
      "I used this project to practise Python, object-oriented design and Git with infrastructure problems as the starting point. The project is paused while I prioritise Hack The Box Academy.",
    ],
    sections: [],
  },
};

// Published evidence for a completed run on the reviewed PR revision.
export const reviewedEvidence = {
  revision: "2f922df19d881c6d92902d43791d14f61609e487",
  date: "4 December 2026",
  validation: "47346648305",
  browser: "47346648727",
  security: "47346648951",
  codeql: "47346648660",
  dependencyReview: "47346648336",
} as const;
