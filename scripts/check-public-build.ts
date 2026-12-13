import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  assertPngMetadata,
  assertPublic,
  assertPublicPayload,
} from "./public-boundary.ts";

assertPublic(readFileSync("README.md", "utf8"), "README.md");
let checked = 0;
for (const directory of [
  "docs",
  "apps/web/src",
  "apps/api/src",
  "packages/content/src",
  "apps/web/public",
  "apps/web/.next/static",
  "apps/web/.next/server",
  "apps/api/dist",
  "packages/content/dist",
  "apps/web/tests",
  "apps/api/tests",
  "tests/e2e",
]) {
  const files = readdirSync(directory, {
    recursive: true,
    withFileTypes: true,
  });
  for (const file of files) {
    if (!file.isFile()) continue;
    const path = join(file.parentPath, file.name);
    const bytes = readFileSync(path);
    if (path.endsWith(".png")) assertPngMetadata(bytes, path);
    if (
      path.endsWith(".svg") &&
      /<(metadata|dc:creator|rdf:RDF|x:xmpmeta)\b/i.test(bytes.toString())
    )
      throw new Error(`Review vector metadata in ${path}`);
    const check = [
      "apps/web/public",
      "apps/web/.next/static",
      "apps/api/dist",
      "packages/content/dist",
    ].includes(directory)
      ? assertPublicPayload
      : assertPublic;
    check(bytes.toString("utf8"), path);
    checked++;
  }
}
console.info(
  `Checked ${checked} source, test and production files for private markers.`,
);
