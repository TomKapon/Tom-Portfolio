export const auditedOn = "3 December 2026";
export const snapshotNote =
  "Inventory snapshot from 3 December 2026. Animation illustrates selected paths; it is not live traffic.";

export const bridges = {
  vmbr0: {
    label: "Home LAN / management",
    nic: "vtnet0 / WAN",
    physical: "One physical uplink",
  },
  vmbr1: {
    label: "Production",
    nic: "vtnet1",
    physical: "Internal bridge, no physical ports",
  },
  vmbr2DMZ: {
    label: "DMZ",
    nic: "vtnet2",
    physical: "Internal bridge, no physical ports",
  },
  vmbr3: {
    label: "Staging",
    nic: "vtnet3",
    physical: "Internal bridge, no physical ports",
  },
} as const;

type BridgeId = keyof typeof bridges;
type Runtime = "Running" | "Stopped at final check";
type ServiceState =
  "Recorded" | "Confirmed running" | "Seen before shutdown" | "Role unverified";
type ServiceKind = "service" | "runtime" | "storage" | "function";

interface Service {
  id: string;
  label: string;
  state: ServiceState;
  kind: ServiceKind;
}

interface Guest {
  id: string;
  name: string;
  type: "VM" | "LXC";
  os: string;
  bridges: readonly BridgeId[];
  runtime: Runtime;
  note: string;
  services: readonly Service[];
}

const ubuntu = "Ubuntu 24.04.4 LTS";
const rhel = "RHEL 10.2";

function service(
  id: string,
  label: string,
  state: ServiceState = "Recorded",
  kind: ServiceKind = "service",
): Service {
  return { id, label, state, kind };
}

export const guests: readonly Guest[] = [
  {
    id: "vm-100",
    name: "Reverse Proxy",
    type: "VM",
    os: ubuntu,
    bridges: ["vmbr2DMZ"],
    runtime: "Running",
    note: "DMZ publishing components. Tunnel routes and the end-to-end ingress path were unverified.",
    services: [
      service("traefik", "Traefik"),
      service("cloudflared", "cloudflared"),
      service("exporter-100", "Prometheus Node Exporter"),
    ],
  },
  {
    id: "vm-101",
    name: "Dev Server",
    type: "VM",
    os: ubuntu,
    bridges: ["vmbr1"],
    runtime: "Stopped at final check",
    note: "Services were inspected while the VM was running. The final snapshot recorded the VM as stopped.",
    services: [
      service("guacamole", "Guacamole", "Seen before shutdown"),
      service("guacd", "guacd", "Seen before shutdown"),
      service("guacamole-db", "Guacamole PostgreSQL", "Seen before shutdown"),
      service("hello", "hello container", "Seen before shutdown"),
      service("ssh-101", "SSH", "Seen before shutdown"),
      service("exporter-101", "Node Exporter", "Seen before shutdown"),
    ],
  },
  {
    id: "vm-102",
    name: "Deployment Server",
    type: "VM",
    os: ubuntu,
    bridges: ["vmbr1"],
    runtime: "Running",
    note: "Recorded hostname web. The APP01 reference has no confirmed current mapping.",
    services: [
      service("grafana", "Grafana", "Confirmed running"),
      service("kuma", "Uptime Kuma", "Confirmed running"),
      service("auth-server", "Authentik server", "Confirmed running"),
      service("auth-worker", "Authentik worker", "Confirmed running"),
      service("auth-db", "Authentik PostgreSQL", "Confirmed running"),
      service("exporter-102", "Node Exporter", "Confirmed running"),
    ],
  },
  {
    id: "vm-103",
    name: "RHEL Staging",
    type: "VM",
    os: rhel,
    bridges: ["vmbr3"],
    runtime: "Running",
    note: "RHEL staging on its own internal software bridge.",
    services: [
      service("ssh-103", "SSH"),
      service("firewalld-103", "firewalld"),
      service("auditd", "auditd"),
      service("qemu-agent", "QEMU Guest Agent"),
    ],
  },
  {
    id: "vm-104",
    name: "OPNsense",
    type: "VM",
    os: "OPNsense 25.7",
    bridges: ["vmbr0", "vmbr1", "vmbr2DMZ", "vmbr3"],
    runtime: "Running",
    note: "All four interfaces belong to this VM. Its configured rules govern routed traffic between the Layer-2 bridges. The snapshot does not establish tested isolation.",
    services: [
      service("routing", "Routing", "Recorded", "function"),
      service("nat", "NAT", "Recorded", "function"),
      service("filtering", "Filtering", "Recorded", "function"),
      service("dhcp", "DHCP", "Recorded", "function"),
      service("dns", "DNS", "Recorded", "function"),
      service(
        "wan-forwarding",
        "WAN forwarding to Traefik",
        "Recorded",
        "function",
      ),
    ],
  },
  {
    id: "vm-105",
    name: "RHEL Practice",
    type: "VM",
    os: rhel,
    bridges: ["vmbr1"],
    runtime: "Running",
    note: "Linux administration and storage practice.",
    services: [
      service("ssh-105", "SSH"),
      service("firewalld-105", "firewalld"),
      service("lvm", "LVM root, swap and home", "Recorded", "storage"),
    ],
  },
  {
    id: "vm-108",
    name: "MON01",
    type: "VM",
    os: "Ubuntu 24.04.3 LTS",
    bridges: ["vmbr1"],
    runtime: "Running",
    note: "Inventory name monitoring. The audit did not enumerate every container.",
    services: [
      service("docker", "Docker", "Confirmed running", "runtime"),
      service("apache", "Apache", "Confirmed running"),
      service("zabbix", "Zabbix", "Role unverified"),
    ],
  },
  {
    id: "vm-109",
    name: "RHEL01",
    type: "VM",
    os: rhel,
    bridges: ["vmbr1"],
    runtime: "Running",
    note: "Guest state was recorded. The final service states and complete request wiring were not established.",
    services: [
      service("claims-db", "PostgreSQL"),
      service("claims-api", "Claims Records API"),
      service("packet-analysis", "Packet-analysis lab services"),
      service("agent-2", "Zabbix Agent 2"),
    ],
  },
  {
    id: "ct-115",
    name: "Plex",
    type: "LXC",
    os: ubuntu,
    bridges: ["vmbr0"],
    runtime: "Running",
    note: "Plex Media Server was active and enabled. Media storage and mounts were not verified.",
    services: [service("plex-media", "Plex Media Server", "Confirmed running")],
  },
];

export const inventory = [
  [guests.filter(({ type }) => type === "VM").length, "Virtual machines"],
  [guests.filter(({ type }) => type === "LXC").length, "LXC container"],
  [Object.keys(bridges).length, "Virtual bridges"],
  [
    guests.filter(({ runtime }) => runtime === "Running").length,
    "Running at final check",
  ],
] as const;

export const serviceDependencies = [
  {
    from: "guacamole",
    to: "guacd",
    kind: "service-dependency",
    evidence: "inspected",
  },
  {
    from: "guacamole",
    to: "guacamole-db",
    kind: "service-dependency",
    evidence: "inspected",
  },
  {
    from: "auth-server",
    to: "auth-db",
    kind: "service-dependency",
    evidence: "inspected",
  },
  {
    from: "auth-worker",
    to: "auth-db",
    kind: "service-dependency",
    evidence: "inspected",
  },
] as const;

export const physicalInventory = [
  [
    "Internet / fiber",
    "The MikroTik router was reported to connect directly to fiber.",
  ],
  [
    "MikroTik router",
    "Home-network internet edge, with reported DHCP and DNS roles.",
  ],
  [
    "MikroTik switch",
    "Home switching. Model, ports and detailed cable map were not established.",
  ],
  ["ASUS ROG access point", "Used for Wi-Fi and switching on the home LAN."],
  [
    "Proxmox host",
    "One recorded physical uplink into vmbr0. Hardware model and storage pools unverified.",
  ],
  [
    "CachyOS workstation",
    "Administration workstation. The exact wired or Wi-Fi attachment was not verified.",
  ],
] as const;

export const householdInventory = [
  "Surface Pro 9",
  "Galaxy S25 Ultra",
  "PS5",
  "Two Echo Dots",
  "Sonos Era 100",
  "Philips Hue bridge and lights",
  "Five Govee lights",
] as const;

export const uncertainties = [
  "Exact cabling, switch ports, client attachments and VLAN tags; effectiveness of every isolation rule.",
  "Public ingress through MikroTik, Cloudflare Tunnel routes, the cloudflared-to-Traefik handoff and service destinations.",
  "Current Prometheus location, runtime and scrape coverage. I previously used Prometheus.",
  "MON01’s exact Zabbix role, container inventory and any link to Agent 2. GLPI is unverified.",
  "RHEL01 application/database wiring, Plex storage and mounts, and complete Authentik target and protocol details.",
] as const;
