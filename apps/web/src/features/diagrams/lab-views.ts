import {
  guests,
  physicalInventory,
  serviceDependencies,
} from "../../content/homelab";
import { flowStep, horizontalBox } from "./model";
import type { Diagram, DiagramLayout, Entity, Point } from "./model";

const [, router, , , host] = physicalInventory;

export const homeNetwork: Diagram = {
  title: "Home network",
  description:
    "The Home LAN groups the switch, access point, workstation and clients. The Proxmox uplink reaches the home bridge, which carries management, Plex and the OPNsense WAN attachment.",
  entities: {
    gateway: {
      label: router[0],
      kind: "router",
      detail: router[1],
      subtitle: "Home gateway",
    },
    lan: {
      label: "Home LAN",
      kind: "zone",
      detail:
        "The Home LAN includes MikroTik switching, an ASUS ROG access point and a Linux workstation.",
    },
    bridge: {
      label: "Home bridge",
      kind: "switch",
      subtitle: host[0],
      detail: host[1],
    },
    client: {
      label: "Home LAN client",
      kind: "terminal",
      detail: "A client on the Home LAN.",
    },
    plex: {
      label: "Plex · LXC",
      kind: "server",
      guestId: "media",
      detail: "Plex Media Server on the home network.",
    },
    management: {
      label: "Proxmox management",
      kind: "server",
      detail: "The host management plane attaches directly to the home bridge.",
    },
    wan: {
      label: "OPNsense WAN",
      kind: "firewall",
      detail:
        "The WAN interface shares the home bridge with Plex and management.",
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
      label: "WAN",
      kind: "virtual-attachment",
      direction: "none",
    },
  ],
  flows: [
    {
      label: "Home LAN to Plex",
      steps: [
        flowStep("A home client connects to Plex.", ["client", "lan"]),
        flowStep(
          "The request reaches the home bridge over the Proxmox uplink.",
          ["lan", "bridge"],
        ),
        flowStep(
          "Plex is attached directly to the home bridge. The local request does not go through OPNsense.",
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
  ["development", "deployment"].flatMap((id) =>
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
              subtitle: guest.name,
              kind: service.id.endsWith("-db") ? "database" : "server",
              guestId: guest.id,
              detail: `${service.label} on ${guest.name}`,
            } satisfies Entity,
          ]),
      ),
  ),
);

export const serviceView: Diagram = {
  title: "Services by machine",
  description:
    "The diagram shows service dependencies on the Dev Server and Deployment Server. The expandable inventory lists each machine and its services.",
  entities: serviceEntities,
  edges: serviceDependencies.map(({ from, to }) => ({
    from,
    to,
    kind: "service-dependency",
    label: "Inspected dependency",
  })),
  flows: [
    {
      label: "Authentik dependencies",
      steps: [
        flowStep(
          "The Authentik server uses its PostgreSQL database on the deployment server.",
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
          "In the recorded setup, Guacamole uses guacd for remote desktop connections.",
          ["guacamole", "guacd"],
        ),
        flowStep(
          "Guacamole also uses its own PostgreSQL database on the development server.",
          ["guacamole", "guacamole-db"],
        ),
      ],
    },
  ],
};

const paths: Readonly<Record<string, readonly Point[]>> = {
  "guacamole:guacd": [
    [150, 112],
    [150, 155],
    [98, 155],
    [98, 182],
  ],
  "guacamole:guacamole-db": [
    [225, 112],
    [225, 155],
    [267, 155],
    [267, 182],
  ],
  "auth-server:auth-db": [
    [459, 112],
    [459, 155],
    [507, 155],
    [507, 182],
  ],
  "auth-worker:auth-db": [
    [629, 112],
    [629, 155],
    [585, 155],
    [585, 182],
  ],
};
export function serviceRoutes(
  edges: Diagram["edges"],
  narrow = false,
): DiagramLayout["routes"] {
  return edges.map(({ from, to }) => {
    const route = paths[from + ":" + to];
    if (!route) throw new Error("Missing service dependency path");
    return narrow && serviceEntities[from].guestId === "deployment"
      ? route.map(([x, y]): Point => [x - 360, y + 260])
      : route;
  });
}
export const servicesLayout: DiagramLayout = {
  width: 730,
  height: 270,
  boundaries: [
    {
      x: 10,
      y: 10,
      w: 350,
      h: 250,
      label: "DEV SERVER",
      tone: "host",
    },
    {
      x: 370,
      y: 10,
      w: 350,
      h: 250,
      label: "DEPLOYMENT SERVER",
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
  routes: serviceRoutes(serviceView.edges),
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
      label: "DEPLOYMENT SERVER",
      tone: "production",
    },
  ],
  nodes: Object.fromEntries(
    Object.entries(servicesLayout.nodes).map(([id, box]) => [
      id,
      serviceEntities[id].guestId === "deployment"
        ? { ...box, x: box.x - 360, y: box.y + 260 }
        : box,
    ]),
  ),
  routes: serviceRoutes(serviceView.edges, true),
};
