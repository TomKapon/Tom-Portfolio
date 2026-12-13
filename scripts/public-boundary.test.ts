import { it, expect } from "vitest";
import { assertPublic } from "./public-boundary.ts";
it("rejects inventory markers without echoing the match", () => {
  for (const marker of [
    "wa.me/" + "example",
    "tel:" + "12345678",
    "synthetic@" + "outlook.com",
    "VM 9876",
    "ct-8765",
    "vmbr99",
    "vtnet99",
    "192.168.99.99",
    "private-audit-canary",
  ]) {
    expect(() => assertPublic(marker, "sample")).toThrowError(
      /^Review the publication boundary in sample$/,
    );
  }
  expect(() => assertPublic("8 VMs on four bridges", "page")).not.toThrow();
});
