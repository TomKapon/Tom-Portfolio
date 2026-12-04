import type { Diagram, DiagramLayout } from "./model";

import { bridges, guests } from "../../content/homelab";
import { flowStep } from "./model";
import type { Entity } from "./model";
export { auditedOn, inventory } from "../../content/homelab";

function guestEntity(id: string, kind: Entity["kind"]): Entity {
  const guest = guests.find((item) => item.id === id);
  if (!guest) throw new Error(`Missing homelab guest ${id}.`);
  const number = id.slice(3);
  return {
    label: guest.name,
    kind,
    guestId: id,
    subtitle: `${guest.type === "LXC" ? "CT" : guest.type} ${number} · ${guest.os}`,
    detail: `${guest.runtime}. ${guest.note}`,
  };
}

export const overview: Diagram = {
  title: "Homelab logical map",
  description:
    "The physical home network connects through one uplink to a Proxmox host. Inside it, the home LAN bridge supplies the OPNsense WAN interface. OPNsense routes production, DMZ and staging. External domain, DNS, source and hosting services are shown in their own layer; they are not additional network hops through the lab.",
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
        "Routes production, DMZ and staging. Provides NAT, packet filtering, DHCP and DNS. The inventory records these connections; it does not establish the effectiveness of every firewall rule.",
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
    dns: {
      label: "AWS Route 53",
      subtitle: "Hosted zone recorded",
      kind: "cloud",
      detail:
        "A hosted zone existed in Route 53. The reviewed domain delegated to Cloudflare at the time of the audit.",
    },
    cloudflare: {
      label: "Cloudflare",
      subtitle: "DNS / publishing",
      kind: "cloud",
      detail:
        "Cloudflare DNS and publishing were reviewed separately. The exact route from the internet to the lab was not established.",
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
          "If the configured rules allow it, OPNsense sends it out over vmbr0.",
          ["firewall", "bridge"],
        ),
        flowStep(
          "The home router is the upstream gateway. This is an illustrative route.",
          ["bridge", "mikrotik"],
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
      to: "bridge",
      label: "One physical uplink",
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
      from: "dns",
      to: "cloudflare",
      label: "Domain and DNS roles",
      relation: "conceptual",
      direction: "none",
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
    dns: {
      x: 26,
      y: 590,
      w: 164,
      h: 94,
    },
    cloudflare: {
      x: 208,
      y: 590,
      w: 164,
      h: 94,
    },
    github: {
      x: 390,
      y: 590,
      w: 164,
      h: 94,
    },
    vercel: {
      x: 572,
      y: 590,
      w: 164,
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
      [190, 637],
      [208, 637],
    ],
    [
      [554, 637],
      [572, 637],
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
    dns: {
      x: 24,
      y: 846,
      w: 144,
      h: 94,
    },
    cloudflare: {
      x: 184,
      y: 846,
      w: 144,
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
      [168, 893],
      [184, 893],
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
    "One physical uplink reaches vmbr0. Management and Plex share that bridge with the WAN interface of OPNsense VM 104. Its remaining interfaces attach to production, DMZ and staging. The Proxmox grouping shows all nine guests. Exact physical cabling and the complete internet ingress path were not established.",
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
      detail: "Home switching. Exact switch ports and cables are unverified.",
    },
    wifi: {
      label: "ASUS access point",
      subtitle: "Inventory only",
      kind: "router",
      detail:
        "The access point is part of the physical inventory. Its attachment and wireless configuration were not established, so no cable or network path is inferred here.",
    },
    laptop: {
      label: "CachyOS workstation",
      subtitle: "Administration",
      kind: "terminal",
      detail:
        "My administration workstation is part of the physical inventory. Its connection to a particular switch port or wireless network is not mapped here.",
    },
    bridge: {
      label: "vmbr0",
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
    plex: guestEntity("ct-115", "server"),
    wan: {
      label: bridges.vmbr0.nic,
      subtitle: "OPNsense VM 104",
      kind: "router",
      detail: "OPNsense attaches its WAN interface to the home LAN bridge.",
    },
    firewall: guestEntity("vm-104", "firewall"),
    production: {
      label: "vmbr1",
      subtitle: bridges.vmbr1.label,
      kind: "zone",
      detail:
        "Five virtual machines provide deployment, development, practice, application and monitoring environments.",
    },
    dmz: {
      label: "vmbr2DMZ",
      subtitle: bridges.vmbr2DMZ.label,
      kind: "zone",
      detail:
        "The DMZ contains an Ubuntu reverse proxy with Traefik, cloudflared and Node Exporter.",
    },
    staging: {
      label: "vmbr3",
      subtitle: bridges.vmbr3.label,
      kind: "zone",
      detail:
        "A dedicated RHEL workload is attached to its own routed virtual network.",
    },
    deployment: guestEntity("vm-102", "server"),
    development: guestEntity("vm-101", "server"),
    practice: guestEntity("vm-105", "terminal"),
    monitoring: guestEntity("vm-108", "monitor"),
    services: guestEntity("vm-109", "database"),
    proxy: guestEntity("vm-100", "server"),
    rhel: guestEntity("vm-103", "terminal"),
    dns: {
      label: "AWS Route 53",
      subtitle: "Hosted zone recorded",
      kind: "cloud",
      detail:
        "A hosted zone existed in Route 53. The reviewed domain delegated to Cloudflare at the time of the audit.",
    },
    cloudflare: {
      label: "Cloudflare",
      subtitle: "DNS / publishing",
      kind: "cloud",
      detail:
        "Cloudflare DNS and publishing were reviewed separately. The exact route from the internet to the lab was not established.",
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
        flowStep(
          "As an example, the Deployment Server sends traffic on vmbr1.",
          ["deployment", "production"],
        ),
        flowStep(
          "The example reaches the OPNsense production attachment through vtnet1. Rules determine whether it is forwarded.",
          ["production", "firewall"],
        ),
        flowStep(
          "For an allowed outbound request, the same VM uses its WAN interface.",
          ["firewall", "wan"],
        ),
        flowStep("vtnet0 is attached to vmbr0, on the home LAN.", [
          "wan",
          "bridge",
        ]),
        flowStep(
          "Traffic can continue towards the home gateway. The logical route does not identify specific switch ports.",
          ["bridge", "switch"],
          ["switch", "mikrotik"],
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
      label: "Home LAN grouping",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "switch",
      to: "bridge",
      label: "One uplink to Home LAN",
      kind: "physical-uplink",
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
      label: bridges.vmbr0.nic + " · attachment",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "wan",
      to: "firewall",
      label: "Interface on VM 104",
      kind: "hosting",
      direction: "none",
    },
    {
      from: "firewall",
      to: "production",
      label: bridges.vmbr1.nic + " · attachment",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "firewall",
      to: "dmz",
      label: bridges.vmbr2DMZ.nic + " · attachment",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "firewall",
      to: "staging",
      label: bridges.vmbr3.nic + " · attachment",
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
      from: "dns",
      to: "cloudflare",
      label: "Domain / DNS roles",
      relation: "conceptual",
      direction: "none",
    },
    {
      from: "cloudflare",
      to: "proxy",
      label: "Publishing path unverified",
      relation: "conceptual",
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
      subtitle: "Domain, publishing and delivery roles",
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
    dns: {
      x: 38,
      y: 1390,
      w: 244,
      h: 88,
    },
    cloudflare: {
      x: 322,
      y: 1390,
      w: 244,
      h: 88,
    },
    github: {
      x: 606,
      y: 1390,
      w: 244,
      h: 88,
    },
    vercel: {
      x: 890,
      y: 1390,
      w: 212,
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
      [160, 1478],
      [160, 1508],
      [444, 1508],
      [444, 1478],
    ],
    [
      [444, 1390],
      [444, 1326],
      [744, 1326],
      [744, 915],
      [776, 915],
    ],
    [
      [728, 1478],
      [728, 1508],
      [996, 1508],
      [996, 1478],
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
      x: 302,
      y: 1508,
      width: 158,
    },
    {
      edge: 18,
      x: 594,
      y: 1326,
      width: 200,
    },
    {
      edge: 19,
      x: 862,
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
    dns: {
      x: 24,
      y: 2068,
      w: 144,
      h: 90,
    },
    cloudflare: {
      x: 184,
      y: 2068,
      w: 144,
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
      [168, 2113],
      [184, 2113],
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
    "These are the publishing components and an illustrative request path, not a verified end-to-end route. Route 53 has a domain-management role; it is not a traffic hop. Cloudflare handles DNS and publishing. The outer ingress and tunnel handoff remain dashed and unverified. The audit recorded OPNsense forwarding to Traefik. Tom reports Authentik protection for selected monitoring interfaces.",
  entities: {
    dns: {
      label: "AWS Route 53",
      subtitle: "Hosted zone recorded",
      kind: "cloud",
      detail:
        "A hosted zone existed in Route 53. The reviewed domain delegated to Cloudflare at the time of the audit.",
    },
    cloudflare: {
      label: "Cloudflare",
      subtitle: "DNS / publishing",
      kind: "cloud",
      detail:
        "Cloudflare DNS and publishing were reviewed separately. The exact route from the internet to the lab was not established.",
    },
    client: {
      label: "External client",
      subtitle: "Request origin",
      kind: "internet",
      detail:
        "A representative browser or client requesting a published service. This is an illustrative origin, not a logged request.",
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
        "Routes production, DMZ and staging. Provides NAT, packet filtering, DHCP and DNS. The inventory records these connections; it does not establish the effectiveness of every firewall rule.",
    },
    tunnel: {
      label: "cloudflared",
      subtitle: "DMZ component",
      kind: "terminal",
      detail:
        "cloudflared was present on the DMZ workload. The complete tunnel route and handoff were not established.",
    },
    traefik: {
      label: "Traefik",
      subtitle: "DMZ reverse proxy",
      kind: "server",
      detail:
        "The reverse proxy routes selected services. Dashed incoming paths show what still needs end-to-end verification.",
    },
    apps: {
      label: "Selected applications",
      subtitle: "Internal services",
      kind: "server",
      detail:
        "Only selected services are published; this does not imply public access to the whole lab.",
    },
    identity: {
      label: "Authentik",
      subtitle: "Protected interfaces",
      kind: "identity",
      detail:
        "Authentik controls access to selected interfaces. The relationship represents access control, not a universal inline traffic hop.",
    },
  },
  flows: [
    {
      label: "Recorded forwarding segment",
      steps: [
        flowStep(
          "The 3 December audit recorded OPNsense forwarding to Traefik on VM 100. The outer internet ingress and service destinations were unverified.",
          ["firewall", "traefik"],
        ),
      ],
    },
  ],
  edges: [
    {
      from: "dns",
      to: "cloudflare",
      label: "Domain / DNS roles",
      relation: "conceptual",
      direction: "none",
    },
    {
      from: "client",
      to: "cloudflare",
      label: "Illustrative request",
      relation: "conceptual",
    },
    {
      from: "cloudflare",
      to: "upstream",
      label: "Direct ingress unverified",
      relation: "conceptual",
    },
    {
      from: "upstream",
      to: "firewall",
      label: "Transit unverified",
      relation: "conceptual",
    },
    {
      from: "firewall",
      to: "traefik",
      label: "WAN forwarding recorded",
      kind: "recorded-forwarding",
    },
    {
      from: "cloudflare",
      to: "tunnel",
      label: "Tunnel route unverified",
      relation: "conceptual",
    },
    {
      from: "tunnel",
      to: "traefik",
      label: "Handoff unverified",
      relation: "conceptual",
    },
    {
      from: "traefik",
      to: "apps",
      label: "Destinations unverified",
      relation: "conceptual",
    },
    {
      from: "identity",
      to: "apps",
      label: "Selected monitoring access · reported",
      kind: "identity",
      relation: "conceptual",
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
      subtitle: "Domain management is separate from traffic",
    },
    {
      x: 16,
      y: 272,
      w: 868,
      h: 160,
      label: "INGRESS COMPONENTS",
      tone: "physical",
      subtitle: "Dashed routes are unverified",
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
    dns: {
      x: 38,
      y: 62,
      w: 246,
      h: 80,
    },
    cloudflare: {
      x: 330,
      y: 62,
      w: 246,
      h: 80,
    },
    client: {
      x: 622,
      y: 62,
      w: 246,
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
      [161, 142],
      [161, 182],
      [453, 182],
      [453, 142],
    ],
    [
      [622, 102],
      [576, 102],
    ],
    [
      [453, 142],
      [453, 242],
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
      [453, 142],
      [453, 242],
      [745, 242],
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
      edge: 0,
      x: 307,
      y: 182,
      width: 158,
    },
    {
      edge: 2,
      x: 270,
      y: 242,
      width: 194,
    },
    {
      edge: 5,
      x: 650,
      y: 242,
      width: 194,
    },
    {
      edge: 8,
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
      label: "DIRECT PATH · UNVERIFIED",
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
    dns: {
      x: 24,
      y: 170,
      w: 144,
      h: 90,
    },
    cloudflare: {
      x: 184,
      y: 170,
      w: 144,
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
      [168, 215],
      [184, 215],
    ],
    [
      [176, 128],
      [176, 146],
      [256, 146],
      [256, 170],
    ],
    [
      [256, 260],
      [256, 338],
      [176, 338],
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
      edge: 2,
      x: 176,
      y: 338,
      width: 194,
    },
    {
      edge: 3,
      x: 176,
      y: 505,
      width: 160,
    },
    {
      edge: 6,
      x: 176,
      y: 807,
      width: 174,
    },
    {
      edge: 7,
      x: 176,
      y: 949,
      width: 160,
    },
    {
      edge: 8,
      x: 176,
      y: 1116,
      width: 144,
    },
  ],
};

export const observability: Diagram = {
  title: "Observability",
  description:
    "Node Exporter was recorded on the reverse proxy host. My previous metrics setup used Prometheus and Grafana, shown as historical connections. Grafana and Uptime Kuma were observed in production, but current scrape and availability-check coverage were not established. The return path from Uptime Kuma is a representative check rather than proof of complete coverage.",
  entities: {
    workloads: {
      label: "Linux workloads",
      subtitle: "Reverse proxy host",
      kind: "server",
      detail:
        "Traefik, cloudflared and Node Exporter were observed on this DMZ workload. The complete external ingress path was not verified.",
    },
    exporter: {
      label: "Node Exporter",
      subtitle: "Recorded on the host",
      kind: "terminal",
      detail: "Node Exporter was verified on the DMZ reverse proxy.",
    },
    prom: {
      label: "Prometheus",
      subtitle: "Previously used",
      kind: "database",
      detail:
        "I previously used Prometheus for metrics collection. Its current deployment and scrape configuration were not established.",
    },
    grafana: {
      label: "Grafana",
      subtitle: "Recorded in production",
      kind: "monitor",
      detail:
        "Grafana was observed in production; the historical query path is shown separately from present configuration.",
    },
    kuma: {
      label: "Uptime Kuma",
      subtitle: "Availability checks",
      kind: "monitor",
      detail:
        "Uptime Kuma was observed in production. Current check coverage was not established.",
    },
  },
  flows: [
    {
      label: "Example availability check",
      steps: [
        flowStep(
          "Uptime Kuma can check a selected workload. This is an example; the audit did not establish its exact targets.",
          ["kuma", "workloads"],
        ),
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
      label: "Historical collection",
      relation: "historical",
    },
    {
      from: "prom",
      to: "grafana",
      label: "Historical queries",
      relation: "historical",
    },
    {
      from: "kuma",
      to: "workloads",
      label: "Representative check",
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
