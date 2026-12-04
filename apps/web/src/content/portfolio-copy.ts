export const dnsTeaser =
  "A name-resolution timeout led me to firewall filtering. I corrected it and checked DNS over UDP and TCP.";

export const dnsAccount = [
  "Name resolution was timing out in my lab. I traced the failure to firewall filtering and corrected the filtering that was preventing resolution.",
  "After the correction, I checked that DNS resolution worked over UDP and over TCP. Those checks confirmed recovery for both transports in the setup I tested. The scope was DNS resolution for this incident.",
];

export const heroCopy =
  "My background is in C#/.NET development and IT support. I run a Proxmox homelab and document the infrastructure, troubleshooting and software behind my projects. I’m looking for opportunities in cybersecurity.";

export const labIntroduction = [
  "I run this lab to give myself a place to administer Linux, deploy services, and work through network and application problems. The bare-metal Proxmox host has one physical connection to the home network. OPNsense handles routing and filtering between its home LAN, production, DMZ, and staging interfaces.",
  "The bridge layout gives the reverse proxy a DMZ attachment and the RHEL staging VM its own attachment. The deployment and monitoring guests sit on the production bridge. Plex and Proxmox management share the home LAN bridge with the OPNsense WAN interface. The diagrams show these configured placements and label the paths that still need verification.",
];

export const deliveryCopy = [
  "Next.js serves this portfolio and its diagrams. A separate Express API exposes the same project catalogue. Both applications share a pnpm workspace, so their content stays consistent while they build and deploy independently.",
  "GitHub Actions checks the code, tests browser behaviour, scans dependencies and secrets, and builds both applications. Previews let me inspect a change before release. The production workflow repeats the required checks before deploying; the source and a completed release are linked below.",
];

export const backgroundCopy = [
  "I worked in software development from 2012 to 2022, building and maintaining C#/.NET applications with React and Angular. My work included REST APIs, SQL, Git and application testing.",
  "I then worked in IT support in Switzerland, dealing with Windows, Microsoft 365, Active Directory, VPNs and software and connectivity incidents.",
  "I’m now developing my cybersecurity skills alongside my homelab and software projects. I’m looking for opportunities where I can build on my development and support experience.",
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
    goals: "Certification goals: HTB CPTS · OffSec OSCP.",
  },
] as const;

export const aiCopy = [
  "I use coding agents to help inspect code and prepare changes. On this portfolio, that includes the diagram checks linked below.",
  "The browser tests check animation progress, automatic looping, numbered captions and pause/resume. Reduced-motion screenshots check the layout separately.",
];

export const siteDescription =
  "Tom Kapon’s development and IT support background, Proxmox homelab, software projects and cybersecurity learning.";
