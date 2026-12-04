import { describe, expect, it } from "vitest";
import {
  connectionPath,
  connectedIds,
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
  observability,
  observabilityLayout,
  overview,
  overviewNarrow,
  overviewWide,
  publishing,
  publishingLayout,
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
import type { DiagramLayout } from "../src/features/diagrams/model";

const compositions: [Diagram, DiagramLayout][] = [
  [detailed, detailedLayout],
  [observability, observabilityLayout],
  [overview, overviewNarrow],
  [overview, overviewWide],
  [publishing, publishingLayout],
  [method, methodNarrow],
  [method, methodWide],
  [pipeline, pipelineNarrow],
  [pipeline, pipelineWide],
];

describe("authored diagram layouts", () => {
  it.each(compositions.map(([graph, layout]) => ({ graph, layout })))(
    "routes every connection inside the canvas for $graph.title",
    ({ graph, layout }) => {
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
