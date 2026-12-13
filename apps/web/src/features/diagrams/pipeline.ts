import { flowStep, horizontalBox as box } from "./model";
import type { Diagram, DiagramLayout, Edge, Entity } from "./model";
import workflows from "./workflows.generated.json";

const gate = workflows.validation["validation-gate"];
const labels: Record<string, string> = {
  "format:check": "Formatting",
  lint: "ESLint",
  typecheck: "TypeScript",
  "test:unit": "Unit",
  "test:component": "Component",
  "test:integration": "Integration",
  "test:coverage": "Coverage gate",
  "test:coverage:expanded": "Expanded report",
  build: "Production bundles",
};

export const validationJobs = gate.needs.map((key) => {
  if (key === "quality" || key === "tests" || key === "build") {
    return workflows.validation[key].commands.map(
      (command) => labels[command] ?? command,
    );
  }
  throw new Error(`No label mapping for validation job ${key}.`);
});

const jobDescription = (jobs: readonly string[]) => jobs.join(" · ");
const jobs: Record<string, Entity> = {
  quality: {
    label: "Code quality",
    kind: "check",
    detail: jobDescription(validationJobs[0] ?? []),
  },
  tests: {
    label: "Test suites",
    kind: "terminal",
    detail: jobDescription(validationJobs[1] ?? []),
  },
  build: {
    label: "Build",
    kind: "server",
    detail: jobDescription(validationJobs[2] ?? []),
  },
};
const gateEdges: Edge[] = gate.needs.map((id) => ({
  from: id,
  to: "validation",
}));

export const pipeline: Diagram = {
  title: "Portfolio delivery pipeline",
  description:
    "Pull requests trigger separate validation, browser, security, CodeQL and dependency review workflows. Quality, tests and build run independently inside validation, each installing frozen dependencies. The validation gate waits for all three. Vercel preview deployment and verification use a separately triggered manual workflow. The manual production workflow independently reruns validation, security, CodeQL and browser checks on main before deployment.",
  entities: {
    pull: {
      label: "GitHub PR",
      kind: "commit",
      detail: "Pull request to development or main.",
    },
    install: {
      label: "Frozen install",
      kind: "database",
      detail: "Each workspace job installs from the committed lockfile.",
    },
    ...jobs,
    validation: {
      label: "Validation gate",
      kind: "check",
      detail: "Requires code quality, tests and build to pass.",
    },
    browser: {
      label: "Browser gate",
      kind: "monitor",
      detail:
        "Browser compatibility, accessibility, visual regression, smoke, Lighthouse and passive security checks.",
    },
    security: {
      label: "Security gate",
      kind: "firewall",
      detail:
        "Workflow lint, secret scanning, Semgrep, dependency audits, SBOM and OSV.",
    },
    preview: {
      label: "Preview verification",
      subtitle: "Manual workflow",
      kind: "cloud",
      detail:
        "A manually triggered workflow deploys both preview applications and checks the deployed routes and responses.",
    },
    production: {
      label: "Manual production",
      subtitle: "Reruns required checks",
      kind: "cloud",
      detail: `The workflow waits for ${workflows.production.release.needs.join(", ")} and uses the production environment.`,
    },
  },
  flows: [
    {
      label: "Example pull request run",
      steps: [
        flowStep(
          "A pull request to development or main starts validation, browser, security, CodeQL and dependency review separately.",
          ["pull", "install"],
          ["pull", "browser"],
          ["pull", "security"],
        ),
        flowStep(
          "Quality, tests and build each install the locked workspace and run independently.",
          ["install", "quality"],
          ["install", "tests"],
          ["install", "build"],
        ),
        flowStep(
          "The Validation gate waits for quality, tests and build. Preview is a separate manual action. Production runs on main after its own validation, browser, security and CodeQL jobs.",
          ["quality", "validation"],
          ["tests", "validation"],
          ["build", "validation"],
        ),
      ],
    },
  ],
  edges: [
    { from: "pull", to: "install" },
    { from: "install", to: "quality" },
    { from: "install", to: "tests" },
    { from: "install", to: "build" },
    ...gateEdges,
    { from: "pull", to: "browser" },
    { from: "pull", to: "security" },
  ],
};

export const pipelineWide: DiagramLayout = {
  boundaries: [
    { ...box(893, 5, 214, 263), label: "MANUAL WORKFLOWS", tone: "external" },
  ],
  width: 1120,
  height: 279,
  nodes: {
    pull: box(22, 98, 150),
    install: box(221, 98, 164),
    quality: box(449, 22, 175),
    tests: box(449, 98, 175),
    build: box(449, 174, 175),
    validation: box(691, 98, 176),
    browser: box(221, 207, 164),
    security: box(691, 207, 176),
    preview: box(907, 40, 189),
    production: box(907, 161, 189),
  },
  routes: [
    [
      [172, 127],
      [221, 127],
    ],
    [
      [385, 127],
      [413, 127],
      [413, 51],
      [449, 51],
    ],
    [
      [385, 127],
      [449, 127],
    ],
    [
      [385, 127],
      [413, 127],
      [413, 203],
      [449, 203],
    ],
    [
      [624, 51],
      [657, 51],
      [657, 127],
      [691, 127],
    ],
    [
      [624, 127],
      [691, 127],
    ],
    [
      [624, 203],
      [657, 203],
      [657, 127],
      [691, 127],
    ],
    [
      [98, 156],
      [98, 236],
      [221, 236],
    ],
    [
      [79, 156],
      [79, 272],
      [779, 272],
      [779, 265],
    ],
  ],
};

export const pipelineNarrow: DiagramLayout = {
  boundaries: [
    { ...box(8, 400, 336, 187), label: "MANUAL WORKFLOWS", tone: "external" },
  ],
  width: 352,
  height: 597,
  nodes: {
    pull: box(18, 20, 150, 53),
    install: box(184, 20, 150, 53),
    quality: box(184, 107, 150, 53),
    tests: box(184, 180, 150, 53),
    build: box(184, 253, 150, 53),
    validation: box(70, 342, 211, 54),
    browser: box(18, 107, 143, 53),
    security: box(18, 180, 143, 53),
    preview: box(18, 434, 316, 53),
    production: box(18, 513, 316, 53),
  },
  routes: [
    [
      [168, 46],
      [184, 46],
    ],
    [
      [259, 73],
      [259, 107],
    ],
    [
      [334, 46],
      [344, 46],
      [344, 206],
      [334, 206],
    ],
    [
      [334, 46],
      [344, 46],
      [344, 279],
      [334, 279],
    ],
    [
      [184, 132],
      [173, 132],
      [173, 342],
    ],
    [
      [184, 206],
      [173, 206],
      [173, 342],
    ],
    [
      [184, 279],
      [173, 279],
      [173, 342],
    ],
    [
      [68, 73],
      [68, 107],
    ],
    [
      [18, 46],
      [8, 46],
      [8, 206],
      [18, 206],
    ],
  ],
};
