import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "unit",
          include: [
            "apps/web/tests/**/*.test.ts",
            "packages/**/*.test.ts",
            "scripts/**/*.test.ts",
          ],
        },
      },
      {
        test: {
          name: "component",
          environment: "jsdom",
          include: ["apps/web/tests/**/*.test.tsx"],
        },
      },
      { test: { name: "api", include: ["apps/api/tests/**/*.test.ts"] } },
    ],
    coverage: {
      include: [
        "apps/api/src/{index,schemas}.ts",
        "apps/web/src/features/diagrams/{model,diagram-controls}.tsx",
        "apps/web/src/features/diagrams/{model,flow-focus,guest-links}.ts",
        "apps/web/src/lib/seo.ts",
        "packages/content/src/projects.ts",
        "scripts/pipeline-model.ts",
      ],
      thresholds: { lines: 80, functions: 80, statements: 80, branches: 80 },
      reporter: ["text", "html", "lcov"],
    },
  },
});
