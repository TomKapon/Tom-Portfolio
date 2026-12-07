# Contributing to the portfolio

`main` is the approved release source. `development` is the integration branch. Both are permanent. Create a temporary branch only for a defined task.

1. **Preflight.** Run `node scripts/git/local-policy.mjs preflight` and inspect its branch and worktree output. It fetches remote branches without pruning. Verify `origin/main` is an ancestor of `origin/development`, and check `gh pr list --state open` for related work. Stop ordinary development if the protected history is inconsistent. Preserve all unrelated changes and avoid an automatic reset, rebase or merge.
2. **Branch.** Reuse the working branch for an existing PR. Start new work from the current `origin/development` on `feat/<description>`, `fix/<description>`, `security/<description>`, `chore/<description>` or `docs/<description>`. Use lowercase words separated by hyphens. Verify the branch contains the baseline before editing. Reserve `sync/<description>` for explicitly approved history repair.
3. **Implement and validate.** Keep changes within the task. Run the checks in the [pipeline contract](.github/PIPELINE.md), plus the tests for what changed. Read the complete staged diff before committing and check for unrelated changes and credentials.
4. **Commit.** Commit on the authorized topic branch and use a descriptive message. Preserve published history unless the maintainer explicitly authorizes a rewrite. Preserve worktree changes that belong to another task.
5. **Push.** Fetch and verify the remote tip and destination. Send the current topic to its matching ref on `origin`. Stop if the remote has changed or the branch lacks the current integration baseline. Never push directly to `main` or `development`. Never force-push or delete either permanent branch. Force pushes or deletions of temporary branches require separate explicit approval.
6. **Open a PR.** Target `development` for ordinary work. Reuse the existing PR if one exists. Describe the change, verification and risks, and confirm the source, destination and ancestry.
7. **Integrate.** Verify the exact approved head and current base. Confirm all required CI checks, current security alerts, unresolved review threads, merge conflicts, and the current `Branch Policy advisory` result separately. Obtain human approval for that revision. Use a regular merge commit so Git preserves both parents. A head change requires renewed approval.
8. **Release.** Open a dedicated `development` → `main` PR after confirming `main` is an ancestor of `development`. Recheck release and security requirements and obtain approval for the merge. Production deployment requires a separate authorization and follows the [deployment runbook](docs/deployment.md).
9. **Synchronize.** After the release, compare both protected tips. Open an approved `main` → `development` PR when `main` contains the development tip. If the branches diverge, use an approved `sync/` topic containing the exact, conflict-free two-parent merge of the two current tips. Stop and obtain a separate plan if a conflict requires a human resolution. Verify the resulting ancestry before ordinary integration resumes.
10. **Clean up.** After approval, delete a finished topic only after checking its live tip, open PRs, reachability and content. Prune remote-tracking refs after approved remote deletion. Use `git branch -d` for verified merged local topics after checking all worktrees. Keep branches with unmerged commits, unresolved patch equivalence or active work. Close superseded PRs only after recording where their changes landed or obtaining a decision to abandon them.

### Legacy branches

Keep existing legacy sources and PRs intact until their current work is reviewed. Finish a specifically authorized recovery under the controls in force at the time. For ongoing work that needs a compliant name, get approval for one replacement, preserve its history and staged changes, and link its replacement PR before retiring the old one. A branch name or PR label grants no policy exemption.

### Local hooks

Use Git 2.38 or later and the Node 24 version in the pipeline. Run the commands from the repository root on macOS, Linux, or Git Bash with Node on `PATH`.

```sh
node scripts/git/hooks.mjs install
node scripts/git/local-policy.mjs preflight
node --test --test-isolation=none scripts/git/*.test.mjs
node scripts/git/hooks.mjs uninstall
```

Installation writes copies of the two versioned wrappers to Git's default hook directory. It first checks for `core.hooksPath` and existing pre-commit or pre-push hooks. If either is present, keep that configuration and manually chain the applicable command in your existing hook, preserving the pre-push arguments and stdin.

```sh
node scripts/git/local-policy.mjs commit
node scripts/git/local-policy.mjs push "$@"
```

Uninstallation removes matching wrappers only. Each hook reads the current checkout's policy script, so use a checkout that contains it. These are local safeguards and can be bypassed. GitHub remains the authority for protected refs. The advisory Branch Policy audit and rollout conditions are in the [governance proposal](docs/governance.md).
