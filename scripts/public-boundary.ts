// Construct the test marker at runtime so source listings can also be scanned.
export const privacyCanary = ["private", "audit", "canary"].join("-");

// Match classes of equipment IDs rather than copying private identifiers into fixtures.
const markers = [
  /\b(?:vm|ct)[- ]\d{3,}\b/i,
  /\b(?:vtnet|vmbr)\d+/i,
  /\b(?:10\.\d+|172\.(?:1[6-9]|2\d|3[01])|192\.168)\.\d{1,3}\.\d{1,3}\b/,
  /\b[\w.+-]+@(?:gmail|protonmail|outlook|hotmail|yahoo|icloud)\.[a-z]{2,}\b/i,
  /(?:\b(?:tel|whatsapp):\+?\d|\bwa\.me\/|\b(?:api\.)?whatsapp\.com\/send|\+41[ .()-]*[2-9](?:[ .()-]*\d){8}\b)/i,
];

export function assertPublic(value: string, source: string) {
  if (
    value.toLowerCase().includes(privacyCanary) ||
    markers.some((pattern) => pattern.test(value))
  ) {
    // Never echo a match or response body in CI.
    throw new Error(`Review the publication boundary in ${source}`);
  }
}

// Public responses must contain neither mailbox literals nor server configuration.
export function assertPublicPayload(value: string, source: string) {
  assertPublic(value, source);
  if (
    /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b|\b(?:CONTACT_TO_EMAIL|CONTACT_FROM_EMAIL|RESEND_API_KEY)\b|mailto:/i.test(
      value,
    )
  )
    throw new Error(`Review contact data in ${source}`);
}

export function assertPngMetadata(bytes: Buffer, source: string) {
  for (let offset = 8; offset + 12 <= bytes.length;) {
    const size = bytes.readUInt32BE(offset);
    const tag = bytes.toString("ascii", offset + 4, offset + 8);
    if (
      offset + 12 + size > bytes.length ||
      ["eXIf", "iTXt", "zTXt"].includes(tag) ||
      (tag === "tEXt" &&
        !bytes
          .toString("latin1", offset + 8, offset + 8 + size)
          .startsWith("Software\0"))
    )
      throw new Error(`Review image metadata in ${source}`);
    offset += size + 12;
    if (tag === "IEND") return;
  }
  throw new Error(`Incomplete image in ${source}`);
}
