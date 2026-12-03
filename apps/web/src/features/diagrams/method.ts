import { horizontalBox as box } from "./model";
import type { Diagram, DiagramLayout } from "./model";

export const method: Diagram = {
  title: "Human-supervised engineering loop",
  description:
    "Define a technical objective, inspect the environment, plan with AI assistance, implement the change, check it automatically and review the evidence. Human review loops back to investigation when the results call for more work.",
  entities: {
    objective: {
      label: "Technical objective",
      kind: "terminal",
      detail: "Set a goal and decide what evidence would demonstrate success.",
    },
    investigation: {
      label: "Investigation",
      kind: "monitor",
      detail:
        "Read the existing code, configuration, documentation and test evidence.",
    },
    plan: {
      label: "AI-assisted plan",
      kind: "terminal",
      detail: "Use AI to compare approaches and examine trade-offs.",
    },
    implementation: {
      label: "Implementation",
      kind: "commit",
      detail: "Apply focused changes against the agreed objective.",
    },
    checks: {
      label: "Automated checks",
      kind: "check",
      detail: "Run tests and inspect output against the expected behavior.",
    },
    review: {
      label: "Human review",
      kind: "identity",
      detail: "Review the result and investigate any remaining uncertainty.",
    },
    result: {
      label: "Validated result",
      kind: "check",
      detail: "Accept the result when the available evidence supports it.",
    },
  },
  edges: [
    { from: "objective", to: "investigation" },
    { from: "investigation", to: "plan" },
    { from: "plan", to: "implementation" },
    { from: "implementation", to: "checks" },
    { from: "checks", to: "review" },
    { from: "review", to: "result" },
    {
      from: "review",
      to: "investigation",
      relation: "conceptual",
      label: "Review feedback",
    },
  ],
};

export const methodWide: DiagramLayout = {
  width: 820,
  height: 235,
  nodes: {
    objective: box(18, 22, 175, 60),
    investigation: box(215, 22, 175, 60),
    plan: box(412, 22, 175, 60),
    implementation: box(609, 22, 193, 60),
    checks: box(609, 139, 193, 60),
    review: box(412, 139, 175, 60),
    result: box(215, 139, 175, 60),
  },
  routes: [
    [
      [193, 52],
      [215, 52],
    ],
    [
      [390, 52],
      [412, 52],
    ],
    [
      [587, 52],
      [609, 52],
    ],
    [
      [705, 82],
      [705, 139],
    ],
    [
      [609, 169],
      [587, 169],
    ],
    [
      [412, 169],
      [390, 169],
    ],
    [
      [499, 139],
      [499, 110],
      [302, 110],
      [302, 82],
    ],
  ],
};

export const methodNarrow: DiagramLayout = {
  width: 352,
  height: 412,
  nodes: {
    objective: box(13, 18, 157, 68),
    investigation: box(184, 18, 155, 68),
    plan: box(184, 118, 155, 68),
    implementation: box(13, 118, 157, 68),
    checks: box(13, 221, 157, 68),
    review: box(184, 221, 155, 68),
    result: box(184, 324, 155, 68),
  },
  routes: [
    [
      [170, 52],
      [184, 52],
    ],
    [
      [261, 86],
      [261, 118],
    ],
    [
      [184, 152],
      [170, 152],
    ],
    [
      [91, 186],
      [91, 221],
    ],
    [
      [170, 255],
      [184, 255],
    ],
    [
      [261, 289],
      [261, 324],
    ],
    [
      [339, 255],
      [346, 255],
      [346, 52],
      [339, 52],
    ],
  ],
};
