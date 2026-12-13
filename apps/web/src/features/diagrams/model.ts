export type Kind =
  | "internet"
  | "router"
  | "switch"
  | "server"
  | "firewall"
  | "zone"
  | "cloud"
  | "database"
  | "identity"
  | "monitor"
  | "commit"
  | "check"
  | "terminal";
export type Relation =
  "verified" | "conceptual" | "historical" | "inferred" | "uncertain";
export interface Entity {
  label: string;
  kind: Kind;
  detail: string;
  subtitle?: string;
  guestId?: string;
}
export type Point = readonly [x: number, y: number];
export type ConnectionKind =
  | "physical-uplink"
  | "virtual-attachment"
  | "hosting"
  | "routed"
  | "recorded-forwarding"
  | "service-dependency"
  | "dns-control"
  | "monitoring"
  | "identity";

export interface FlowStep {
  text: string;
  links: readonly (readonly [from: string, to: string])[];
}

export interface IllustrativeFlow {
  label: string;
  steps: readonly FlowStep[];
}

export interface Edge {
  from: string;
  to: string;
  relation?: Relation;
  label?: string;
  direction?: "forward" | "none";
  kind?: ConnectionKind;
}
export interface Diagram {
  title: string;
  description: string;
  entities: Readonly<Record<string, Entity>>;
  edges: readonly Edge[];
  flows?: readonly IllustrativeFlow[];
}
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Boundary extends Box {
  label: string;
  subtitle?: string;
  tone?: "production" | "dmz" | "staging" | "external" | "physical" | "host";
}
export interface DiagramLayout {
  width: number;
  height: number;
  nodes: Readonly<Record<string, Box>>;
  routes: readonly (readonly Point[])[];
  boundaries?: readonly Boundary[];
  labels?: readonly { edge: number; x: number; y: number; width: number }[];
}

export const relationLabels: Record<Relation, string> = {
  verified: "Verified configuration",
  conceptual: "Illustrative",
  inferred: "Inferred",
  uncertain: "Unverified",
  historical: "Historical",
};

export function connectionPath(points: readonly Point[]) {
  const [first, ...remaining] = points;
  if (!first || !remaining.length)
    throw new Error("A connection needs at least two points.");
  let [previousX, previousY] = first;
  let path = `M ${previousX} ${previousY}`;
  for (const [x, y] of remaining) {
    if (y === previousY) path += ` H ${x}`;
    else if (x === previousX) path += ` V ${y}`;
    else throw new Error("Diagram connections must be orthogonal.");
    [previousX, previousY] = [x, y];
  }
  return path;
}

export function connectedIds(edges: readonly Edge[], selected: string | null) {
  const neighbors = new Set<string>();
  if (!selected) return neighbors;
  neighbors.add(selected);
  for (const { from, to } of edges) {
    if (from === selected) neighbors.add(to);
    if (to === selected) neighbors.add(from);
  }
  return neighbors;
}

export function horizontalBox(x: number, y: number, w: number, h = 58): Box {
  return { x, y, w, h };
}

/** Deterministic wrapping keeps SVG labels readable without browser measurement. */
export function textLines(text: string, width: number, fontSize: number) {
  const measure = (word: string) =>
    [...word].reduce((length, character) => {
      const factor = /[ilI.,'’ :]/.test(character)
        ? 0.3
        : /[MW@%]/.test(character)
          ? 0.9
          : /[A-Z0-9]/.test(character)
            ? 0.64
            : 0.56;
      return length + factor * fontSize;
    }, 0);
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const candidate = line ? line + " " + word : word;
    if (line && measure(candidate) > width) {
      lines.push(line);
      line = word;
    } else line = candidate;
  }
  if (line) lines.push(line);
  return lines;
}

export function flowStep(text: string, ...links: FlowStep["links"]): FlowStep {
  return { text, links };
}
