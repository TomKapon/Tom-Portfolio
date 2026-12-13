// Match classes of equipment IDs rather than copying private identifiers into fixtures.
const markers = [
  /\b(?:vm|ct)[- ]\d{3,}\b/i,
  /\b(?:vtnet|vmbr)\d+/i,
  /\b(?:10\.\d+|172\.(?:1[6-9]|2\d|3[01])|192\.168)\.\d{1,3}\.\d{1,3}\b/,
  /\b[\w.+-]+@(?:gmail|protonmail|outlook|hotmail|yahoo|icloud)\.[a-z]{2,}\b/i,
  /(?:\b(?:tel|whatsapp):\+?\d|\bwa\.me\/|\b(?:api\.)?whatsapp\.com\/send|\+41[ .()-]*[2-9](?:[ .()-]*\d){8}\b)/i,
  /\bprivate-audit-canary\b/i,
];

export function assertPublic(value: string, source: string) {
  if (markers.some((pattern) => pattern.test(value))) {
    // Never echo a match or response body in CI.
    throw new Error(`Review the publication boundary in ${source}`);
  }
}
