import { describe, expect, it } from "vitest";
import {
  guests,
  inventoryCard,
  serviceDependencies,
} from "../src/content/homelab";
import { detailed } from "../src/features/diagrams/infrastructure";
import { homeNetwork } from "../src/features/diagrams/lab-views";

const expected = {
  proxy: ["dmz", "traefik tunnel proxy-metrics"],
  development: ["production", "guacamole guacd guacamole-db"],
  deployment: [
    "production",
    "grafana availability auth-server auth-worker auth-db deployment-metrics",
  ],
  staging: ["staging", "audit guest-agent"],
  gateway: ["home production dmz staging", "routing nat dhcp dns"],
  practice: ["production", "lvm firewall"],
  monitoring: ["production", "docker apache zabbix"],
  applications: ["production", "database api metrics"],
  media: ["home", "media"],
};
describe("public homelab snapshot", () => {
  it("publishes only reviewed roles and services, with one topology node per guest", () => {
    expect(
      Object.fromEntries(
        guests.map((guest) => [
          guest.id,
          [guest.zones.join(" "), guest.services.map((s) => s.id).join(" ")],
        ]),
      ),
    ).toEqual(expected);
    expect(
      Object.values(detailed.entities)
        .flatMap((e) => (e.guestId ? [e.guestId] : []))
        .sort(),
    ).toEqual(Object.keys(expected).sort());
    const serviceIds = guests.flatMap((g) => g.services.map((s) => s.id));
    expect(new Set(serviceIds).size).toBe(serviceIds.length);
    for (const guest of guests) {
      expect(Object.keys(guest).sort()).toEqual([
        "id",
        "name",
        "os",
        "runtime",
        "services",
        "type",
        "zones",
      ]);
      for (const item of guest.services)
        expect(Object.keys(item).sort()).toEqual(["id", "label", "state"]);
    }
  });
  it("drops extra fields even on nested objects at the server to client boundary", () => {
    const sentinel = ["private", "audit", "canary"].join("-");
    const fixture = {
      ...guests[0],
      note: sentinel,
      services: [{ ...guests[0].services[0], note: sentinel }],
    };
    expect(JSON.stringify(inventoryCard(fixture))).not.toContain(sentinel);
    expect(inventoryCard(fixture).services).toEqual([
      { label: "Traefik", state: "Recorded" },
    ]);
  });
  it("keeps observed guest states separate from example traffic", () => {
    expect(guests.filter(({ runtime }) => runtime === "Running")).toHaveLength(
      8,
    );
    const dev = guests.find(({ id }) => id === "development");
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
    expect(switchCables.every(({ relation }) => relation === "uncertain")).toBe(
      true,
    );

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
