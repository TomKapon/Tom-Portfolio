import { assertPublic } from "./public-boundary.ts";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";

for (const entry of readdirSync("coverage", {
  recursive: true,
  withFileTypes: true,
})) {
  if (!entry.isFile()) continue;
  const path = join(entry.parentPath, entry.name);
  assertPublic(readFileSync(path, "utf8"), path);
}

const report = JSON.parse(
  readFileSync("coverage/expanded/coverage-summary.json", "utf8"),
);
const files = Object.entries(report)
  .filter(([file]) => file !== "total")
  .map(([file, summary]) => [relative(process.cwd(), file), summary]);
for (const [name, pattern] of Object.entries({
  Web: /^apps\/web\//,
  Contact:
    /^apps\/web\/src\/(app\/contact\/|components\/contact-form|lib\/contact)/,
  API: /^apps\/api\//,
  Content: /^packages\/content\//,
  Scripts: /^scripts\//,
  "Release and Preview":
    /^scripts\/(release|preview|verify-preview|smoke|runtime)/,
})) {
  const group = files.filter(([path]) => pattern.test(path));
  if (!group.length) throw new Error("Missing reporting scope " + name);
  const values = ["lines", "branches", "functions", "statements"].map(
    (metric) => {
      const total = group.reduce(
        (sum, [, file]) => sum + file[metric].total,
        0,
      );
      const covered = group.reduce(
        (sum, [, file]) => sum + file[metric].covered,
        0,
      );
      return `${metric} ${covered}/${total} (${total ? ((100 * covered) / total).toFixed(2) : "n/a"}%)`;
    },
  );
  console.info(name, group.length, "files", values.join(", "));
}
