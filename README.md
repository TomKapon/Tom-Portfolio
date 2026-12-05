# Tom Kapon — Portfolio

[Visit my portfolio](https://kapon-myportfolio.com)

I'm Tom Kapon, based in Crissier, Switzerland. My background is in C#/.NET development and IT support. I run a Proxmox homelab, work on Linux and automated security checks, and am developing my offensive security skills. I'm open to cybersecurity roles and technical collaborations.

## My homelab

When DNS queries from my workstation timed out, I adjusted the firewall permissions for the test service. I then verified the expected DNS response over UDP and TCP.

The lab runs on Proxmox, with eight virtual machines and a Plex LXC container. OPNsense has interfaces on separate bridges for production, DMZ and staging. Ubuntu and RHEL guests host services including Traefik, Authentik, Grafana, Uptime Kuma and PostgreSQL, as well as environments for Linux and application testing.

The homelab section brings together the network diagrams, the roles of the machines and the choices behind the setup.

## The portfolio itself

This site is also one of my development projects. It uses Next.js and TypeScript, with a separate Express API and shared project content in a pnpm workspace.

GitHub Actions runs formatting, linting, type checks, tests and production builds. Browser tests cover navigation, keyboard interaction and responsive layouts. Security checks include static analysis, secret and dependency scanning, and a passive OWASP ZAP scan against local builds.

The pipeline case study explains those checks and how I use preview deployments to inspect changes before a release.

## What I'm studying

- **Cybersecurity analysis:** I'm studying Hack The Box Academy's Junior Cybersecurity Analyst path, covering offensive and defensive fundamentals. My certification goal is HTB CJCA.
- **Penetration testing:** Practical penetration testing and reporting are part of my learning goals. After CJCA, I plan to work toward HTB CPTS.

## Run locally

The application source is on [`development`](https://github.com/TomKapon/Tom-Portfolio/tree/development). Use the Node.js version in `.nvmrc` and the pnpm version declared in `package.json`.

```bash
git clone --branch development https://github.com/TomKapon/Tom-Portfolio.git
cd Tom-Portfolio
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

Open the site at `http://localhost:3000`. The API runs at `http://localhost:4000`.

## Documentation

- [Application architecture](https://github.com/TomKapon/Tom-Portfolio/blob/development/docs/architecture.md)
- [Testing and security checks](https://github.com/TomKapon/Tom-Portfolio/blob/development/docs/verification.md)
- [Deployment and rollback](https://github.com/TomKapon/Tom-Portfolio/blob/development/docs/deployment.md)
