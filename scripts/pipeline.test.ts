import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { summarizeWorkflow } from "./pipeline-model.ts";

it("preserves actual parallel lanes and resolves each gate prerequisite", () => {
  const workflow = readFileSync(
    new URL("../.github/workflows/ci.yml", import.meta.url),
    "utf8",
  );
  const graph = summarizeWorkflow(workflow, [
    "quality",
    "tests",
    "build",
    "validation-gate",
  ]);
  expect(graph.quality).toMatchObject({
    needs: [],
    commands: ["format:check", "lint", "typecheck"],
    workspace: true,
  });
  expect(graph.tests.commands).toContain("test:coverage");
  expect(graph["validation-gate"].needs).toEqual(["quality", "tests", "build"]);
});

it("normalizes a single prerequisite and fails when a job disappears", () => {
  expect(
    summarizeWorkflow("jobs:\n  test:\n    needs: build", ["test"]).test.needs,
  ).toEqual(["build"]);
  expect(() => summarizeWorkflow("jobs: {}", ["missing"])).toThrow("missing");
});
