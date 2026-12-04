import { flowStep, horizontalBox as box } from "./model";
import type { Diagram, DiagramLayout } from "./model";

export const method: Diagram = {
  title: "How I use AI in the work",
  description:
    "An example of examining evidence, choosing an approach, implementing it and checking the result. Review can lead to another investigation.",
  entities: {
    inspect: {
      label: "Inspect the problem",
      kind: "monitor",
      detail: "Read the code, configuration, logs or tests.",
    },
    compare: {
      label: "Compare approaches",
      kind: "terminal",
      detail: "Compare the proposed changes against what the system needs.",
    },
    change: {
      label: "Make a change",
      kind: "commit",
      detail: "Implement a focused change.",
    },
    checks: {
      label: "Run checks",
      kind: "check",
      detail: "Run the applicable tests and read their outputs.",
    },
    review: {
      label: "Review the result",
      kind: "identity",
      detail: "Check that the implementation and the evidence agree.",
    },
  },
  edges: [
    { from: "inspect", to: "compare" },
    { from: "compare", to: "change" },
    { from: "change", to: "checks" },
    { from: "checks", to: "review" },
    {
      from: "review",
      to: "inspect",
      relation: "conceptual",
      label: "Revise and check again",
    },
  ],
  flows: [
    {
      label: "Example implementation review",
      steps: [
        flowStep(
          "Use repository or runtime evidence to understand the issue, then compare possible changes.",
          ["inspect", "compare"],
        ),
        flowStep("Implement the approach that fits the evidence.", [
          "compare",
          "change",
        ]),
        flowStep(
          "Run the tests or checks that can tell whether the change works.",
          ["change", "checks"],
        ),
        flowStep("Review the results against the intended behavior.", [
          "checks",
          "review",
        ]),
        flowStep(
          "If the result is incomplete, investigate again and revise the change.",
          ["review", "inspect"],
        ),
      ],
    },
  ],
};

export const methodWide: DiagramLayout = {
  width: 780,
  height: 219,
  nodes: {
    inspect: box(18, 20, 208, 60),
    compare: box(285, 20, 208, 60),
    change: box(552, 20, 208, 60),
    checks: box(552, 132, 208, 60),
    review: box(285, 132, 208, 60),
  },
  routes: [
    [
      [226, 50],
      [285, 50],
    ],
    [
      [493, 50],
      [552, 50],
    ],
    [
      [656, 80],
      [656, 132],
    ],
    [
      [552, 162],
      [493, 162],
    ],
    [
      [285, 162],
      [122, 162],
      [122, 80],
    ],
  ],
  labels: [{ edge: 4, x: 173, y: 138, width: 174 }],
};

export const methodNarrow: DiagramLayout = {
  width: 352,
  height: 327,
  nodes: {
    inspect: box(13, 20, 150, 67),
    compare: box(187, 20, 150, 67),
    change: box(187, 119, 150, 67),
    checks: box(187, 218, 150, 67),
    review: box(13, 218, 150, 67),
  },
  routes: [
    [
      [163, 53],
      [187, 53],
    ],
    [
      [262, 87],
      [262, 119],
    ],
    [
      [262, 186],
      [262, 218],
    ],
    [
      [187, 251],
      [163, 251],
    ],
    [
      [88, 218],
      [88, 87],
    ],
  ],
  labels: [{ edge: 4, x: 88, y: 152, width: 148 }],
};
