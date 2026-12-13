import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { posix } from "node:path";
import { Enums, Models, Serialize, Spec } from "@cyclonedx/cyclonedx-library";
import { parse } from "yaml";

interface Snapshot {
  dependencies?: Record<string, string>;
  optionalDependencies?: Record<string, string>;
}
interface Importer {
  dependencies?: Record<string, { version: string }>;
  devDependencies?: Record<string, { version: string }>;
  optionalDependencies?: Record<string, { version: string }>;
}
interface WorkspaceLock {
  lockfileVersion: string;
  importers: Record<string, Importer>;
  snapshots: Record<string, Snapshot>;
}

const root = new URL("../", import.meta.url);
const lock: WorkspaceLock = parse(
  readFileSync(new URL("pnpm-lock.yaml", root), "utf8"),
);
if (lock.lockfileVersion !== "9.0" || !lock.importers || !lock.snapshots) {
  throw new Error(
    "Expected pnpm lockfile v9 importers and dependency snapshots.",
  );
}

const bom = new Models.Bom();
const references = new Map<string, Models.Component>();

for (const location of Object.keys(lock.importers)) {
  const manifest: { name: string; version?: string } = JSON.parse(
    readFileSync(new URL(`${location}/package.json`, root), "utf8"),
  );
  const component = new Models.Component(
    Enums.ComponentType.Application,
    manifest.name,
    {
      version: manifest.version,
      bomRef: `workspace:${location}`,
    },
  );
  references.set(`workspace:${location}`, component);
  if (location === ".") bom.metadata.component = component;
  else bom.components.add(component);
}

for (const id of Object.keys(lock.snapshots)) {
  const coordinate = id.split("(")[0];
  const separator = coordinate.lastIndexOf("@");
  if (separator < 1) throw new Error(`Unrecognized package coordinate: ${id}`);
  const packageName = coordinate.slice(0, separator);
  const version = coordinate.slice(separator + 1);
  const scopeEnd = packageName.indexOf("/");
  const component = new Models.Component(
    Enums.ComponentType.Library,
    scopeEnd < 0 ? packageName : packageName.slice(scopeEnd + 1),
    {
      group: scopeEnd < 0 ? undefined : packageName.slice(0, scopeEnd),
      version,
      bomRef: `npm:${id}`,
    },
  );
  references.set(`npm:${id}`, component);
  bom.components.add(component);
}

function addDependency(componentId: string, dependencyId: string) {
  const component = references.get(componentId);
  const dependency = references.get(dependencyId);
  if (!component || !dependency)
    throw new Error(
      `Unresolved dependency in pnpm lockfile: ${componentId} → ${dependencyId}`,
    );
  component.dependencies.add(dependency.bomRef);
}

function snapshotId(name: string, resolution: string) {
  if (resolution.startsWith("npm:")) return resolution;
  // pnpm records aliases as full coordinates and ordinary dependencies as versions.
  const fullCoordinate = `npm:${resolution}`;
  return references.has(fullCoordinate)
    ? fullCoordinate
    : `npm:${name}@${resolution}`;
}

for (const [location, importer] of Object.entries(lock.importers)) {
  for (const [name, { version }] of Object.entries({
    ...importer.dependencies,
    ...importer.devDependencies,
    ...importer.optionalDependencies,
  })) {
    const id = version.startsWith("link:")
      ? `workspace:${posix.normalize(posix.join(location, version.slice(5)))}`
      : snapshotId(name, version);
    addDependency(`workspace:${location}`, id);
  }
}
for (const [id, snapshot] of Object.entries(lock.snapshots)) {
  for (const [name, resolution] of Object.entries({
    ...snapshot.dependencies,
    ...snapshot.optionalDependencies,
  })) {
    addDependency(`npm:${id}`, snapshotId(name, resolution));
  }
}

const serializer = new Serialize.JsonSerializer(
  new Serialize.JSON.Normalize.Factory(Spec.Spec1dot6),
);
const output = new URL("reports/sbom/", root);
mkdirSync(output, { recursive: true });
const serialized = serializer.serialize(bom, { space: 2, sortLists: true });
type Component = { "bom-ref": string; name: string; version?: string };
const inventory: {
  metadata: { component: Component };
  components: Component[];
  dependencies: { ref: string; dependsOn?: string[] }[];
} = JSON.parse(serialized);
const components = [inventory.metadata.component, ...inventory.components];
assert.equal(components.length, references.size);
const ids = new Set(components.map((item) => item["bom-ref"]));
assert.equal(ids.size, references.size);
for (const component of components) {
  const expected = references.get(component["bom-ref"]);
  assert.ok(expected, "Unexpected serialized component");
  assert.equal(component.name, expected.name);
  assert.equal(component.version, expected.version);
}
assert.equal(
  new Set(inventory.dependencies.map((item) => item.ref)).size,
  references.size,
);
for (const row of inventory.dependencies) {
  const original = references.get(row.ref);
  assert.ok(original, "Unknown dependency root");
  assert.deepEqual(
    new Set(row.dependsOn ?? []),
    new Set([...original.dependencies].map((ref) => ref.value)),
  );
}
writeFileSync(new URL("workspace.cdx.json", output), serialized + "\n");
console.info(
  `Generated CycloneDX 1.6 inventory for ${references.size} resolved workspace and dependency components.`,
);
