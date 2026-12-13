import { it, expect } from "vitest";
import {
  privacyCanary,
  assertPublic,
  assertPublicPayload,
  assertPngMetadata,
} from "./public-boundary.ts";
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
    privacyCanary,
  ]) {
    expect(() => assertPublic(marker, "sample")).toThrowError(
      /^Review the publication boundary in sample$/,
    );
  }
  expect(() => assertPublic("8 VMs on four bridges", "page")).not.toThrow();
});

it("rejects contact configuration and arbitrary mailbox domains in responses", () => {
  for (const value of [
    "CONTACT_TO_EMAIL",
    "RESEND_API_KEY",
    "user@example.org",
    "mailto:",
  ])
    expect(() => assertPublicPayload(value, "client")).toThrow(
      "Review contact data in client",
    );
});
it.each(["eXIf", "iTXt", "zTXt", "tEXt"])(
  "requires review for PNG metadata chunk %s",
  (tag) => {
    const png = Buffer.alloc(32);
    png.write(tag, 12);
    png.write("IEND", 24);
    expect(() => assertPngMetadata(png, "image")).toThrow(
      "Review image metadata",
    );
  },
);
