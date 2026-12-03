import type { ProjectSlug } from "@portfolio/content";

interface CaseStudy {
  heading: string;
  introduction: string;
  sections: { title: string; paragraphs: string[] }[];
}

export const caseStudies: Record<ProjectSlug, CaseStudy> = {
  "infrastructure-security-homelab": {
    heading: "A lab for learning how systems fit together.",
    introduction:
      "I built the lab on a bare-metal Proxmox host so I could operate several Linux systems on one machine and practise deploying and troubleshooting services across separate networks. OPNsense handles routing between the lab networks. A single physical uplink joins the host to my existing home network.",
    sections: [
      {
        title: "Routing and service placement",
        paragraphs: [
          "The home LAN bridge carries Proxmox management, the firewall’s WAN interface and a Plex container. OPNsense routes the production, DMZ and staging networks and handles NAT, packet filtering, DHCP and DNS. The audit records how those segments are wired. It did not assess whether the firewall rules enforce isolation under every condition.",
          "Production is where I run Linux applications, identity and monitoring services. I keep the reverse proxy in the DMZ and use a dedicated RHEL environment for staging. The portfolio runs externally on Vercel.",
        ],
      },
      {
        title: "Tracing a DNS timeout",
        paragraphs: [
          "I investigated a DNS resolution failure and traced the timeout to firewall filtering. After correcting the filtering, I verified that queries resolved over both UDP and TCP. Checking both mattered because a successful UDP query alone would have left TCP untested.",
        ],
      },
      {
        title: "Publishing and observability",
        paragraphs: [
          "I manage domains through Route 53 and use Cloudflare for DNS and publishing. Traefik and cloudflared are present in the DMZ. The audit verified those components separately, so the published diagram marks the external request path as unverified.",
          "I’ve used Prometheus with Node Exporter and Grafana. The audit confirms Node Exporter on the reverse proxy and Grafana and Uptime Kuma in production. Current Prometheus deployment and scrape coverage were outside the verified findings.",
        ],
      },
    ],
  },
  "portfolio-ci-cd-testing": {
    heading: "Repeatable checks for code, content and layout.",
    introduction:
      "I rebuilt this portfolio as two applications in a pnpm workspace. Next.js prebuilds the public pages from versioned content. Express publishes the shared project catalogue as JSON for clients that need it. Reading a case study does not require an API call.",
    sections: [
      {
        title: "What the checks cover",
        paragraphs: [
          "GitHub Actions installs from the frozen lockfile. Quality checks cover formatting, lint and TypeScript. Vitest exercises the diagrams, metadata and client behavior, and Supertest checks the Express request boundary. Playwright runs against a production build to exercise navigation, keyboard controls and responsive layouts.",
          "Browser checks use Chromium, Firefox and WebKit. The visual suite compares a separate set of stable Chromium captures at desktop, tablet and mobile sizes. Axe is used on representative pages and interactive diagram states.",
        ],
      },
      {
        title: "Release and hosting",
        paragraphs: [
          "Vercel hosts the web application separately from the Express service. Preview URL checks are configured as an explicit workflow, and production promotion is a separate reviewed step. The ability to require checks before promotion depends on the repository and Vercel project settings.",
        ],
      },
      {
        title: "Reviewing AI-assisted changes",
        paragraphs: [
          "I use AI to compare implementation options, draft tests and investigate failures. I set the goal and decide what to change after checking the output against the code, configuration and test evidence.",
        ],
      },
    ],
  },
  "platform-incident-lab": {
    heading: "Practising Python through infrastructure concepts.",
    introduction:
      "This learning project gives me a focused place to practise Python, object-oriented design, Git and debugging.",
    sections: [
      {
        title: "Current focus",
        paragraphs: [
          "I’m exploring how to define module boundaries inside one application. I’ll document working features here once there is implementation evidence to share.",
        ],
      },
    ],
  },
};
