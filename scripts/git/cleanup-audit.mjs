import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import {
  git,
  isAncestor,
  isSha,
  protectedBranches,
  requirePolicy,
} from "./branch-policy.mjs";

export function classifyBranch({
  name,
  hasOpenPull,
  ancestorOfMain,
  ancestorOfDevelopment,
  patchEquivalent,
}) {
  if (protectedBranches.includes(name)) return "permanent";
  if (hasOpenPull) return "active";
  if (ancestorOfMain || ancestorOfDevelopment) return "reachable-candidate";
  return patchEquivalent
    ? "review-equivalent-history"
    : "preserve-and-investigate";
}

function audit(path) {
  const pulls = JSON.parse(readFileSync(path, "utf8"));
  requirePolicy(
    Array.isArray(pulls) &&
      pulls.every(
        (pr) =>
          Number.isSafeInteger(pr?.number) &&
          ["open", "closed"].includes(pr.state) &&
          typeof pr.head === "string" &&
          isSha(pr.head_sha),
      ),
    "Supply the complete pull request inventory in the documented format.",
  );
  const main = git("rev-parse", "--verify", "refs/remotes/origin/main");
  const development = git(
    "rev-parse",
    "--verify",
    "refs/remotes/origin/development",
  );
  const refs = git(
    "for-each-ref",
    "--format=%(refname)%09%(objectname)",
    "refs/remotes/origin",
  );
  const report = refs
    .split("\n")
    .map((line) => {
      const [ref, head] = line.split("\t");
      const name = ref.slice("refs/remotes/origin/".length);
      if (name === "HEAD") return null;
      const against = (baseline) =>
        git("rev-list", "--left-right", "--count", `${baseline}...${head}`)
          .split(/\s+/)
          .map(Number);
      const ancestorOfMain = isAncestor(head, main);
      const ancestorOfDevelopment = isAncestor(head, development);
      const associated = pulls.filter((pr) => pr.head === name);
      const hasOpenPull = associated.some((pr) => pr.state === "open");
      const patches = git("cherry", main, head).split("\n").filter(Boolean);
      const patchEquivalent =
        patches.length > 0 && patches.every((entry) => entry.startsWith("- "));
      return {
        name,
        head,
        protected: protectedBranches.includes(name),
        mainBehindAhead: against(main),
        developmentBehindAhead: against(development),
        pulls: associated.map(({ number, state, head_sha }) => ({
          number,
          state,
          head: head_sha,
        })),
        uniqueCommits: git(
          "log",
          "--format=%H %s",
          head,
          "--not",
          main,
          development,
        )
          .split("\n")
          .filter(Boolean),
        filesFromMainMergeBase: git(
          "diff",
          "--name-status",
          `${main}...${head}`,
        )
          .split("\n")
          .filter(Boolean),
        mainPatchComparison: patches,
        recommendation: classifyBranch({
          name,
          hasOpenPull,
          ancestorOfMain,
          ancestorOfDevelopment,
          patchEquivalent,
        }),
      };
    })
    .filter(Boolean);
  console.log(JSON.stringify(report, null, 2));
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    audit(process.argv[2]);
  } catch {
    console.error(
      "Cleanup audit could not verify the inventory or ancestry. Preserve the affected branches.",
    );
    process.exitCode = 1;
  }
}
