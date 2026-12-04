import { describe, expect, it } from "vitest";
import { bridges, guests, serviceDependencies } from "../src/content/homelab";
import { detailed } from "../src/features/diagrams/infrastructure";
import { homeNetwork } from "../src/features/diagrams/lab-views";

const expected = {
  "vm-100": ["VM", "vmbr2DMZ", "traefik cloudflared exporter-100"],
  "vm-101": [
    "VM",
    "vmbr1",
    "guacamole guacd guacamole-db hello ssh-101 exporter-101",
  ],
  "vm-102": [
    "VM",
    "vmbr1",
    "grafana kuma auth-server auth-worker auth-db exporter-102",
  ],
  "vm-103": ["VM", "vmbr3", "ssh-103 firewalld-103 auditd qemu-agent"],
  "vm-104": [
    "VM",
    "vmbr0 vmbr1 vmbr2DMZ vmbr3",
    "routing nat filtering dhcp dns wan-forwarding",
  ],
  "vm-105": ["VM", "vmbr1", "ssh-105 firewalld-105 lvm"],
  "vm-108": ["VM", "vmbr1", "docker apache zabbix"],
  "vm-109": ["VM", "vmbr1", "claims-db claims-api packet-analysis agent-2"],
  "ct-115": ["LXC", "vmbr0", "plex-media"],
};

describe("3 December 2026 homelab inventory", () => {
  it("associates each service with the independently transcribed guest and bridge", () => {
    expect(
      Object.fromEntries(
        guests.map((guest) => [
          guest.id,
          [
            guest.type,
            guest.bridges.join(" "),
            guest.services.map(({ id }) => id).join(" "),
          ],
        ]),
      ),
    ).toEqual(expected);
    const serviceIds = guests.flatMap(({ services }) =>
      services.map(({ id }) => id),
    );
    expect(new Set(serviceIds).size).toBe(serviceIds.length);
  });

  it("keeps audited states and interface mappings separate from example traffic", () => {
    expect(
      Object.fromEntries(
        Object.entries(bridges).map(([id, bridge]) => [id, bridge.nic]),
      ),
    ).toEqual({
      vmbr0: "vtnet0 / WAN",
      vmbr1: "vtnet1",
      vmbr2DMZ: "vtnet2",
      vmbr3: "vtnet3",
    });
    expect(guests.filter(({ runtime }) => runtime === "Running")).toHaveLength(
      8,
    );
    const dev = guests.find(({ id }) => id === "vm-101");
    expect(dev?.runtime).toBe("Stopped at final check");
    expect(
      dev?.services.every(({ state }) => state === "Seen before shutdown"),
    ).toBe(true);
    expect(homeNetwork.flows?.[0].steps.flatMap(({ links }) => links)).toEqual([
      ["client", "lan"],
      ["lan", "bridge"],
      ["bridge", "plex"],
    ]);
  });

  it("keeps dependencies limited to the inspected Guacamole and Authentik wiring", () => {
    expect(serviceDependencies.map(({ from, to }) => [from, to])).toEqual([
      ["guacamole", "guacd"],
      ["guacamole", "guacamole-db"],
      ["auth-server", "auth-db"],
      ["auth-worker", "auth-db"],
    ]);
  });

  it("keeps unverified switch cables out of the recorded outbound segment", () => {
    const switchCables = detailed.edges.filter(
      ({ from, to }) => from === "switch" || to === "switch",
    );
    expect(switchCables).toHaveLength(2);
    expect(
      switchCables.every(({ relation }) => relation === "conceptual"),
    ).toBe(true);

    const outboundLinks = detailed.flows?.[0].steps.flatMap(
      ({ links }) => links,
    );
    expect(outboundLinks?.at(-1)).toEqual(["wan", "bridge"]);
    expect(
      outboundLinks?.some(([from, to]) => from === "switch" || to === "switch"),
    ).toBe(false);

    const homeUplink = homeNetwork.edges.find(
      ({ kind }) => kind === "physical-uplink",
    );
    expect(homeUplink).toMatchObject({ from: "lan", to: "bridge" });
    expect(homeUplink?.relation ?? "verified").toBe("verified");
  });
});
