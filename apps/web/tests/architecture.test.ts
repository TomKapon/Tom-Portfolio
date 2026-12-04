import { describe, expect, it } from "vitest";
import {
  connectionPath,
  connectedIds,
  textLines,
  type Diagram,
} from "../src/features/diagrams/model";

const diagram: Diagram = {
  title: "Test topology",
  description: "One connection.",
  entities: {
    first: { label: "Peer one", kind: "router", detail: "Source" },
    second: { label: "Peer two", kind: "server", detail: "Destination" },
    third: { label: "Peer three", kind: "zone", detail: "Adjacent" },
  },
  edges: [
    { from: "first", to: "second" },
    { from: "second", to: "third", relation: "conceptual" },
  ],
};

describe("diagram geometry and selection", () => {
  it("routes an orthogonal path through each supplied turn", () => {
    expect(
      connectionPath([
        [10, 20],
        [40, 20],
        [40, 70],
        [90, 70],
      ]),
    ).toBe("M 10 20 H 40 V 70 H 90");
  });

  it("wraps long labels at word boundaries without losing their content", () => {
    const label = "Production applications and identity";
    const lines = textLines(label, 125, 16);
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.join(" ")).toBe(label);
    expect(lines.every((line) => line.length > 0)).toBe(true);
    expect(textLines("", 125, 16)).toEqual([]);
    expect(textLines("OPNsense", 10, 16)).toEqual(["OPNsense"]);
    expect(textLines("WiFi management", 500, 16)).toEqual(["WiFi management"]);
  });

  it("rejects diagonals or a path with no segment", () => {
    expect(() =>
      connectionPath([
        [0, 0],
        [2, 2],
      ]),
    ).toThrow(/orthogonal/);
    expect(() => connectionPath([[0, 0]])).toThrow(/two points/);
  });

  it("highlights only the selected node and its direct neighbors", () => {
    expect([...connectedIds(diagram.edges, "first")]).toEqual([
      "first",
      "second",
    ]);
    expect([...connectedIds(diagram.edges, "second")]).toEqual([
      "second",
      "first",
      "third",
    ]);
    expect(connectedIds(diagram.edges, null).size).toBe(0);
  });
});

import {
  detailed,
  detailedLayout,
  detailedNarrow,
  observability,
  observabilityLayout,
  observabilityNarrow,
  overview,
  overviewNarrow,
  overviewWide,
  publishing,
  publishingLayout,
  publishingNarrow,
} from "../src/features/diagrams/infrastructure";
import {
  method,
  methodNarrow,
  methodWide,
} from "../src/features/diagrams/method";
import {
  pipeline,
  pipelineNarrow,
  pipelineWide,
} from "../src/features/diagrams/pipeline";
import {
  homeNetwork,
  homeWide,
  homeNarrow,
  servicesLayout,
  servicesNarrow,
  serviceView,
} from "../src/features/diagrams/lab-views";
import type { DiagramLayout } from "../src/features/diagrams/model";

const compositions: [Diagram, DiagramLayout][] = [
  [homeNetwork, homeWide],
  [homeNetwork, homeNarrow],
  [serviceView, servicesLayout],
  [serviceView, servicesNarrow],
  [detailed, detailedLayout],
  [detailed, detailedNarrow],
  [observability, observabilityLayout],
  [observability, observabilityNarrow],
  [overview, overviewNarrow],
  [overview, overviewWide],
  [publishing, publishingLayout],
  [publishing, publishingNarrow],
  [method, methodNarrow],
  [method, methodWide],
  [pipeline, pipelineNarrow],
  [pipeline, pipelineWide],
];

describe("authored diagram layouts", () => {
  it.each(compositions.map(([graph, layout]) => ({ graph, layout })))(
    "routes every connection inside the canvas for $graph.title",
    ({ graph, layout }) => {
      expect(Object.keys(layout.nodes).sort()).toEqual(
        Object.keys(graph.entities).sort(),
      );
      for (const box of Object.values(layout.nodes)) {
        expect(box.x).toBeGreaterThanOrEqual(0);
        expect(box.y).toBeGreaterThanOrEqual(0);
        expect(box.x + box.w).toBeLessThanOrEqual(layout.width);
        expect(box.y + box.h).toBeLessThanOrEqual(layout.height);
      }
      expect(layout.routes).toHaveLength(graph.edges.length);
      for (const [index, edge] of graph.edges.entries()) {
        const route = layout.routes[index];
        const source = route[0];
        const destination = route[route.length - 1];
        const sourceBox = layout.nodes[edge.from];
        const destinationBox = layout.nodes[edge.to];
        expect(source[0]).toBeGreaterThanOrEqual(sourceBox.x);
        expect(source[0]).toBeLessThanOrEqual(sourceBox.x + sourceBox.w);
        expect(source[1]).toBeGreaterThanOrEqual(sourceBox.y);
        expect(source[1]).toBeLessThanOrEqual(sourceBox.y + sourceBox.h);
        expect(destination[0]).toBeGreaterThanOrEqual(destinationBox.x);
        expect(destination[0]).toBeLessThanOrEqual(
          destinationBox.x + destinationBox.w,
        );
        expect(destination[1]).toBeGreaterThanOrEqual(destinationBox.y);
        expect(destination[1]).toBeLessThanOrEqual(
          destinationBox.y + destinationBox.h,
        );
        expect(connectionPath(route)).toMatch(/^M /);
      }
    },
  );

  it("only shows conceptual remote ingress and historical metrics queries", () => {
    expect(
      publishing.edges.find(
        ({ from, to }) => from === "cloudflare" && to === "upstream",
      )?.relation,
    ).toBe("conceptual");
    expect(
      observability.edges
        .filter(({ from, to }) => from === "prom" || to === "prom")
        .every(({ relation }) => relation === "historical"),
    ).toBe(true);
  });
});

it.each(compositions.map(([diagram]) => diagram))(
  "maps every explicitly animated link to an edge for $title",
  (graph) => {
    for (const flow of graph.flows ?? []) {
      for (const step of flow.steps) {
        for (const [from, to] of step.links) {
          expect(
            graph.edges.some(
              (edge) =>
                (edge.from === from && edge.to === to) ||
                (edge.from === to && edge.to === from),
            ),
            `${from} to ${to}`,
          ).toBe(true);
        }
      }
    }
  },
);
