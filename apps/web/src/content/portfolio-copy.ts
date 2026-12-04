export const dnsAccount =
  "In the lab, I traced a DNS failure to firewall filtering. After correcting the filtering, I checked resolution over both UDP and TCP.";

export const heroCopy = [
  "A DNS failure in my homelab led me to a firewall filtering problem. After correcting it, I checked that name resolution worked over both UDP and TCP.",
  "My background is in C#/.NET development, followed by IT support in Switzerland. I’m now building on that experience through my Proxmox lab and the tests and delivery checks behind this portfolio, with a junior DevSecOps role as my next step.",
];

export const labIntroduction = [
  "My lab runs on a bare-metal Proxmox host connected to the home network through one physical uplink. It contains eight virtual machines and one Plex LXC container. OPNsense runs as a VM with interfaces on the home LAN, production, DMZ and staging networks.",
  "The services are spread across specific machines: Traefik and cloudflared in the DMZ; Authentik, Grafana and Uptime Kuma on the deployment server; Guacamole on the development VM; and the Claims Records API, PostgreSQL and packet-analysis lab services on RHEL01. Plex and Proxmox management sit directly on the home LAN.",
];

export const deliveryCopy = [
  "This portfolio gives me a concrete project for working on delivery and testing. The Next.js site and Express API share a pnpm workspace. GitHub Actions checks formatting and types, runs tests and builds both applications.",
  "The repository also contains static analysis with Semgrep and CodeQL, secret and dependency checks, and a passive OWASP ZAP baseline scan against the locally started applications. Playwright checks navigation, responsive layouts and diagram controls, with separate visual and accessibility tests.",
  "I use preview deployments to inspect a change before a release. The workflow files and results are linked below so the checks can be inspected directly.",
];

export const backgroundCopy = [
  "I worked in software development from 2012 to 2022, building and maintaining C#/.NET applications with React and Angular. My work included REST APIs, SQL, Git and application testing.",
  "I then worked in IT support in Switzerland, dealing with Windows, Microsoft 365, Active Directory, VPNs and software and connectivity incidents.",
  "I’m refreshing my programming skills and applying that earlier experience to my own infrastructure and this portfolio. I’m looking for a junior DevSecOps role where I can contribute that background while developing my infrastructure-automation and security skills.",
];

export const studyCopy = [
  "I’m studying Hack The Box Academy’s Junior Cybersecurity Analyst path, with CJCA as my next certification goal. I plan to work towards CPTS after that.",
  "My longer-term interest is offensive infrastructure security. For the DevSecOps work I want to do now, that means asking what a deployment exposes, what a pipeline should catch and what monitoring should make visible.",
];

export const studyStatus = [
  ["Current study", "Hack The Box Academy · Junior Cybersecurity Analyst"],
  ["Next exam goal", "CJCA · Certified Junior Cybersecurity Associate"],
  ["Later certification", "CPTS · Certified Penetration Testing Specialist"],
] as const;

export const aiCopy = [
  "I use AI agents to help examine code and configurations, investigate failures, and prepare implementation options, tests and documentation. I check their suggestions against the repository, configuration, logs or test results before relying on them.",
  "On this portfolio, that includes work on the Next.js and Express applications and the checks around them. I want the result to be something I can explain and verify, including where the tools were wrong.",
];

export const siteDescription =
  "Tom Kapon’s development and IT-support background, Proxmox homelab, and portfolio CI/CD project with automated tests and security checks.";
