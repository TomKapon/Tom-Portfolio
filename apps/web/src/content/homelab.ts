// Public, role-based snapshot. Never import a host inventory or audit export here.
export const auditedOn = "3 December 2026";
export const bridges = {
  home: "Home LAN",
  production: "Production",
  dmz: "DMZ",
  staging: "Staging",
} as const;

type Zone = keyof typeof bridges;
type ServiceState =
  "Recorded" | "Confirmed running" | "Seen before shutdown" | "Role unverified";

interface PublicService {
  id: string;
  label: string;
  state: ServiceState;
}

export interface PublicGuest {
  id: string;
  name: string;
  type: "VM" | "LXC";
  os: "Ubuntu" | "RHEL" | "OPNsense";
  zones: readonly Zone[];
  runtime: "Running" | "Stopped at final check";
  services: readonly PublicService[];
}

function service(
  id: string,
  label: string,
  state: ServiceState = "Recorded",
): PublicService {
  return { id, label, state };
}

export const guests: readonly PublicGuest[] = [
  {
    id: "proxy",
    name: "Reverse Proxy",
    type: "VM",
    os: "Ubuntu",
    zones: ["dmz"],
    runtime: "Running",
    services: [
      service("traefik", "Traefik"),
      service("tunnel", "Cloudflare Tunnel client"),
      service("proxy-metrics", "Node Exporter"),
    ],
  },
  {
    id: "development",
    name: "Dev Server",
    type: "VM",
    os: "Ubuntu",
    zones: ["production"],
    runtime: "Stopped at final check",
    services: [
      service("guacamole", "Guacamole", "Seen before shutdown"),
      service("guacd", "guacd", "Seen before shutdown"),
      service("guacamole-db", "Guacamole PostgreSQL", "Seen before shutdown"),
    ],
  },
  {
    id: "deployment",
    name: "Deployment Server",
    type: "VM",
    os: "Ubuntu",
    zones: ["production"],
    runtime: "Running",
    services: [
      service("grafana", "Grafana", "Confirmed running"),
      service("availability", "Uptime Kuma", "Confirmed running"),
      service("auth-server", "Authentik server", "Confirmed running"),
      service("auth-worker", "Authentik worker", "Confirmed running"),
      service("auth-db", "Authentik PostgreSQL", "Confirmed running"),
      service("deployment-metrics", "Node Exporter", "Confirmed running"),
    ],
  },
  {
    id: "staging",
    name: "RHEL Staging",
    type: "VM",
    os: "RHEL",
    zones: ["staging"],
    runtime: "Running",
    services: [
      service("audit", "System auditing"),
      service("guest-agent", "QEMU Guest Agent"),
    ],
  },
  {
    id: "gateway",
    name: "OPNsense",
    type: "VM",
    os: "OPNsense",
    zones: ["home", "production", "dmz", "staging"],
    runtime: "Running",
    services: [
      service("routing", "Routing and filtering"),
      service("nat", "NAT"),
      service("dhcp", "DHCP"),
      service("dns", "DNS"),
    ],
  },
  {
    id: "practice",
    name: "RHEL Practice",
    type: "VM",
    os: "RHEL",
    zones: ["production"],
    runtime: "Running",
    services: [
      service("lvm", "Logical volume management"),
      service("firewall", "Host firewall"),
    ],
  },
  {
    id: "monitoring",
    name: "Monitoring",
    type: "VM",
    os: "Ubuntu",
    zones: ["production"],
    runtime: "Running",
    services: [
      service("docker", "Docker", "Confirmed running"),
      service("apache", "Apache", "Confirmed running"),
      service("zabbix", "Zabbix", "Role unverified"),
    ],
  },
  {
    id: "applications",
    name: "Applications",
    type: "VM",
    os: "RHEL",
    zones: ["production"],
    runtime: "Running",
    services: [
      service("database", "PostgreSQL"),
      service("api", "Application services"),
      service("metrics", "Monitoring agent"),
    ],
  },
  {
    id: "media",
    name: "Plex",
    type: "LXC",
    os: "Ubuntu",
    zones: ["home"],
    runtime: "Running",
    services: [service("media", "Plex Media Server", "Confirmed running")],
  },
];

// Project nested values explicitly. Structural typing alone does not strip extra fields.
export function inventoryCard({
  id,
  name,
  os,
  type,
  zones,
  runtime,
  services,
}: PublicGuest) {
  return {
    id,
    name,
    os,
    type,
    runtime,
    networks: zones.map((zone) => bridges[zone]),
    services: services.map(({ label, state }) => ({ label, state })),
  };
}
export type InventoryCard = ReturnType<typeof inventoryCard>;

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
  { from: "guacamole", to: "guacd" },
  { from: "guacamole", to: "guacamole-db" },
  { from: "auth-server", to: "auth-db" },
  { from: "auth-worker", to: "auth-db" },
] as const;

export const physicalInventory = [
  ["Internet / fiber", "Internet connection for the home network."],
  ["MikroTik router", "Home gateway with DHCP and DNS."],
  ["MikroTik switch", "Home switching on the LAN."],
  ["ASUS access point", "Wi-Fi and switching on the home LAN."],
  ["Proxmox host", "One physical uplink to the home bridge."],
  ["Linux workstation", "Administration workstation on the home LAN."],
] as const;
