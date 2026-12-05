import {
  guests,
  physicalInventory,
  serviceDependencies,
} from "../../content/homelab";
import { flowStep, horizontalBox } from "./model";
import type { Diagram, DiagramLayout, Entity } from "./model";

const [, router, , , host] = physicalInventory;

export const homeNetwork: Diagram = {
  title: "Home network",
  description:
    "The Home LAN groups the switch, access point, workstation and clients without assuming exact cabling. The Proxmox uplink reaches vmbr0, which carries management, Plex and the OPNsense WAN attachment.",
  entities: {
    gateway: {
      label: router[0],
      kind: "router",
      detail: router[1],
      subtitle: "Reported gateway",
    },
    lan: {
      label: "Home LAN",
      kind: "zone",
      detail:
        "MikroTik switching, ASUS ROG access point and CachyOS workstation are recorded. Exact attachments are unverified.",
    },
    bridge: {
      label: "vmbr0",
      kind: "switch",
      subtitle: host[0],
      detail: host[1],
    },
    client: {
      label: "Home LAN client",
      kind: "terminal",
      detail:
        "An example client. The household inventory does not establish the attachment or online state of individual devices.",
    },
    plex: {
      label: "Plex · CT 115",
      kind: "server",
      guestId: "ct-115",
      detail:
        "Plex Media Server was active and enabled. Storage was unverified.",
    },
    management: {
      label: "Proxmox management",
      kind: "server",
      detail: "The host management plane attaches directly to vmbr0.",
    },
    wan: {
      label: "OPNsense WAN",
      kind: "firewall",
      detail: "vtnet0 on VM 104 shares vmbr0 with Plex and management.",
    },
  },
  edges: [
    {
      from: "gateway",
      to: "lan",
      label: "Home internet edge",
      kind: "routed",
      direction: "none",
    },
    {
      from: "lan",
      to: "bridge",
      label: "One physical uplink",
      kind: "physical-uplink",
      direction: "none",
    },
    {
      from: "client",
      to: "lan",
      label: "Example client on Home LAN",
      relation: "conceptual",
      direction: "none",
    },
    {
      from: "bridge",
      to: "plex",
      label: "Plex attachment",
      kind: "virtual-attachment",
      direction: "none",
    },
    {
      from: "bridge",
      to: "management",
      label: "Host management",
      kind: "hosting",
      direction: "none",
    },
    {
      from: "bridge",
      to: "wan",
      label: "vtnet0 / WAN",
      kind: "virtual-attachment",
      direction: "none",
    },
  ],
  flows: [
    {
      label: "Home LAN to Plex",
      steps: [
        flowStep("A representative client is on the same home LAN as Plex.", [
          "client",
          "lan",
        ]),
        flowStep("The request reaches vmbr0 over the Proxmox uplink.", [
          "lan",
          "bridge",
        ]),
        flowStep(
          "Plex is attached directly to vmbr0. The local request does not go through OPNsense.",
          ["bridge", "plex"],
        ),
      ],
    },
  ],
};

export const homeWide: DiagramLayout = {
  width: 730,
  height: 335,
  boundaries: [
    { x: 14, y: 14, w: 702, h: 123, label: "HOME LAN", tone: "physical" },
    { x: 14, y: 148, w: 702, h: 172, label: "PROXMOX HOST", tone: "host" },
  ],
  nodes: {
    gateway: horizontalBox(33, 54, 190),
    lan: horizontalBox(268, 54, 194),
    client: horizontalBox(505, 54, 190),
    bridge: horizontalBox(268, 184, 194),
    management: horizontalBox(33, 254, 190),
    plex: horizontalBox(268, 254, 194),
    wan: horizontalBox(505, 254, 190),
  },
  routes: [
    [
      [223, 83],
      [268, 83],
    ],
    [
      [365, 112],
      [365, 184],
    ],
    [
      [505, 83],
      [462, 83],
    ],
    [
      [365, 242],
      [365, 254],
    ],
    [
      [268, 214],
      [128, 214],
      [128, 254],
    ],
    [
      [462, 214],
      [600, 214],
      [600, 254],
    ],
  ],
};

export const homeNarrow: DiagramLayout = {
  width: 352,
  height: 471,
  boundaries: [
    { x: 8, y: 8, w: 336, h: 172, label: "HOME LAN", tone: "physical" },
    { x: 8, y: 199, w: 336, h: 264, label: "PROXMOX HOST", tone: "host" },
  ],
  nodes: {
    gateway: horizontalBox(18, 44, 143),
    client: horizontalBox(191, 44, 143),
    lan: horizontalBox(104, 120, 144, 52),
    bridge: horizontalBox(98, 235, 156),
    plex: horizontalBox(191, 316, 143),
    management: horizontalBox(18, 316, 145),
    wan: horizontalBox(98, 396, 156),
  },
  routes: [
    [
      [89, 102],
      [89, 112],
      [139, 112],
      [139, 120],
    ],
    [
      [176, 172],
      [176, 235],
    ],
    [
      [263, 102],
      [263, 112],
      [213, 112],
      [213, 120],
    ],
    [
      [223, 293],
      [223, 305],
      [263, 305],
      [263, 316],
    ],
    [
      [129, 293],
      [129, 305],
      [90, 305],
      [90, 316],
    ],
    [
      [176, 293],
      [176, 396],
    ],
  ],
};

const serviceEntities = Object.fromEntries(
  ["vm-101", "vm-102"].flatMap((id) =>
    guests
      .filter((guest) => guest.id === id)
      .flatMap((guest) =>
        guest.services
          .filter(({ id }) =>
            serviceDependencies.some(
              ({ from, to }) => from === id || to === id,
            ),
          )
          .map((service) => [
            service.id,
            {
              label: service.label,
              subtitle: `${guest.type} ${guest.id.slice(3)}`,
              kind: service.id.endsWith("-db") ? "database" : "server",
              guestId: guest.id,
              detail: `${service.state}. ${guest.note}`,
            } satisfies Entity,
          ]),
      ),
  ),
);

export const serviceView: Diagram = {
  title: "Services by machine",
  description:
    "The diagram shows the inspected dependencies on the Dev Server and Deployment Server. The expandable inventory covers every machine and recorded service.",
  entities: serviceEntities,
  edges: serviceDependencies.map(({ from, to, kind }) => ({
    from,
    to,
    kind,
    label: "Inspected dependency",
  })),
  flows: [
    {
      label: "Authentik dependencies",
      steps: [
        flowStep(
          "The Authentik server uses its PostgreSQL database on VM 102.",
          ["auth-server", "auth-db"],
        ),
        flowStep("The Authentik worker uses the same database on this VM.", [
          "auth-worker",
          "auth-db",
        ]),
      ],
    },
    {
      label: "Guacamole dependencies",
      steps: [
        flowStep(
          "Guacamole uses guacd. This dependency was inspected before VM 101 was stopped at the final check.",
          ["guacamole", "guacd"],
        ),
        flowStep("Guacamole also uses its own PostgreSQL database on VM 101.", [
          "guacamole",
          "guacamole-db",
        ]),
      ],
    },
  ],
};

export const servicesLayout: DiagramLayout = {
  width: 730,
  height: 270,
  boundaries: [
    {
      x: 10,
      y: 10,
      w: 350,
      h: 250,
      label: "VM 101 · STOPPED AT FINAL CHECK",
      tone: "host",
    },
    {
      x: 370,
      y: 10,
      w: 350,
      h: 250,
      label: "VM 102 · DEPLOYMENT SERVER",
      tone: "production",
    },
  ],
  nodes: {
    guacamole: horizontalBox(104, 49, 162, 63),
    guacd: horizontalBox(20, 182, 157, 62),
    "guacamole-db": horizontalBox(190, 182, 157, 62),
    "auth-server": horizontalBox(381, 49, 157, 63),
    "auth-worker": horizontalBox(550, 49, 157, 63),
    "auth-db": horizontalBox(465, 182, 165, 62),
  },
  routes: [
    [
      [150, 112],
      [150, 155],
      [98, 155],
      [98, 182],
    ],
    [
      [225, 112],
      [225, 155],
      [267, 155],
      [267, 182],
    ],
    [
      [459, 112],
      [459, 155],
      [507, 155],
      [507, 182],
    ],
    [
      [629, 112],
      [629, 155],
      [585, 155],
      [585, 182],
    ],
  ],
};

export const servicesNarrow: DiagramLayout = {
  ...servicesLayout,
  width: 360,
  height: 530,
  boundaries: [
    servicesLayout.boundaries![0],
    {
      x: 10,
      y: 270,
      w: 340,
      h: 250,
      label: "VM 102 · DEPLOYMENT SERVER",
      tone: "production",
    },
  ],
  nodes: Object.fromEntries(
    Object.entries(servicesLayout.nodes).map(([id, box]) => [
      id,
      id.startsWith("auth") ? { ...box, x: box.x - 360, y: box.y + 260 } : box,
    ]),
  ),
  routes: servicesLayout.routes.map((route, index) =>
    index < 2 ? route : route.map(([x, y]) => [x - 360, y + 260]),
  ),
};
