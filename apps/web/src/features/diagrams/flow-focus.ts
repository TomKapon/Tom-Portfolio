import { textLines } from "./model";
import type { Box, Diagram, DiagramLayout, FlowStep } from "./model";

/** Keep the current step readable without shrinking or moving the full topology. */
export function focusFlowStep(diagram: Diagram, step: FlowStep) {
  const ids = [...new Set(step.links.flat())];
  const edges = step.links.map(([from, to]) => {
    const edge = diagram.edges.find(
      (candidate) =>
        (candidate.from === from && candidate.to === to) ||
        (candidate.from === to && candidate.to === from),
    );
    if (!edge)
      throw new Error(`Missing illustrative flow link: ${from} / ${to}`);
    return { ...edge, from, to };
  });
  const entities = Object.fromEntries(
    ids.map((id) => [id, diagram.entities[id]]),
  );
  const nodes: Record<string, Box> = {};
  const width = 352;
  const sources = [...new Set(edges.map(({ from }) => from))];
  const destinations = [...new Set(edges.map(({ to }) => to))];
  const split =
    (sources.length === 1 || destinations.length === 1) &&
    !sources.some((id) => destinations.includes(id));

  function nodeHeight(id: string, nodeWidth: number) {
    const entity = entities[id];
    const textWidth = nodeWidth - (nodeWidth < 190 ? 14 : 49) - 14;
    const labels = textLines(entity.label, textWidth, 16);
    const subtitles =
      entity.subtitle && nodeWidth >= 150
        ? textLines(entity.subtitle, textWidth, 13)
        : [];
    return Math.max(
      64,
      labels.length * 18 +
        (subtitles.length ? 5 + subtitles.length * 15 : 0) +
        24,
    );
  }

  let height: number;
  if (split) {
    const nodeWidth = 144;
    const columnHeight = (column: string[]) =>
      column.reduce((sum, id) => sum + nodeHeight(id, nodeWidth), 0) +
      Math.max(0, column.length - 1) * 16;
    height = Math.max(columnHeight(sources), columnHeight(destinations)) + 24;
    for (const [column, x] of [
      [sources, 12],
      [destinations, 196],
    ] as const) {
      let y = (height - columnHeight(column)) / 2;
      for (const id of column) {
        const h = nodeHeight(id, nodeWidth);
        nodes[id] = { x, y, w: nodeWidth, h };
        y += h + 16;
      }
    }
  } else {
    let y = 12;
    for (const id of ids) {
      const h = nodeHeight(id, 296);
      nodes[id] = { x: 28, y, w: 296, h };
      y += h + 24;
    }
    height = y - 12;
  }

  const routes: DiagramLayout["routes"] = edges.map(({ from, to }) => {
    const source = nodes[from];
    const destination = nodes[to];
    if (split) {
      const sourceY = source.y + source.h / 2;
      const destinationY = destination.y + destination.h / 2;
      return [
        [source.x + source.w, sourceY],
        [176, sourceY],
        [176, destinationY],
        [destination.x, destinationY],
      ];
    }
    if (destination.y === source.y + source.h + 24)
      return [
        [176, source.y + source.h],
        [176, destination.y],
      ];
    return [
      [source.x, source.y + source.h / 2],
      [12, source.y + source.h / 2],
      [12, destination.y + destination.h / 2],
      [destination.x, destination.y + destination.h / 2],
    ];
  });

  return {
    diagram: {
      title: `${diagram.title}: current flow step`,
      description: step.text,
      entities,
      edges,
    } satisfies Diagram,
    layout: { width, height, nodes, routes } satisfies DiagramLayout,
  };
}

/** A stable canvas prevents automatic steps from changing the page's height. */
export function focusFlowViews(diagram: Diagram) {
  const views = (diagram.flows ?? []).map(({ steps }) =>
    steps.map((step) => focusFlowStep(diagram, step)),
  );
  const height = Math.max(0, ...views.flat().map((view) => view.layout.height));
  return views.map((flow) =>
    flow.map((view) => {
      const offset = (height - view.layout.height) / 2;
      return {
        diagram: view.diagram,
        layout: {
          ...view.layout,
          height,
          nodes: Object.fromEntries(
            Object.entries(view.layout.nodes).map(([id, box]) => [
              id,
              { ...box, y: box.y + offset },
            ]),
          ),
          routes: view.layout.routes.map((route) =>
            route.map(([x, y]) => [x, y + offset] as const),
          ),
        } satisfies DiagramLayout,
      };
    }),
  );
}
