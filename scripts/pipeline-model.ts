import { parse } from "yaml";

type WorkflowJob = {
  needs?: string | string[];
  steps?: { run?: string; uses?: string }[];
  uses?: string;
};

export function summarizeWorkflow(
  source: string,
  requiredJobs: readonly string[],
) {
  const document: { jobs?: Record<string, WorkflowJob> } = parse(source);
  return Object.fromEntries(
    requiredJobs.map((id) => {
      const job = document.jobs?.[id];
      if (!job) throw new Error(`Workflow is missing job ${id}.`);
      return [
        id,
        {
          needs:
            typeof job.needs === "string" ? [job.needs] : (job.needs ?? []),
          commands: (job.steps ?? []).flatMap((step) => {
            const command = step.run?.match(/^pnpm run ([\w:-]+)$/)?.[1];
            return command ? [command] : [];
          }),
          workspace: (job.steps ?? []).some(
            (step) => step.uses === "./.github/actions/setup-workspace",
          ),
        },
      ];
    }),
  );
}
