import type { ProjectSlug } from "@portfolio/content";

interface CaseStudy {
  heading: string;
  introduction: string;
  sections: { title: string; paragraphs: string[] }[];
}

export const caseStudies: Record<ProjectSlug, CaseStudy> = {
  "infrastructure-security-homelab": {
    heading: "The infrastructure I build and learn on.",
    introduction:
      "I built this lab to get more comfortable running the systems behind an application. A bare-metal Proxmox host lets me run several Linux environments on one machine. OPNsense routes the lab networks, and a single physical uplink connects the host to my home network. It gives me somewhere to deploy services, investigate failures and understand the consequences of a change.",
    sections: [
      {
        title: "How I’ve organized the lab",
        paragraphs: [
          "The home LAN bridge connects Proxmox management, the firewall’s WAN interface and a Plex container. OPNsense handles NAT, filtering, DHCP and DNS for the production, DMZ and staging networks. The topology shows the connections recorded in the audit; it isn’t a claim that every isolation rule has been tested.",
          "I run Linux applications, identity and monitoring services in production, keep the reverse proxy in the DMZ and use a dedicated RHEL environment for staging. The portfolio itself runs on Vercel, outside the lab.",
        ],
      },
      {
        title: "Tracing a DNS timeout",
        paragraphs: [
          "One DNS failure led me back to the firewall. I traced the timeout to filtering, corrected it and checked that queries worked over both UDP and TCP. That last step mattered: getting an answer over UDP didn’t tell me whether TCP worked too. It’s a small example of the kind of troubleshooting I use the lab to practise.",
        ],
      },
      {
        title: "Publishing and observability",
        paragraphs: [
          "The lab brings together domain management through Route 53, Cloudflare, Traefik and cloudflared. The request-flow view separates DNS and domain configuration from the traffic path. Some components were verified individually during the audit, so the connections that still need an end-to-end check are marked in the diagram.",
          "I use monitoring to help investigate what a service is doing. The inventory records Node Exporter on the reverse proxy, with Grafana and Uptime Kuma in production. I’ve also worked with Prometheus; its current deployment and scrape coverage weren’t part of the verified snapshot.",
        ],
      },
    ],
  },
  "portfolio-ci-cd-testing": {
    heading: "How I build and check this portfolio.",
    introduction:
      "I rebuilt the portfolio as a Next.js site and a small Express API in the same pnpm workspace. Next.js renders the pages from versioned content, and Express exposes the shared project catalogue as JSON. The site can show that content directly, so reading a case study doesn’t depend on the API being available.",
    sections: [
      {
        title: "What the checks cover",
        paragraphs: [
          "I use GitHub Actions to run the same checks for each change: formatting, lint, TypeScript, tests and production builds. Vitest covers diagram geometry, metadata and client behavior. Supertest checks how the API handles valid and invalid requests.",
          "Playwright exercises the production build in Chromium, Firefox and WebKit. It checks navigation, keyboard controls and responsive layouts. Separate screenshot comparisons cover desktop, tablet and mobile, and Axe checks representative pages and interactive diagram states for accessibility issues.",
        ],
      },
      {
        title: "Release and hosting",
        paragraphs: [
          "The web app and API have separate Vercel projects. I use previews to check the hosted result before a production release. The repository contains a manual release workflow; branch protection and deployment settings are separate controls, so a workflow being present doesn’t by itself make every check mandatory.",
        ],
      },
      {
        title: "Reviewing AI-assisted changes",
        paragraphs: [
          "AI helps me compare approaches, draft code and tests, and investigate failures. I review the output against the repository and the running application. When a check fails, I work through the cause before keeping the change.",
        ],
      },
    ],
  },
  "platform-incident-lab": {
    heading: "Learning Python through a project of my own.",
    introduction:
      "I’m using this project to practise Python, object-oriented design, Git and debugging with infrastructure problems as the starting point.",
    sections: [
      {
        title: "Current focus",
        paragraphs: [
          "Right now I’m working on how to divide one application into clear modules. It’s still a learning project. I’ll add examples here as I have working features to show.",
        ],
      },
    ],
  },
};
