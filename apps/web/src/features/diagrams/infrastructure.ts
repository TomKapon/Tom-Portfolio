import { horizontalBox as box } from "./model";
import type { Diagram, DiagramLayout, Entity } from "./model";

export const auditedOn = "3 December 2026";
export const inventory = [
  ["8", "Virtual machines"],
  ["1", "LXC container"],
  ["4", "Virtual bridges"],
  ["3", "Lab networks"],
] as const;

const infrastructure = {
  fiber: {
    label: "Internet / fiber",
    subtitle: "Physical uplink",
    kind: "internet",
    detail: "The fiber connection supplies the upstream home network.",
  },
  mikrotik: {
    label: "MikroTik router",
    subtitle: "Upstream network",
    kind: "router",
    detail: "The physical router is upstream of the virtual OPNsense firewall.",
  },
  switch: {
    label: "MikroTik switch",
    subtitle: "Physical switching",
    kind: "switch",
    detail:
      "Physical switching provides the home LAN connection to the host’s single uplink.",
  },
  wifi: {
    label: "ASUS access point",
    subtitle: "Home network",
    kind: "router",
    detail:
      "Wireless access point in the physical inventory. The audit did not establish port assignments or wireless configuration.",
  },
  laptop: {
    label: "CachyOS workstation",
    subtitle: "Administration",
    kind: "terminal",
    detail: "Administration workstation in the physical inventory.",
  },
  bridge: {
    label: "Home LAN bridge",
    subtitle: "Management · Plex · WAN",
    kind: "switch",
    detail:
      "The home bridge includes the host management plane, Plex LXC and the OPNsense WAN interface.",
  },
  management: {
    label: "Proxmox management",
    subtitle: "Host administration",
    kind: "server",
    detail: "The host’s management plane is on the home LAN bridge.",
  },
  plex: {
    label: "Plex",
    subtitle: "Linux container",
    kind: "server",
    detail: "The Plex LXC is attached to the home LAN bridge.",
  },
  wan: {
    label: "OPNsense WAN",
    subtitle: "Virtual interface",
    kind: "router",
    detail: "OPNsense attaches its WAN interface to the home LAN bridge.",
  },
  firewall: {
    label: "OPNsense",
    subtitle: "Virtual firewall",
    kind: "firewall",
    detail:
      "Routes production, DMZ and staging. Provides NAT, packet filtering, DHCP and DNS.",
  },
  production: {
    label: "Production",
    subtitle: "Linux services · identity",
    kind: "zone",
    detail:
      "Production contains deployment, development, practice, application and monitoring workloads.",
  },
  dmz: {
    label: "DMZ",
    subtitle: "Traefik reverse proxy",
    kind: "zone",
    detail:
      "The DMZ contains an Ubuntu reverse proxy with Traefik, cloudflared and Node Exporter.",
  },
  staging: {
    label: "Staging",
    subtitle: "RHEL environment",
    kind: "zone",
    detail: "A dedicated RHEL workload on its own routed virtual network.",
  },
  deployment: {
    label: "Deployment Ubuntu",
    subtitle: "Authentik · Grafana · Uptime Kuma",
    kind: "server",
    detail:
      "Runs Authentik, Grafana and Uptime Kuma with PostgreSQL in the deployment environment.",
  },
  development: {
    label: "Development Ubuntu",
    subtitle: "Development workload",
    kind: "server",
    detail: "The development VM was stopped at the audit snapshot.",
  },
  practice: {
    label: "RHEL practice",
    subtitle: "Linux administration",
    kind: "terminal",
    detail: "RHEL environment for Linux administration practice.",
  },
  monitoring: {
    label: "Monitoring Ubuntu",
    subtitle: "Docker environment",
    kind: "monitor",
    detail:
      "A monitoring VM in the inventory. Inventory records the machine, rather than demonstrating monitoring coverage.",
  },
  services: {
    label: "RHEL services",
    subtitle: "Linux services · PostgreSQL",
    kind: "database",
    detail:
      "RHEL application environment with Linux application and remote access services and PostgreSQL.",
  },
  proxy: {
    label: "Ubuntu reverse proxy",
    subtitle: "Traefik · cloudflared · Node Exporter",
    kind: "server",
    detail:
      "Traefik, cloudflared and Node Exporter were observed on this DMZ workload.",
  },
  rhel: {
    label: "RHEL staging",
    subtitle: "Separate virtual network",
    kind: "terminal",
    detail: "A dedicated RHEL system for staging changes.",
  },
  cloud: {
    label: "Route 53 / Cloudflare",
    subtitle: "DNS and publishing",
    kind: "cloud",
    detail:
      "Domain management and Cloudflare publishing were reviewed separately.",
  },
  delivery: {
    label: "GitHub / Vercel",
    subtitle: "Delivery and web hosting",
    kind: "cloud",
    detail:
      "GitHub hosts the portfolio source and Vercel hosts the website outside the homelab.",
  },
} as const satisfies Record<string, Entity>;

const {
  fiber,
  mikrotik,
  bridge,
  firewall,
  production,
  dmz,
  staging,
  cloud,
  delivery,
} = infrastructure;
export const overview: Diagram = {
  title: "Homelab logical map",
  description:
    "Fiber reaches the MikroTik home network. The Proxmox host contains the home LAN bridge and the virtual OPNsense firewall. OPNsense routes to the DMZ, production and staging. Production includes Authentik and monitoring. DNS and hosting services sit outside the virtualized environment.",
  entities: {
    fiber,
    mikrotik,
    bridge,
    firewall,
    dmz,
    production,
    staging,
    cloud,
    delivery,
  },
  edges: [
    { from: "fiber", to: "mikrotik" },
    { from: "mikrotik", to: "bridge" },
    { from: "bridge", to: "firewall" },
    { from: "firewall", to: "dmz" },
    { from: "firewall", to: "production" },
    { from: "firewall", to: "staging" },
  ],
};

export const overviewWide: DiagramLayout = {
  width: 880,
  height: 482,
  nodes: {
    fiber: box(210, 27, 208),
    mikrotik: box(469, 27, 206),
    bridge: box(326, 124, 227),
    firewall: box(326, 211, 227),
    dmz: box(43, 321, 236, 70),
    production: box(321, 321, 236, 70),
    staging: box(599, 321, 236, 70),
    cloud: box(42, 414, 364, 53),
    delivery: box(470, 414, 364, 53),
  },
  boundaries: [{ ...box(17, 105, 846, 298), label: "PROXMOX / BARE METAL" }],
  routes: [
    [
      [418, 56],
      [469, 56],
    ],
    [
      [572, 85],
      [572, 107],
      [440, 107],
      [440, 124],
    ],
    [
      [439, 182],
      [439, 211],
    ],
    [
      [439, 269],
      [439, 295],
      [161, 295],
      [161, 321],
    ],
    [
      [439, 269],
      [439, 321],
    ],
    [
      [439, 269],
      [439, 295],
      [717, 295],
      [717, 321],
    ],
  ],
};

export const overviewNarrow: DiagramLayout = {
  width: 352,
  height: 740,
  nodes: {
    fiber: box(101, 17, 230, 52),
    mikrotik: box(101, 86, 230, 52),
    bridge: box(101, 179, 230, 52),
    firewall: box(101, 250, 230, 52),
    dmz: box(101, 333, 230, 63),
    production: box(101, 415, 230, 63),
    staging: box(101, 497, 230, 63),
    cloud: box(23, 601, 307, 53),
    delivery: box(23, 668, 307, 53),
  },
  boundaries: [{ ...box(13, 151, 326, 425), label: "PROXMOX / BARE METAL" }],
  routes: [
    [
      [216, 69],
      [216, 86],
    ],
    [
      [216, 138],
      [216, 179],
    ],
    [
      [216, 231],
      [216, 250],
    ],
    [
      [101, 276],
      [70, 276],
      [70, 364],
      [101, 364],
    ],
    [
      [101, 276],
      [70, 276],
      [70, 446],
      [101, 446],
    ],
    [
      [101, 276],
      [70, 276],
      [70, 528],
      [101, 528],
    ],
  ],
};

export const detailed: Diagram = {
  title: "Verified logical topology",
  description:
    "The MikroTik router and switch connect the home network to the Proxmox host through one physical uplink. ASUS wireless and the CachyOS workstation are part of the physical inventory. The home LAN bridge carries management, Plex and OPNsense WAN. OPNsense routes production with five virtual machines, DMZ with the reverse proxy, and staging with one RHEL system. Cloud publishing and software delivery are shown separately.",
  entities: infrastructure,
  edges: [
    { from: "fiber", to: "mikrotik" },
    { from: "mikrotik", to: "switch" },
    { from: "switch", to: "bridge", label: "Single physical uplink" },
    { from: "bridge", to: "management" },
    { from: "bridge", to: "plex" },
    { from: "bridge", to: "wan" },
    { from: "wan", to: "firewall" },
    { from: "firewall", to: "dmz" },
    { from: "firewall", to: "production" },
    { from: "firewall", to: "staging" },
    { from: "dmz", to: "proxy" },
    { from: "production", to: "deployment" },
    { from: "production", to: "development" },
    { from: "production", to: "practice" },
    { from: "production", to: "monitoring" },
    { from: "production", to: "services" },
    { from: "staging", to: "rhel" },
  ],
};

const productionRows = {
  deployment: 490,
  development: 562,
  practice: 634,
  monitoring: 706,
  services: 778,
};
export const detailedLayout: DiagramLayout = {
  width: 1140,
  height: 1002,
  nodes: {
    fiber: box(24, 23, 181),
    mikrotik: box(250, 23, 188),
    switch: box(485, 23, 181),
    wifi: box(711, 23, 183),
    laptop: box(929, 23, 187),
    bridge: box(448, 140, 238),
    management: box(171, 229, 222),
    plex: box(451, 229, 222),
    wan: box(728, 229, 222),
    firewall: box(447, 322, 238),
    dmz: box(56, 413, 302),
    production: box(422, 413, 302),
    staging: box(786, 413, 302),
    proxy: box(56, 490, 302),
    rhel: box(786, 490, 302),
    ...Object.fromEntries(
      Object.entries(productionRows).map(([id, y]) => [id, box(448, y, 276)]),
    ),
    cloud: box(37, 918, 505),
    delivery: box(596, 918, 505),
  },
  boundaries: [
    {
      ...box(18, 100, 1104, 775),
      label: "PROXMOX / BARE METAL",
      subtitle: "8 VMs · 1 LXC · 4 bridges · 1 uplink",
    },
    { ...box(117, 128, 908, 174), label: "HOME LAN BRIDGE" },
    { ...box(39, 397, 336, 172), label: "", tone: "dmz" },
    { ...box(405, 397, 336, 456), label: "", tone: "production" },
    { ...box(769, 397, 336, 172), label: "", tone: "staging" },
    { ...box(18, 892, 1104, 95), label: "EXTERNAL SYSTEMS", tone: "external" },
  ],
  routes: [
    [
      [205, 52],
      [250, 52],
    ],
    [
      [438, 52],
      [485, 52],
    ],
    [
      [575, 81],
      [575, 140],
    ],
    [
      [566, 198],
      [566, 213],
      [282, 213],
      [282, 229],
    ],
    [
      [562, 198],
      [562, 229],
    ],
    [
      [563, 198],
      [563, 213],
      [839, 213],
      [839, 229],
    ],
    [
      [839, 287],
      [839, 350],
      [685, 350],
    ],
    [
      [567, 380],
      [567, 390],
      [207, 390],
      [207, 413],
    ],
    [
      [567, 380],
      [567, 390],
      [573, 390],
      [573, 413],
    ],
    [
      [567, 380],
      [567, 390],
      [937, 390],
      [937, 413],
    ],
    [
      [207, 471],
      [207, 490],
    ],
    ...Object.values(productionRows).map(
      (y) =>
        [
          [422, 442],
          [416, 442],
          [416, y + 29],
          [448, y + 29],
        ] as const,
    ),
    [
      [937, 471],
      [937, 490],
    ],
  ],
};

export const publishing: Diagram = {
  title: "Service publishing",
  description:
    "Route 53 and Cloudflare handle external DNS and publishing. The possible transit through the upstream router and the virtual firewall is shown with a dashed line because the exact path into the DMZ is unverified. The relationship between cloudflared and Cloudflare Tunnel is shown independently from direct forwarding. Traefik routes selected services and Authentik protects selected interfaces.",
  entities: {
    dns: {
      label: "AWS Route 53",
      kind: "cloud",
      subtitle: "Domain management",
      detail: "External domain management.",
    },
    cloudflare: {
      label: "Cloudflare",
      kind: "cloud",
      subtitle: "DNS · publishing",
      detail:
        "Cloudflare DNS and publishing are verified separately from the end-to-end path.",
    },
    upstream: mikrotik,
    firewall,
    tunnel: {
      label: "cloudflared",
      kind: "terminal",
      subtitle: "DMZ workload",
      detail:
        "The cloudflared component was present. The audit did not establish an end-to-end tunnel route.",
    },
    traefik: {
      label: "Traefik",
      kind: "server",
      subtitle: "DMZ reverse proxy",
      detail: "Reverse proxy for selected services.",
    },
    apps: {
      label: "Selected applications",
      kind: "server",
      subtitle: "Internal services",
      detail: "The diagram represents only selected published services.",
    },
    identity: {
      label: "Authentik",
      kind: "identity",
      subtitle: "Protected interfaces",
      detail: "Authentik controls access to selected interfaces.",
    },
  },
  edges: [
    { from: "dns", to: "cloudflare" },
    {
      from: "cloudflare",
      to: "upstream",
      relation: "conceptual",
      label: "Direct transit unverified",
    },
    { from: "upstream", to: "firewall", relation: "conceptual" },
    { from: "firewall", to: "traefik", relation: "conceptual" },
    {
      from: "cloudflare",
      to: "tunnel",
      relation: "conceptual",
      label: "Tunnel relationship unverified",
    },
    { from: "traefik", to: "apps" },
    { from: "identity", to: "apps" },
  ],
};

export const publishingLayout: DiagramLayout = {
  width: 840,
  height: 367,
  nodes: {
    dns: box(28, 32, 187),
    cloudflare: box(260, 32, 187),
    upstream: box(506, 32, 147),
    firewall: box(685, 32, 128),
    tunnel: box(260, 147, 187),
    traefik: box(625, 147, 188),
    identity: box(260, 268, 187),
    apps: box(625, 268, 188),
  },
  boundaries: [
    { ...box(237, 124, 590, 104), label: "DMZ", tone: "dmz" },
    { ...box(237, 244, 590, 104), label: "PRODUCTION", tone: "production" },
  ],
  routes: [
    [
      [215, 61],
      [260, 61],
    ],
    [
      [447, 61],
      [506, 61],
    ],
    [
      [653, 61],
      [685, 61],
    ],
    [
      [749, 90],
      [749, 147],
    ],
    [
      [353, 90],
      [353, 147],
    ],
    [
      [719, 205],
      [719, 268],
    ],
    [
      [447, 297],
      [625, 297],
    ],
  ],
};

export const observability: Diagram = {
  title: "Observability",
  description:
    "Node Exporter exposes host metrics. Previous work used Prometheus to collect them and Grafana for visualization. Grafana and Uptime Kuma were observed in production. Uptime Kuma provides availability checks; current scrape and check coverage were outside the audit findings.",
  entities: {
    workloads: {
      label: "Linux workloads",
      kind: "server",
      subtitle: "Verified reverse proxy host",
      detail: infrastructure.proxy.detail,
    },
    exporter: {
      label: "Node Exporter",
      kind: "terminal",
      subtitle: "Host metrics",
      detail: "Node Exporter was verified on the DMZ reverse proxy.",
    },
    prom: {
      label: "Prometheus",
      kind: "database",
      subtitle: "Previously used",
      detail:
        "Historical metrics collection. Current deployment and scrape configuration were not established.",
    },
    grafana: {
      label: "Grafana",
      kind: "monitor",
      subtitle: "Visualization",
      detail: "Grafana was observed in production.",
    },
    kuma: {
      label: "Uptime Kuma",
      kind: "monitor",
      subtitle: "Availability checks",
      detail:
        "Uptime Kuma was observed in production. The audit does not establish complete coverage.",
    },
  },
  edges: [
    { from: "workloads", to: "exporter" },
    { from: "exporter", to: "prom", relation: "historical" },
    { from: "prom", to: "grafana", relation: "historical" },
    {
      from: "kuma",
      to: "workloads",
      relation: "conceptual",
      label: "Representative check",
    },
  ],
};

export const observabilityLayout: DiagramLayout = {
  width: 840,
  height: 256,
  nodes: {
    workloads: box(25, 72, 185),
    exporter: box(233, 72, 163),
    prom: box(422, 72, 175),
    grafana: box(625, 72, 189),
    kuma: box(625, 171, 189),
  },
  routes: [
    [
      [210, 101],
      [233, 101],
    ],
    [
      [396, 101],
      [422, 101],
    ],
    [
      [597, 101],
      [625, 101],
    ],
    [
      [625, 200],
      [117, 200],
      [117, 130],
    ],
  ],
};
