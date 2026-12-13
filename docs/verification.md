# Verification and security controls

The GitHub contract and inherited workflows remain authoritative. [Portfolio CI/CD contract](../.github/PIPELINE.md)

## Coverage scopes

- `pnpm run test:coverage` still gates each metric at 80% on the original eight files plus the navigation helper extracted from the controls. This historical gate is not an application-wide percentage.
- `pnpm run test:coverage:expanded` measures app and shared TypeScript under `src` plus all top-level TypeScript scripts, including unexecuted entry points. It excludes test files and generated build products. The second report under `coverage/expanded` uses the audit denominator as source files evolve. Contact is part of web. Release and Preview are part of scripts. Command failures fail CI. Percentages here are diagnostic.
- CI separately prints Node's native coverage of governance modules executed in its test process. Local hooks and Git command adapters also run in fixture subprocesses. That coverage is incomplete, including for `hooks.mjs` and `local-policy.mjs`. Browser processes, CLI helpers written in JavaScript, shell, workflow YAML, configuration and images are outside Vitest. Browser checks, actionlint, the workflow snapshot and command runs provide separate evidence.
- Review line and branch deltas by area on each PR. Prioritize provider error and timeout paths, the web runtime verifier and component interactions. Add per-area floors after stable measurements on several changes, then ratchet toward the existing 80% target. Keep the original gate throughout.

## Browser and runtime

- Playwright covers Chromium, Firefox and WebKit. Axe checks named routes and selected diagram states.
- Visual baselines run through the digest-pinned Playwright Ubuntu image with reduced motion and bundled fonts. To review an intended layout change, run `pnpm test:visual --update-snapshots=changed` after building and inspect the actual PNG diff before committing it.
- LHCI runs three mobile lab audits per page with Chrome DevTools applying network and CPU throttling during each load. It writes filesystem reports and asserts medians for score, LCP, CLS and total blocking time. Total blocking time is a lab diagnostic. [Lighthouse throttling modes](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md)
- ZAP runs the pinned baseline scanner against the two loopback applications. The baseline uses a spider and passive rules. There is no active scan. WARN, FAIL and tool errors fail the job. Rule 10049 reports expected cache classifications as informational, including deliberately non-storable nonce-bearing HTML and immutable fingerprinted assets. CSP errors and missing MIME-sniffing or frame-protection headers remain failures.
- The SBOM uses the pinned official CycloneDX JavaScript library to serialize the pnpm v9 lock graph. It includes workspace projects, development tools and platform-specific optional dependencies. Workspace entries use only manifest versions. Missing versions are omitted. Identify a build by its workflow revision and artifact. Generation checks the serialized names, versions, component references and dependency edges against the resolved model. The footprint differs from the packages loaded in each deployment.

## Supply chain and publication review

The inherited gate runs actionlint, Gitleaks, Semgrep, pnpm audit and OSV. The pipeline uploads coverage, browser results and the SBOM as artifacts. Reports stay out of version control. pnpm blocks exotic transitive sources, applies a release cooldown, and checks for provenance downgrades. The Vercel CLI and Lighthouse toolchain use versions whose dependency graph passes those checks. Review the scoped overrides against upstream releases and both vulnerability scans when updating tooling.

The seven-day pnpm cooldown has no exceptions. The tar and cross-spawn overrides constrain resolved versions. The Vercel Sandbox command is outside the portfolio’s deployment workflow, so its flagged `sandbox` dependency is removed from the install graph.

The production build scans public source, fixtures, server output, assets, maps and compiled code for contact and inventory markers. New PNG text or EXIF metadata and SVG metadata require review. Playwright disables capture of Git metadata and diffs in uploaded reports. Its runtime checks read HTML, React server payloads, linked JavaScript, and the API catalogue for every project. Review images visually and inspect metadata before publication. These pattern checks cannot recognize every sensitive statement, encoded payload or image.

The public content uses role-based workload names, public service brands and audit totals. The raw audit, configuration, identifiers and internal addresses do not belong in public content, source maps, diagrams, fixtures or reports. Review contributions for this boundary before publication.

Local runs and preview smoke checks do not prove that GitHub rulesets, CodeQL gating, secret detection or Vercel environment protections are enabled. The account settings in the pipeline contract must be checked separately.
