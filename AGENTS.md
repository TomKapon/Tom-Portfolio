<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Repository workflow

Follow [CONTRIBUTING.md](CONTRIBUTING.md) as the authoritative Git policy and [.github/PIPELINE.md](.github/PIPELINE.md) for CI and security checks. Run preflight before editing. Inspect the fetched protected refs, worktree, and matching branches and PRs. Stop ordinary work when `development` lacks production history or when the authorized branch or revision is unclear.

Start new work from current `origin/development` using the documented names. Reuse authorized branches and PRs. Verify the staged diff and validation results. Commit and push only on the authorized topic. Keep published history and unrelated working changes. Before integration, verify the exact approved head, current base and ancestry, required checks, open alerts, review threads, conflicts, and Branch Policy. Request explicit authorization for changes to an approved head, an integration or release, production deployment, settings, destructive branch operations, or a history rewrite. Documentation grants no operational permission.

After any authorized release merge, verify that the current production tip is present in development and follow the approved synchronization process if needed. Propose cleanup only after checking reachability, content, current refs, active PRs, and all local worktrees.
