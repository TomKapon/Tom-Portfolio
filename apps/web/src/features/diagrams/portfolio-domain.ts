import { profile } from "../../content/profile";
import { flowStep, horizontalBox as box } from "./model";
import type { Diagram, DiagramLayout } from "./model";

export const domainConfiguration = {
  hostname: new URL(profile.origin).hostname,
  nameservers: ["coco.ns.cloudflare.com", "martin.ns.cloudflare.com"],
  address: "216.198.79.1",
  apex: new URL(profile.origin).hostname.replace(/^www\./, ""),
  checked: "13 December 2026",
} as const;

const { hostname, apex, nameservers, address } = domainConfiguration;
export const portfolioDomain: Diagram = {
  title: "Portfolio domain and hosting",
  description: `AWS Route 53 Domains manages registration for ${apex}. Cloudflare answers DNS queries. Both names resolve to Vercel. A visitor starting at the apex receives a 308 redirect and makes a second HTTPS request to ${hostname}. A direct www visit skips that redirect.`,
  entities: {
    registrar: {
      label: "Route 53 Domains",
      subtitle: "AWS registration",
      kind: "cloud",
      detail: `Registration for ${apex} delegates DNS to ${nameservers.join(" and ")}.`,
    },
    dns: {
      label: "Cloudflare DNS",
      subtitle: "Authoritative DNS",
      kind: "database",
      detail: `The A answers for both names match Vercel’s address ${address}. This indicates DNS-only routing. A proxied record would return Cloudflare addresses.`,
    },
    visitor: {
      label: "Visitor",
      subtitle: "Browser",
      kind: "internet",
      detail:
        "The browser resolves the requested name and connects to Vercel over HTTPS.",
    },
    apex: {
      label: "Vercel · apex",
      subtitle: "Redirect",
      kind: "cloud",
      detail: `Vercel redirects ${apex} to ${hostname} with HTTP 308. The browser follows the redirect.`,
    },
    hosting: {
      label: "Vercel · www",
      subtitle: "Canonical site",
      kind: "server",
      detail: `Vercel hosts the portfolio at ${profile.origin}.`,
    },
  },
  edges: [
    {
      from: "registrar",
      to: "dns",
      kind: "dns-control",
      relation: "verified",
      label: "Delegation",
    },
    {
      from: "visitor",
      to: "dns",
      kind: "dns-control",
      relation: "conceptual",
      label: "DNS lookup",
    },
    {
      from: "visitor",
      to: "apex",
      kind: "routed",
      relation: "inferred",
      label: "HTTPS",
    },
    {
      from: "apex",
      to: "hosting",
      kind: "hosting",
      relation: "verified",
      label: "HTTP 308",
    },
  ],
  flows: [
    {
      label: "Registration, DNS and portfolio hosting",
      steps: [
        flowStep(
          "Route 53 Domains delegates DNS to Cloudflare. Registration is separate from web traffic.",
          ["registrar", "dns"],
        ),
        flowStep(
          "The browser looks up the apex. Both the apex and www resolve to Vercel, consistent with DNS-only records.",
          ["visitor", "dns"],
        ),
        flowStep(
          "Vercel returns a 308 redirect at the apex. The browser requests the canonical www site over HTTPS.",
          ["visitor", "apex"],
          ["apex", "hosting"],
        ),
      ],
    },
  ],
};

export const portfolioDomainWide: DiagramLayout = {
  width: 960,
  height: 290,
  boundaries: [
    {
      ...box(10, 8, 600, 116),
      label: "REGISTRATION & DNS",
      tone: "external",
    },
    {
      ...box(10, 164, 940, 116),
      label: "WEB REQUEST",
      tone: "production",
    },
  ],
  nodes: {
    registrar: box(22, 48, 230, 64),
    dns: box(363, 48, 230, 64),
    visitor: box(22, 204, 230, 64),
    apex: box(363, 204, 230, 64),
    hosting: box(704, 204, 234, 64),
  },
  routes: [
    [
      [252, 80],
      [363, 80],
    ],
    [
      [252, 224],
      [307, 224],
      [307, 144],
      [478, 144],
      [478, 112],
    ],
    [
      [252, 248],
      [363, 248],
    ],
    [
      [593, 248],
      [704, 248],
    ],
  ],
  labels: [
    { edge: 0, x: 307, y: 80, width: 96 },
    { edge: 1, x: 390, y: 144, width: 112 },
    { edge: 2, x: 307, y: 248, width: 72 },
    { edge: 3, x: 649, y: 248, width: 96 },
  ],
};

export const portfolioDomainNarrow: DiagramLayout = {
  width: 352,
  height: 600,
  boundaries: [
    {
      ...box(8, 12, 336, 146),
      label: "REGISTRATION & DNS",
      tone: "external",
    },
    {
      ...box(8, 192, 336, 398),
      label: "WEB REQUEST",
      tone: "production",
    },
  ],
  nodes: {
    registrar: box(18, 56, 150, 82),
    dns: box(184, 56, 150, 82),
    visitor: box(28, 234, 296, 64),
    apex: box(28, 368, 296, 64),
    hosting: box(28, 502, 296, 72),
  },
  routes: [
    [
      [168, 97],
      [184, 97],
    ],
    [
      [259, 234],
      [259, 138],
    ],
    [
      [176, 298],
      [176, 368],
    ],
    [
      [176, 432],
      [176, 502],
    ],
  ],
  labels: [
    { edge: 1, x: 259, y: 170, width: 136 },
    { edge: 2, x: 176, y: 333, width: 108 },
    { edge: 3, x: 176, y: 467, width: 160 },
  ],
};
