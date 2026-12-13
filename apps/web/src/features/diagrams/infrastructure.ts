import type { Diagram, DiagramLayout } from "./model";

import { bridges, guests } from "../../content/homelab";
import { flowStep } from "./model";
import type { Entity } from "./model";
export { auditedOn, inventory } from "../../content/homelab";

function guestEntity(id: string, kind: Entity["kind"]): Entity {
  const guest = guests.find((item) => item.id === id);
  if (!guest) throw new Error(`Missing homelab guest ${id}.`);

  return {
    label: guest.name,
    kind,
    guestId: id,
    subtitle: `${guest.type} · ${guest.os}`,
    detail:
      id === "gateway"
        ? `All four interfaces belong to this VM. ${guest.os} · ${guest.zones.map((zone) => bridges[zone]).join(" · ")}`
        : `${guest.os} · ${guest.zones.map((zone) => bridges[zone]).join(" · ")}`,
  };
}

export const overview: Diagram = {
  title: "Homelab logical map",
  description:
    "The physical home network connects through one uplink to a Proxmox host. Inside it, the home LAN bridge supplies the OPNsense WAN interface. OPNsense routes production, DMZ and staging. External DNS, source and hosting services appear in a separate layer.",
  entities: {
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
      detail:
        "The physical router is upstream of the virtual OPNsense firewall.",
    },
    bridge: {
      label: "Home LAN bridge",
      subtitle: "Management · Plex · WAN",
      kind: "switch",
      detail:
        "The home bridge includes the host management plane, the Plex container and the OPNsense WAN interface.",
    },
    firewall: {
      label: "OPNsense",
      subtitle: "Virtual firewall",
      kind: "firewall",
      detail:
        "Routes production, DMZ and staging and provides NAT, filtering, DHCP and DNS.",
    },
    production: {
      label: "Production",
      subtitle: "Linux services · identity",
      kind: "zone",
      detail:
        "Five virtual machines provide deployment, development, practice, application and monitoring environments.",
    },
    dmz: {
      label: "DMZ",
      subtitle: "Reverse proxy network",
      kind: "zone",
      detail:
        "The DMZ contains an Ubuntu reverse proxy with Traefik, cloudflared and Node Exporter.",
    },
    staging: {
      label: "Staging",
      subtitle: "RHEL environment",
      kind: "zone",
      detail:
        "A dedicated RHEL workload is attached to its own routed virtual network.",
    },
    cloudflare: {
      label: "Cloudflare",
      subtitle: "DNS / publishing",
      kind: "cloud",
      detail: "Cloudflare provides DNS and publishing services.",
    },
    github: {
      label: "GitHub",
      subtitle: "Source / automation",
      kind: "commit",
      detail:
        "GitHub holds this portfolio’s source code and runs its automated checks.",
    },
    vercel: {
      label: "Vercel",
      subtitle: "Portfolio hosting",
      kind: "cloud",
      detail:
        "Vercel hosts the portfolio outside the homelab. The web application and API have separate deployment projects.",
    },
  },
  flows: [
    {
      label: "Example production outbound route",
      steps: [
        flowStep("A production guest sends traffic to its OPNsense gateway.", [
          "production",
          "firewall",
        ]),
        flowStep(
          "If the configured rules allow it, OPNsense sends it out over the home bridge.",
          ["firewall", "bridge"],
        ),
        flowStep("The home router is the upstream gateway.", [
          "bridge",
          "mikrotik",
        ]),
      ],
    },
  ],
  edges: [
    {
      from: "fiber",
      to: "mikrotik",
      label: "Home uplink",
      direction: "none",
    },
    {
      from: "mikrotik",
      to: "bridge",
      label: "One physical uplink",
      relation: "inferred",
      direction: "none",
    },
    {
      from: "bridge",
      to: "firewall",
      label: "WAN attachment",
      direction: "none",
    },
    {
      from: "firewall",
      to: "production",
      label: "Routed network",
    },
    {
      from: "firewall",
      to: "dmz",
      label: "Routed network",
    },
    {
      from: "firewall",
      to: "staging",
      label: "Routed network",
    },
    {
      from: "github",
      to: "vercel",
      label: "Source and delivery",
    },
  ],
};

export const overviewWide: DiagramLayout = {
  width: 760,
  height: 736,
  boundaries: [
    {
      x: 12,
      y: 16,
      w: 736,
      h: 132,
      label: "PHYSICAL NETWORK",
      tone: "physical",
    },
    {
      x: 12,
      y: 176,
      w: 736,
      h: 338,
      label: "PROXMOX HOST",
      tone: "host",
      subtitle: "Virtual networks and workloads",
    },
    {
      x: 12,
      y: 546,
      w: 736,
      h: 174,
      label: "EXTERNAL SERVICES",
      tone: "external",
      subtitle: "Separate from the homelab",
    },
  ],
  nodes: {
    fiber: {
      x: 85,
      y: 64,
      w: 240,
      h: 68,
    },
    mikrotik: {
      x: 435,
      y: 64,
      w: 240,
      h: 68,
    },
    bridge: {
      x: 264,
      y: 220,
      w: 232,
      h: 74,
    },
    firewall: {
      x: 264,
      y: 344,
      w: 232,
      h: 66,
    },
    production: {
      x: 26,
      y: 438,
      w: 222,
      h: 62,
    },
    dmz: {
      x: 268,
      y: 438,
      w: 222,
      h: 62,
    },
    staging: {
      x: 510,
      y: 438,
      w: 222,
      h: 62,
    },
    cloudflare: {
      x: 26,
      y: 590,
      w: 222,
      h: 94,
    },
    github: {
      x: 268,
      y: 590,
      w: 222,
      h: 94,
    },
    vercel: {
      x: 510,
      y: 590,
      w: 222,
      h: 94,
    },
  },
  routes: [
    [
      [325, 98],
      [435, 98],
    ],
    [
      [555, 132],
      [555, 160],
      [380, 160],
      [380, 220],
    ],
    [
      [380, 294],
      [380, 344],
    ],
    [
      [380, 410],
      [380, 424],
      [137, 424],
      [137, 438],
    ],
    [
      [380, 410],
      [380, 424],
      [379, 424],
      [379, 438],
    ],
    [
      [380, 410],
      [380, 424],
      [621, 424],
      [621, 438],
    ],
    [
      [490, 637],
      [510, 637],
    ],
  ],
  labels: [
    {
      edge: 0,
      x: 380,
      y: 98,
      width: 94,
    },
    {
      edge: 2,
      x: 380,
      y: 319,
      width: 142,
    },
  ],
};

export const overviewNarrow: DiagramLayout = {
  width: 352,
  height: 1104,
  boundaries: [
    {
      x: 8,
      y: 12,
      w: 336,
      h: 206,
      label: "PHYSICAL NETWORK",
      tone: "physical",
    },
    {
      x: 8,
      y: 248,
      w: 336,
      h: 522,
      label: "PROXMOX HOST",
      tone: "host",
    },
    {
      x: 8,
      y: 802,
      w: 336,
      h: 286,
      label: "EXTERNAL SERVICES",
      tone: "external",
    },
  ],
  nodes: {
    fiber: {
      x: 24,
      y: 54,
      w: 304,
      h: 60,
    },
    mikrotik: {
      x: 24,
      y: 146,
      w: 304,
      h: 60,
    },
    bridge: {
      x: 62,
      y: 292,
      w: 266,
      h: 74,
    },
    firewall: {
      x: 62,
      y: 414,
      w: 266,
      h: 70,
    },
    production: {
      x: 62,
      y: 532,
      w: 266,
      h: 62,
    },
    dmz: {
      x: 62,
      y: 614,
      w: 266,
      h: 62,
    },
    staging: {
      x: 62,
      y: 696,
      w: 266,
      h: 62,
    },
    cloudflare: {
      x: 24,
      y: 846,
      w: 304,
      h: 94,
    },
    github: {
      x: 24,
      y: 970,
      w: 144,
      h: 94,
    },
    vercel: {
      x: 184,
      y: 970,
      w: 144,
      h: 94,
    },
  },
  routes: [
    [
      [176, 114],
      [176, 146],
    ],
    [
      [176, 206],
      [176, 230],
      [195, 230],
      [195, 292],
    ],
    [
      [195, 366],
      [195, 414],
    ],
    [
      [62, 449],
      [32, 449],
      [32, 563],
      [62, 563],
    ],
    [
      [62, 449],
      [32, 449],
      [32, 645],
      [62, 645],
    ],
    [
      [62, 449],
      [32, 449],
      [32, 727],
      [62, 727],
    ],
    [
      [168, 1017],
      [184, 1017],
    ],
  ],
  labels: [
    {
      edge: 2,
      x: 195,
      y: 390,
      width: 146,
    },
  ],
};

export const detailed: Diagram = {
  title: "Proxmox topology",
  description:
    "One physical uplink reaches the home bridge. Management and Plex share that bridge with the OPNsense WAN interface. The other OPNsense interfaces connect production, DMZ and staging. The topology shows all nine guests.",
  entities: {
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
      detail:
        "The physical router is upstream of the virtual OPNsense firewall.",
    },
    switch: {
      label: "MikroTik switch",
      subtitle: "Physical switching",
      kind: "switch",
      detail: "Home switching on the LAN.",
    },
    wifi: {
      label: "ASUS access point",
      subtitle: "Wireless access",
      kind: "router",
      detail: "The access point serves the home network.",
    },
    laptop: {
      label: "Linux workstation",
      subtitle: "Administration",
      kind: "terminal",
      detail: "My administration workstation is part of the home network.",
    },
    bridge: {
      label: "Home bridge",
      subtitle: "Management · Plex · WAN",
      kind: "switch",
      detail:
        "The home bridge includes the host management plane, the Plex container and the OPNsense WAN interface.",
    },
    management: {
      label: "Proxmox management",
      subtitle: "Host administration",
      kind: "server",
      detail: "The host’s management plane is on the home LAN bridge.",
    },
    plex: guestEntity("media", "server"),
    wan: {
      label: "WAN",
      subtitle: "OPNsense VM",
      kind: "router",
      detail: "OPNsense attaches its WAN interface to the home LAN bridge.",
    },
    firewall: guestEntity("gateway", "firewall"),
    production: {
      label: "Production bridge",
      subtitle: "Internal",
      kind: "zone",
      detail:
        "Five virtual machines provide deployment, development, practice, application and monitoring environments.",
    },
    dmz: {
      label: "DMZ bridge",
      subtitle: "Reverse proxy",
      kind: "zone",
      detail:
        "The DMZ contains an Ubuntu reverse proxy with Traefik, cloudflared and Node Exporter.",
    },
    staging: {
      label: "Staging bridge",
      subtitle: "Internal",
      kind: "zone",
      detail:
        "A dedicated RHEL workload is attached to its own routed virtual network.",
    },
    deployment: guestEntity("deployment", "server"),
    development: guestEntity("development", "server"),
    practice: guestEntity("practice", "terminal"),
    monitoring: guestEntity("monitoring", "monitor"),
    services: guestEntity("applications", "database"),
    proxy: guestEntity("proxy", "server"),
    rhel: guestEntity("staging", "terminal"),
    cloudflare: {
      label: "Cloudflare",
      subtitle: "DNS / publishing",
      kind: "cloud",
      detail: "Cloudflare provides DNS and publishing services.",
    },
    github: {
      label: "GitHub",
      subtitle: "Source / automation",
      kind: "commit",
      detail:
        "GitHub holds this portfolio’s source code and runs its automated checks.",
    },
    vercel: {
      label: "Vercel",
      subtitle: "Portfolio hosting",
      kind: "cloud",
      detail:
        "Vercel hosts the portfolio outside the homelab. The web application and API have separate deployment projects.",
    },
  },
  flows: [
    {
      label: "Example production outbound route",
      steps: [
        flowStep("Deployment Server traffic enters the production bridge.", [
          "deployment",
          "production",
        ]),
        flowStep(
          "Traffic reaches the OPNsense production attachment. Rules determine whether it is forwarded.",
          ["production", "firewall"],
        ),
        flowStep(
          "For an allowed outbound request, the same VM uses its WAN interface.",
          ["firewall", "wan"],
        ),
        flowStep(
          "The WAN interface attaches to the home bridge on the home LAN.",
          ["wan", "bridge"],
        ),
      ],
    },
  ],
  edges: [
    {
      from: "fiber",
      to: "mikrotik",
      label: "Home uplink",
      direction: "none",
    },
    {
      from: "mikrotik",
      to: "switch",
      label: "Home cabling",
      kind: "physical-uplink",
      relation: "uncertain",
      direction: "none",
    },
    {
      from: "switch",
      to: "bridge",
      label: "Physical uplink",
      kind: "physical-uplink",
      relation: "uncertain",
      direction: "none",
    },
    {
      from: "bridge",
      to: "management",
      label: "Host management",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "bridge",
      to: "plex",
      label: "Container attachment",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "bridge",
      to: "wan",
      label: "WAN attachment",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "wan",
      to: "firewall",
      label: "WAN interface",
      kind: "hosting",
      direction: "none",
    },
    {
      from: "firewall",
      to: "production",
      label: "Production link",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "firewall",
      to: "dmz",
      label: "DMZ link",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "firewall",
      to: "staging",
      label: "Staging link",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "production",
      to: "deployment",
      label: "Production VM",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "production",
      to: "development",
      label: "Production VM",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "production",
      to: "practice",
      label: "Production VM",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "production",
      to: "monitoring",
      label: "Production VM",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "production",
      to: "services",
      label: "Production VM",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "dmz",
      to: "proxy",
      label: "DMZ workload",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "staging",
      to: "rhel",
      label: "Staging workload",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "cloudflare",
      to: "proxy",
      label: "Publishing path",
      relation: "uncertain",
    },
    {
      from: "github",
      to: "vercel",
      label: "Source and delivery",
    },
  ],
};

export const detailedLayout: DiagramLayout = {
  width: 1140,
  height: 1554,
  boundaries: [
    {
      x: 18,
      y: 18,
      w: 1104,
      h: 222,
      label: "PHYSICAL NETWORK",
      tone: "physical",
    },
    {
      x: 846,
      y: 48,
      w: 260,
      h: 182,
      label: "OTHER HOME DEVICES",
      tone: "physical",
    },
    {
      x: 18,
      y: 270,
      w: 1104,
      h: 1038,
      label: "PROXMOX HOST",
      tone: "host",
      subtitle: "8 virtual machines · 1 container · 4 bridges",
    },
    {
      x: 38,
      y: 315,
      w: 1064,
      h: 235,
      label: "HOME LAN",
      subtitle: "Management, media and firewall WAN",
    },
    {
      x: 38,
      y: 716,
      w: 696,
      h: 568,
      label: "PRODUCTION NETWORK",
      tone: "production",
    },
    {
      x: 756,
      y: 716,
      w: 346,
      h: 250,
      label: "DMZ NETWORK",
      tone: "dmz",
    },
    {
      x: 756,
      y: 990,
      w: 346,
      h: 294,
      label: "STAGING NETWORK",
      tone: "staging",
    },
    {
      x: 18,
      y: 1340,
      w: 1104,
      h: 196,
      label: "EXTERNAL SERVICES",
      tone: "external",
      subtitle: "DNS, publishing and delivery roles",
    },
  ],
  nodes: {
    fiber: {
      x: 36,
      y: 100,
      w: 220,
      h: 76,
    },
    mikrotik: {
      x: 316,
      y: 100,
      w: 220,
      h: 76,
    },
    switch: {
      x: 596,
      y: 100,
      w: 220,
      h: 76,
    },
    wifi: {
      x: 860,
      y: 84,
      w: 232,
      h: 64,
    },
    laptop: {
      x: 860,
      y: 160,
      w: 232,
      h: 64,
    },
    bridge: {
      x: 448,
      y: 355,
      w: 244,
      h: 76,
    },
    management: {
      x: 58,
      y: 463,
      w: 288,
      h: 70,
    },
    plex: {
      x: 426,
      y: 463,
      w: 288,
      h: 70,
    },
    wan: {
      x: 794,
      y: 463,
      w: 288,
      h: 70,
    },
    firewall: {
      x: 448,
      y: 598,
      w: 244,
      h: 76,
    },
    production: {
      x: 58,
      y: 760,
      w: 656,
      h: 76,
    },
    dmz: {
      x: 776,
      y: 760,
      w: 306,
      h: 76,
    },
    staging: {
      x: 776,
      y: 1034,
      w: 306,
      h: 76,
    },
    deployment: {
      x: 58,
      y: 886,
      w: 310,
      h: 86,
    },
    development: {
      x: 404,
      y: 886,
      w: 310,
      h: 86,
    },
    practice: {
      x: 58,
      y: 1000,
      w: 310,
      h: 86,
    },
    monitoring: {
      x: 404,
      y: 1000,
      w: 310,
      h: 86,
    },
    services: {
      x: 58,
      y: 1114,
      w: 656,
      h: 92,
    },
    proxy: {
      x: 776,
      y: 880,
      w: 306,
      h: 70,
    },
    rhel: {
      x: 776,
      y: 1152,
      w: 306,
      h: 86,
    },
    cloudflare: {
      x: 38,
      y: 1390,
      w: 316,
      h: 88,
    },
    github: {
      x: 412,
      y: 1390,
      w: 316,
      h: 88,
    },
    vercel: {
      x: 786,
      y: 1390,
      w: 316,
      h: 88,
    },
  },
  routes: [
    [
      [256, 138],
      [316, 138],
    ],
    [
      [536, 138],
      [596, 138],
    ],
    [
      [706, 176],
      [706, 252],
      [570, 252],
      [570, 355],
    ],
    [
      [570, 431],
      [570, 447],
      [202, 447],
      [202, 463],
    ],
    [
      [570, 431],
      [570, 463],
    ],
    [
      [570, 431],
      [570, 447],
      [938, 447],
      [938, 463],
    ],
    [
      [938, 533],
      [938, 636],
      [692, 636],
    ],
    [
      [570, 674],
      [570, 700],
      [386, 700],
      [386, 760],
    ],
    [
      [570, 674],
      [570, 700],
      [929, 700],
      [929, 760],
    ],
    [
      [692, 636],
      [1112, 636],
      [1112, 1072],
      [1082, 1072],
    ],
    [
      [386, 836],
      [386, 929],
      [368, 929],
    ],
    [
      [386, 836],
      [386, 929],
      [404, 929],
    ],
    [
      [386, 836],
      [386, 1043],
      [368, 1043],
    ],
    [
      [386, 836],
      [386, 1043],
      [404, 1043],
    ],
    [
      [386, 836],
      [386, 1114],
    ],
    [
      [929, 836],
      [929, 880],
    ],
    [
      [929, 1110],
      [929, 1152],
    ],
    [
      [196, 1390],
      [196, 1326],
      [744, 1326],
      [744, 915],
      [776, 915],
    ],
    [
      [570, 1478],
      [570, 1508],
      [944, 1508],
      [944, 1478],
    ],
  ],
  labels: [
    {
      edge: 2,
      x: 638,
      y: 252,
      width: 174,
    },
    {
      edge: 7,
      x: 386,
      y: 700,
      width: 134,
    },
    {
      edge: 8,
      x: 929,
      y: 700,
      width: 134,
    },
    {
      edge: 17,
      x: 470,
      y: 1326,
      width: 200,
    },
    {
      edge: 18,
      x: 757,
      y: 1508,
      width: 160,
    },
  ],
};

export const detailedNarrow: DiagramLayout = {
  width: 352,
  height: 2324,
  boundaries: [
    {
      x: 8,
      y: 12,
      w: 336,
      h: 348,
      label: "PHYSICAL NETWORK",
      tone: "physical",
    },
    {
      x: 8,
      y: 396,
      w: 336,
      h: 1596,
      label: "PROXMOX HOST",
      tone: "host",
    },
    {
      x: 20,
      y: 928,
      w: 312,
      h: 488,
      label: "PRODUCTION",
      tone: "production",
    },
    {
      x: 20,
      y: 1448,
      w: 312,
      h: 252,
      label: "DMZ",
      tone: "dmz",
    },
    {
      x: 20,
      y: 1732,
      w: 312,
      h: 240,
      label: "STAGING",
      tone: "staging",
    },
    {
      x: 8,
      y: 2024,
      w: 336,
      h: 280,
      label: "EXTERNAL SERVICES",
      tone: "external",
    },
  ],
  nodes: {
    fiber: {
      x: 24,
      y: 56,
      w: 144,
      h: 76,
    },
    mikrotik: {
      x: 184,
      y: 56,
      w: 144,
      h: 76,
    },
    switch: {
      x: 184,
      y: 168,
      w: 144,
      h: 76,
    },
    wifi: {
      x: 24,
      y: 168,
      w: 144,
      h: 76,
    },
    laptop: {
      x: 24,
      y: 276,
      w: 304,
      h: 64,
    },
    bridge: {
      x: 24,
      y: 440,
      w: 304,
      h: 76,
    },
    management: {
      x: 24,
      y: 560,
      w: 144,
      h: 84,
    },
    plex: {
      x: 184,
      y: 560,
      w: 144,
      h: 84,
    },
    wan: {
      x: 24,
      y: 688,
      w: 304,
      h: 64,
    },
    firewall: {
      x: 24,
      y: 800,
      w: 304,
      h: 76,
    },
    production: {
      x: 36,
      y: 970,
      w: 280,
      h: 64,
    },
    deployment: {
      x: 36,
      y: 1074,
      w: 132,
      h: 84,
    },
    development: {
      x: 184,
      y: 1074,
      w: 132,
      h: 84,
    },
    practice: {
      x: 36,
      y: 1190,
      w: 132,
      h: 84,
    },
    monitoring: {
      x: 184,
      y: 1190,
      w: 132,
      h: 84,
    },
    services: {
      x: 36,
      y: 1306,
      w: 280,
      h: 84,
    },
    dmz: {
      x: 36,
      y: 1492,
      w: 280,
      h: 70,
    },
    proxy: {
      x: 36,
      y: 1602,
      w: 280,
      h: 76,
    },
    staging: {
      x: 36,
      y: 1776,
      w: 280,
      h: 70,
    },
    rhel: {
      x: 36,
      y: 1886,
      w: 280,
      h: 64,
    },
    cloudflare: {
      x: 24,
      y: 2068,
      w: 304,
      h: 90,
    },
    github: {
      x: 24,
      y: 2184,
      w: 144,
      h: 90,
    },
    vercel: {
      x: 184,
      y: 2184,
      w: 144,
      h: 90,
    },
  },
  routes: [
    [
      [168, 94],
      [184, 94],
    ],
    [
      [256, 132],
      [256, 168],
    ],
    [
      [328, 206],
      [336, 206],
      [336, 378],
      [176, 378],
      [176, 440],
    ],
    [
      [176, 516],
      [176, 540],
      [96, 540],
      [96, 560],
    ],
    [
      [176, 516],
      [176, 540],
      [256, 540],
      [256, 560],
    ],
    [
      [328, 478],
      [336, 478],
      [336, 720],
      [328, 720],
    ],
    [
      [176, 752],
      [176, 800],
    ],
    [
      [176, 876],
      [176, 970],
    ],
    [
      [24, 838],
      [16, 838],
      [16, 1527],
      [36, 1527],
    ],
    [
      [24, 838],
      [16, 838],
      [16, 1811],
      [36, 1811],
    ],
    [
      [176, 1034],
      [176, 1116],
      [168, 1116],
    ],
    [
      [176, 1034],
      [176, 1116],
      [184, 1116],
    ],
    [
      [176, 1034],
      [176, 1232],
      [168, 1232],
    ],
    [
      [176, 1034],
      [176, 1232],
      [184, 1232],
    ],
    [
      [176, 1034],
      [176, 1306],
    ],
    [
      [176, 1562],
      [176, 1602],
    ],
    [
      [176, 1846],
      [176, 1886],
    ],
    [
      [328, 2113],
      [340, 2113],
      [340, 1640],
      [316, 1640],
    ],
    [
      [168, 2229],
      [184, 2229],
    ],
  ],
  labels: [
    {
      edge: 2,
      x: 176,
      y: 378,
      width: 176,
    },
    {
      edge: 7,
      x: 176,
      y: 910,
      width: 144,
    },
  ],
};

export const publishing: Diagram = {
  title: "Service publishing",
  description:
    "Two possible publishing paths use direct forwarding or a tunnel. The forwarding configuration was recorded. End-to-end reachability and identity coverage remain unverified.",
  entities: {
    cloudflare: {
      label: "Cloudflare",
      subtitle: "DNS / publishing",
      kind: "cloud",
      detail: "Cloudflare provides DNS and publishing services.",
    },
    client: {
      label: "External client",
      subtitle: "Request origin",
      kind: "internet",
      detail: "A client requesting a published service.",
    },
    upstream: {
      label: "MikroTik router",
      subtitle: "Upstream network",
      kind: "router",
      detail:
        "The physical router is upstream of the virtual OPNsense firewall.",
    },
    firewall: {
      label: "OPNsense",
      subtitle: "Virtual firewall",
      kind: "firewall",
      detail:
        "Routes production, DMZ and staging and provides NAT, filtering, DHCP and DNS.",
    },
    tunnel: {
      label: "cloudflared",
      subtitle: "DMZ component",
      kind: "terminal",
      detail: "cloudflared runs on the DMZ workload.",
    },
    traefik: {
      label: "Traefik",
      subtitle: "DMZ reverse proxy",
      kind: "server",
      detail: "Traefik can route traffic to application services.",
    },
    apps: {
      label: "Selected applications",
      subtitle: "Internal services",
      kind: "server",
      detail: "Example application destinations for the reverse proxy.",
    },
    identity: {
      label: "Authentik",
      subtitle: "Protected interfaces",
      kind: "identity",
      detail:
        "Authentik can protect selected interfaces. The exact targets remain unverified.",
    },
  },
  flows: [
    {
      label: "WAN forwarding",
      steps: [
        flowStep(
          "The recorded forwarding rule points to Traefik. This example does not establish public reachability.",
          ["firewall", "traefik"],
        ),
      ],
    },
  ],
  edges: [
    {
      from: "client",
      to: "cloudflare",
      label: "Client request",
      relation: "conceptual",
    },
    {
      from: "cloudflare",
      to: "upstream",
      label: "Direct ingress",
      relation: "uncertain",
    },
    {
      from: "upstream",
      to: "firewall",
      label: "Router transit",
      relation: "uncertain",
    },
    {
      from: "firewall",
      to: "traefik",
      label: "Configured rule",
      kind: "recorded-forwarding",
    },
    {
      from: "cloudflare",
      to: "tunnel",
      label: "Cloudflare Tunnel",
      relation: "uncertain",
    },
    {
      from: "tunnel",
      to: "traefik",
      label: "Reverse proxy handoff",
      relation: "uncertain",
    },
    {
      from: "traefik",
      to: "apps",
      label: "Service routing",
      relation: "uncertain",
    },
    {
      from: "identity",
      to: "apps",
      label: "Selected monitoring access",
      kind: "identity",
      relation: "uncertain",
      direction: "none",
    },
  ],
};

export const publishingLayout: DiagramLayout = {
  width: 900,
  height: 692,
  boundaries: [
    {
      x: 16,
      y: 18,
      w: 868,
      h: 194,
      label: "EXTERNAL ROLES",
      tone: "external",
      subtitle: "DNS and publishing outside the homelab",
    },
    {
      x: 16,
      y: 272,
      w: 868,
      h: 160,
      label: "INGRESS COMPONENTS",
      tone: "physical",
      subtitle: "Direct and tunnel routes",
    },
    {
      x: 16,
      y: 480,
      w: 288,
      h: 160,
      label: "DMZ",
      tone: "dmz",
    },
    {
      x: 310,
      y: 480,
      w: 574,
      h: 196,
      label: "PRODUCTION",
      tone: "production",
    },
  ],
  nodes: {
    client: {
      x: 38,
      y: 62,
      w: 366,
      h: 80,
    },
    cloudflare: {
      x: 502,
      y: 62,
      w: 366,
      h: 80,
    },
    upstream: {
      x: 38,
      y: 318,
      w: 246,
      h: 90,
    },
    firewall: {
      x: 330,
      y: 318,
      w: 246,
      h: 90,
    },
    tunnel: {
      x: 622,
      y: 318,
      w: 246,
      h: 90,
    },
    traefik: {
      x: 38,
      y: 526,
      w: 246,
      h: 90,
    },
    apps: {
      x: 330,
      y: 526,
      w: 246,
      h: 90,
    },
    identity: {
      x: 622,
      y: 526,
      w: 246,
      h: 90,
    },
  },
  routes: [
    [
      [404, 102],
      [502, 102],
    ],
    [
      [545, 142],
      [545, 242],
      [161, 242],
      [161, 318],
    ],
    [
      [284, 363],
      [330, 363],
    ],
    [
      [453, 408],
      [453, 456],
      [161, 456],
      [161, 526],
    ],
    [
      [745, 142],
      [745, 318],
    ],
    [
      [745, 408],
      [745, 464],
      [298, 464],
      [298, 502],
      [161, 502],
      [161, 526],
    ],
    [
      [284, 571],
      [330, 571],
    ],
    [
      [745, 616],
      [745, 652],
      [453, 652],
      [453, 616],
    ],
  ],
  labels: [
    {
      edge: 1,
      x: 343,
      y: 242,
      width: 194,
    },
    {
      edge: 4,
      x: 745,
      y: 242,
      width: 194,
    },
    {
      edge: 7,
      x: 599,
      y: 652,
      width: 140,
    },
  ],
};

export const publishingNarrow: DiagramLayout = {
  width: 352,
  height: 1256,
  boundaries: [
    {
      x: 8,
      y: 12,
      w: 336,
      h: 294,
      label: "EXTERNAL ROLES",
      tone: "external",
    },
    {
      x: 8,
      y: 374,
      w: 336,
      h: 246,
      label: "DIRECT PATH",
      tone: "physical",
    },
    {
      x: 8,
      y: 658,
      w: 336,
      h: 274,
      label: "DMZ COMPONENTS",
      tone: "dmz",
    },
    {
      x: 8,
      y: 970,
      w: 336,
      h: 270,
      label: "PRODUCTION",
      tone: "production",
    },
  ],
  nodes: {
    client: {
      x: 24,
      y: 58,
      w: 304,
      h: 70,
    },
    cloudflare: {
      x: 24,
      y: 170,
      w: 304,
      h: 90,
    },
    upstream: {
      x: 24,
      y: 410,
      w: 304,
      h: 70,
    },
    firewall: {
      x: 24,
      y: 530,
      w: 304,
      h: 70,
    },
    tunnel: {
      x: 24,
      y: 700,
      w: 304,
      h: 76,
    },
    traefik: {
      x: 24,
      y: 838,
      w: 304,
      h: 76,
    },
    apps: {
      x: 24,
      y: 1012,
      w: 304,
      h: 76,
    },
    identity: {
      x: 24,
      y: 1144,
      w: 304,
      h: 76,
    },
  },
  routes: [
    [
      [176, 128],
      [176, 170],
    ],
    [
      [176, 260],
      [176, 410],
    ],
    [
      [176, 480],
      [176, 530],
    ],
    [
      [24, 565],
      [16, 565],
      [16, 876],
      [24, 876],
    ],
    [
      [328, 215],
      [336, 215],
      [336, 738],
      [328, 738],
    ],
    [
      [176, 776],
      [176, 838],
    ],
    [
      [176, 914],
      [176, 1012],
    ],
    [
      [176, 1144],
      [176, 1088],
    ],
  ],
  labels: [
    {
      edge: 1,
      x: 176,
      y: 338,
      width: 194,
    },
    {
      edge: 2,
      x: 176,
      y: 505,
      width: 160,
    },
    {
      edge: 5,
      x: 176,
      y: 807,
      width: 174,
    },
    {
      edge: 6,
      x: 176,
      y: 949,
      width: 160,
    },
    {
      edge: 7,
      x: 176,
      y: 1116,
      width: 144,
    },
  ],
};

export const observability: Diagram = {
  title: "Observability",
  description:
    "Node Exporter exposes metrics on the reverse proxy. My earlier Prometheus setup collected metrics for Grafana. Uptime Kuma provides availability checks.",
  entities: {
    workloads: {
      label: "Linux workloads",
      subtitle: "Reverse proxy host",
      kind: "server",
      detail:
        "Traefik, cloudflared and Node Exporter run on this DMZ workload.",
    },
    exporter: {
      label: "Node Exporter",
      subtitle: "Host metrics",
      kind: "terminal",
      detail: "Node Exporter was verified on the DMZ reverse proxy.",
    },
    prom: {
      label: "Prometheus",
      subtitle: "Earlier setup",
      kind: "database",
      detail: "I used Prometheus for metrics collection in an earlier setup.",
    },
    grafana: {
      label: "Grafana",
      subtitle: "Dashboard",
      kind: "monitor",
      detail: "Grafana displays metrics.",
    },
    kuma: {
      label: "Uptime Kuma",
      subtitle: "Availability checks",
      kind: "monitor",
      detail: "Uptime Kuma provides availability checks.",
    },
  },
  flows: [
    {
      label: "Example availability check",
      steps: [
        flowStep("Uptime Kuma checks service availability.", [
          "kuma",
          "workloads",
        ]),
      ],
    },
  ],
  edges: [
    {
      from: "workloads",
      to: "exporter",
      label: "Exposes host metrics",
    },
    {
      from: "exporter",
      to: "prom",
      label: "Metrics collection",
      relation: "historical",
    },
    {
      from: "prom",
      to: "grafana",
      label: "Metrics queries",
      relation: "historical",
    },
    {
      from: "kuma",
      to: "workloads",
      label: "Availability check",
      relation: "conceptual",
    },
  ],
};

export const observabilityLayout: DiagramLayout = {
  width: 840,
  height: 346,
  nodes: {
    workloads: {
      x: 20,
      y: 54,
      w: 236,
      h: 86,
    },
    exporter: {
      x: 302,
      y: 54,
      w: 236,
      h: 86,
    },
    prom: {
      x: 584,
      y: 54,
      w: 236,
      h: 86,
    },
    grafana: {
      x: 584,
      y: 232,
      w: 236,
      h: 86,
    },
    kuma: {
      x: 20,
      y: 232,
      w: 236,
      h: 86,
    },
  },
  routes: [
    [
      [256, 97],
      [302, 97],
    ],
    [
      [538, 97],
      [584, 97],
    ],
    [
      [702, 140],
      [702, 232],
    ],
    [
      [138, 232],
      [138, 140],
    ],
  ],
  labels: [
    {
      edge: 2,
      x: 702,
      y: 186,
      width: 170,
    },
    {
      edge: 3,
      x: 138,
      y: 186,
      width: 184,
    },
  ],
};

export const observabilityNarrow: DiagramLayout = {
  width: 352,
  height: 646,
  nodes: {
    workloads: {
      x: 62,
      y: 30,
      w: 266,
      h: 86,
    },
    exporter: {
      x: 62,
      y: 150,
      w: 266,
      h: 86,
    },
    prom: {
      x: 62,
      y: 270,
      w: 266,
      h: 86,
    },
    grafana: {
      x: 62,
      y: 390,
      w: 266,
      h: 86,
    },
    kuma: {
      x: 62,
      y: 534,
      w: 266,
      h: 86,
    },
  },
  routes: [
    [
      [195, 116],
      [195, 150],
    ],
    [
      [195, 236],
      [195, 270],
    ],
    [
      [195, 356],
      [195, 390],
    ],
    [
      [62, 577],
      [24, 577],
      [24, 73],
      [62, 73],
    ],
  ],
  labels: [
    {
      edge: 3,
      x: 188,
      y: 505,
      width: 202,
    },
  ],
};
