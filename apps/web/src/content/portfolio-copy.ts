export const dnsTeaser =
  "A name-resolution timeout led me to firewall filtering. I corrected it and checked DNS over UDP and TCP.";

export const dnsAccount = [
  "Name resolution was timing out in my lab. I traced the failure to firewall filtering and corrected the filtering that was preventing resolution.",
  "After the correction, I checked that DNS resolution worked over UDP and over TCP. Those checks confirmed recovery for both transports in the setup I tested. The scope was DNS resolution for this incident.",
];

export const heroCopy =
  "My background is in C#/.NET development and IT support. I’m building on that experience through my homelab and the software, tests, and delivery checks behind this portfolio. My next step is a junior DevSecOps role.";

export const labIntroduction = [
  "I run this lab to give myself a place to administer Linux, deploy services, and work through network and application problems. The bare-metal Proxmox host has one physical connection to the home network. OPNsense handles routing and filtering between its home LAN, production, DMZ, and staging interfaces.",
  "The bridge layout gives the reverse proxy a DMZ attachment and the RHEL staging VM its own attachment. The deployment and monitoring guests sit on the production bridge. Plex and Proxmox management share the home LAN bridge with the OPNsense WAN interface. The diagrams show these configured placements and label the paths that still need verification.",
];

export const deliveryCopy = [
  "I use this portfolio to practise delivering changes to a real project. Next.js serves the pages and diagrams. Express exposes a read-only catalogue from the same pnpm workspace. Sharing project content keeps the two applications consistent while each can build and deploy separately.",
  "GitHub Actions checks formatting and types, runs unit, component, API and browser tests, and builds both applications. The security jobs cover static analysis, secrets and dependencies. OWASP ZAP runs a passive baseline against the applications started on loopback.",
  "I use a preview to check that a specific revision builds and responds in the hosting environment. The evidence below shows which revision was checked and what the jobs cover.",
];

export const backgroundCopy = [
  "I worked in software development from 2012 to 2022, building and maintaining C#/.NET applications with React and Angular. My work included REST APIs, SQL, Git and application testing.",
  "I then worked in IT support in Switzerland, dealing with Windows, Microsoft 365, Active Directory, VPNs and software and connectivity incidents.",
  "I’m refreshing my programming skills and applying that earlier experience to my own infrastructure and this portfolio. I’m looking for a junior DevSecOps role where I can contribute that background while developing my infrastructure-automation and security skills.",
];

export const studyStatus = [
  ["Current study", "Hack The Box Academy · Junior Cybersecurity Analyst"],
  ["Next exam goal", "CJCA · Certified Junior Cybersecurity Associate"],
  ["Later certification", "CPTS · Certified Penetration Testing Specialist"],
] as const;

export const aiCopy = [
  "The diagram screenshots disable animation, so I asked a coding agent to check motion in a live browser as well. It traced the playback controls and helped add a check that measures the moving marker while the page stays still.",
  "I asked to keep motion and layout verification separate. The browser suite exercises playback and pause, and the reduced-motion snapshots check the layout independently.",
];

export const siteDescription =
  "Tom Kapon’s development and IT-support background, Proxmox homelab, and portfolio CI/CD project with automated tests and security checks.";
