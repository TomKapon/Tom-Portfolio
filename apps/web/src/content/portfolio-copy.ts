import type { ProjectSlug } from "@portfolio/content";

export const hero = {
  headline: "Cybersecurity, software and infrastructure.",
  background: "C#/.NET development and IT support",
  currentWork:
    "I run a Proxmox homelab and work on Linux, troubleshooting and automated security checks.",
  direction: "offensive security",
  opportunities: "Open to cybersecurity roles and technical collaborations.",
  location: "Crissier, Switzerland",
  languages: "French, English and Portuguese",
};

const homelabSlug = "infrastructure-security-homelab" satisfies ProjectSlug;
const deliverySlug = "portfolio-ci-cd-testing" satisfies ProjectSlug;

export const dnsTitle = "Fixing DNS timeouts on a lab server";
export const dnsAnchor = "dns-troubleshooting";
export const homelabPath = `/projects/${homelabSlug}`;

export const dnsStory = {
  title: dnsTitle,
  summary:
    "My lab server’s web services were responding, but its DNS service wasn’t answering queries from my workstation. I tested it with dig, corrected the firewall permissions for the service, and repeated the checks over UDP and TCP. Both returned the expected address.",
  href: `${homelabPath}#${dnsAnchor}`,
  link: "Read the troubleshooting steps",
};

export const featuredStories = [
  dnsStory,
  {
    title: "Running my infrastructure lab",
    summary:
      "I run a Proxmox homelab with Linux guests, OPNsense and separate bridges for production, DMZ and staging. I use it to administer systems, deploy services and investigate network problems. The case study shows the full topology and the services on each machine.",
    href: homelabPath,
    link: "Explore the lab",
  },
  {
    title: "Automating software tests and security checks",
    summary:
      "This portfolio uses GitHub Actions to check code, run tests and security scans, and verify releases. I use the checks to review changes before deployment. The case study shows the workflow, source and a completed release.",
    href: `/projects/${deliverySlug}`,
    link: "See the pipeline and results",
  },
] as const;

export const labIntroduction = [
  "I run this lab to give myself a place to administer Linux, deploy services, and work through network and application problems. The bare-metal Proxmox host has one physical connection to the home network. OPNsense handles routing and filtering between its home LAN, production, DMZ, and staging interfaces.",
  "The bridge layout gives the reverse proxy a DMZ attachment and the RHEL staging VM its own attachment. The deployment and monitoring guests sit on the production bridge. Plex and Proxmox management share the home LAN bridge with the OPNsense WAN interface. The diagrams show these configured placements and label the paths that still need verification.",
];

export const deliveryCopy = [
  "Next.js serves this portfolio and its diagrams. A separate Express API exposes the same project catalogue. Both applications share a pnpm workspace, so their content stays consistent while they build and deploy independently.",
  "GitHub Actions checks formatting, lint and types, runs test suites and builds both applications. I use Playwright for browser tests, axe for accessibility checks and Lighthouse for mobile lab performance checks. I also use previews to inspect changes before release.",
];

export const backgroundCopy = [
  "I worked in software development from 2012 to 2022, building and maintaining C#/.NET applications with React and Angular. My work included REST APIs, SQL, Git and application testing.",
  "I then worked in IT support in Switzerland, dealing with Windows, Microsoft 365, Active Directory, VPNs and software and connectivity incidents.",
  "I’m now developing my offensive security skills alongside my homelab and software projects.",
];

export const studyStatus = [
  {
    area: "Cybersecurity analysis",
    description:
      "I’m studying Hack The Box Academy’s Junior Cybersecurity Analyst path, covering offensive and defensive fundamentals.",
    goals: "Certification goal: HTB CJCA.",
  },
  {
    area: "Penetration testing",
    description:
      "Practical penetration testing and reporting are part of my learning goals.",
    goals: "After CJCA, I plan to work toward HTB CPTS.",
  },
] as const;

export const aiCopy = [
  "I use coding agents to help inspect code and draft changes. On this portfolio, an agent helped me turn the intended diagram playback into browser tests.",
  "I use the tests to check that each animation advances, loops and pauses as intended. I review reduced-motion screenshots to check the layout separately.",
];

export const siteTitle = "Tom Kapon — Cybersecurity, Software & Infrastructure";

export const siteDescription =
  "Tom Kapon’s portfolio covers C#/.NET development and IT support, Proxmox infrastructure, automated security checks and his work toward offensive security.";
