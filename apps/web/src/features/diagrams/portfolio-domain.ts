import { flowStep, horizontalBox as box } from "./model";
import type { Diagram, DiagramLayout } from "./model";

export const domainConfiguration = {
  hostname: "kapon-myportfolio.com",
  nameservers: ["coco.ns.cloudflare.com", "martin.ns.cloudflare.com"],
  address: "216.198.79.1",
  proxyStatus: "Proxied",
  ttl: "Auto",
} as const;

const { hostname, nameservers, address, proxyStatus, ttl } =
  domainConfiguration;

export const portfolioDomain: Diagram = {
  title: "Portfolio domain and hosting",
  description:
    `AWS Route 53 Domains is the registrar for ${hostname}. ` +
    `The domain registration delegates DNS to Cloudflare using ${nameservers.join(" and ")}. ` +
    `Cloudflare has an apex A record for ${hostname} pointing to ${address}, with proxy status ${proxyStatus} and TTL ${ttl}. ` +
    "The lower path illustrates web requests through Cloudflare's proxy toward the configured Vercel origin. Attaching the domain to the portfolio project is planned for launch. " +
    "Nameserver delegation is an administrative relationship; DNS lookup and web requests are separate operations.",
  entities: {
    registrar: {
      label: "Route 53 Domains",
      subtitle: "AWS registrar",
      kind: "cloud",
      detail:
        `AWS Route 53 Domains manages registration for ${hostname}. ` +
        `Its nameservers are ${nameservers.join(" and ")}.`,
    },
    dns: {
      label: "Cloudflare DNS",
      subtitle: "Authoritative DNS",
      kind: "database",
      detail:
        `Cloudflare hosts the authoritative DNS configuration. The apex A record for ${hostname} points to ${address}, ` +
        `with proxy status ${proxyStatus} and TTL ${ttl}. DNS lookups return Cloudflare proxy addresses; ${address} is the configured origin address.`,
    },
    visitor: {
      label: "Visitor",
      subtitle: "Browser",
      kind: "internet",
      detail:
        "The browser resolves the domain before making a web request. The illustrated request path uses the configured Cloudflare proxy and Vercel origin.",
    },
    proxy: {
      label: "Cloudflare proxy",
      subtitle: "Web traffic",
      kind: "cloud",
      detail:
        "The proxied DNS record places Cloudflare's web proxy in front of the configured Vercel origin. Cloudflare forwards web requests toward that origin.",
    },
    hosting: {
      label: "Vercel hosting",
      subtitle: "Attach at launch",
      kind: "server",
      detail: `Vercel hosts the portfolio on its vercel.app address. Attaching ${hostname} to the portfolio project is planned for launch.`,
    },
  },
  edges: [
    {
      from: "registrar",
      to: "dns",
      kind: "dns-control",
      label: "Nameservers",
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
      to: "proxy",
      kind: "routed",
      relation: "conceptual",
      label: "HTTPS",
    },
    {
      from: "proxy",
      to: "hosting",
      kind: "hosting",
      label: "Origin",
    },
  ],
  flows: [
    {
      label: "Registration, DNS and portfolio hosting",
      steps: [
        flowStep(
          `AWS Route 53 Domains manages registration and delegates DNS to Cloudflare using ${nameservers.join(" and ")}.`,
          ["registrar", "dns"],
        ),
        flowStep(
          `Cloudflare answers DNS lookups with its proxy addresses. The apex A record targets ${address} as the origin, with ${proxyStatus} enabled and ${ttl} TTL.`,
          ["visitor", "dns"],
        ),
        flowStep(
          `Cloudflare forwards web requests toward the configured Vercel origin. Attaching ${hostname} to the portfolio project is planned for launch.`,
          ["visitor", "proxy"],
          ["proxy", "hosting"],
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
    proxy: box(363, 204, 230, 64),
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
    proxy: box(28, 368, 296, 64),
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
