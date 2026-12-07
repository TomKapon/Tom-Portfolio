# Portfolio CI/CD contract

The pipeline is intentionally installed before the application. Application jobs fail on a missing manifest or lockfile; no placeholder test may exit successfully. Follow [CONTRIBUTING.md](../CONTRIBUTING.md) for branch direction, integration, release and synchronization. This document is the implementation contract for the new Next.js and Express workspace.

## Required workspace interface

Commit .nvmrc, package.json with exact packageManager (pnpm), pnpm-lock.yaml and pnpm-workspace.yaml. Pin runtime-compatible stable dependencies. At the root provide working scripts: format:check, lint, typecheck, test:unit, test:component, test:integration, test:coverage, build, test:e2e, test:visual, test:a11y, start:ci, test:smoke, test:performance, test:dast and sbom. Tests must fail on errors; never use --passWithNoTests. Use Vitest with meaningful coverage thresholds, Testing Library, Supertest, Playwright, axe, Lighthouse CI, OWASP ZAP baseline (local targets only) and a pinned CycloneDX generator appropriate to pnpm. Commit visual baselines produced in the same Linux browser environment. Provide test-results and playwright-report, coverage directories and reports/lighthouse, reports/zap and reports/sbom. Keep reports sanitized; never include private homelab data.

start:ci must run production builds of both apps on loopback ports 3000 and 4000 with API /health; runtime checks must not access external systems or production. Playwright tests should manage server lifecycle and disable motion for snapshots. DAST must fail according to reviewed alert policy, not swallow errors. Configure Lighthouse assertions and SBOM output; no fabricated results. Include the Vercel CLI as a locked workspace dev dependency.

## Checks and limitations

PRs and branch pushes run CI, browser/runtime, security and CodeQL; dependency review runs on PRs. Weekly security/CodeQL run from the default branch. Gitleaks scans reachable history with redaction. Semgrep registry rules are maintained upstream and may change. pnpm audit blocks high/critical; OSV blocks detected vulnerabilities. Investigate findings and document justified, time-limited exceptions; no blanket ignores. CodeQL analysis success alone is not a gate on findings: configure GitHub code-scanning merge protection after first analysis. Dependency review relies on GitHub dependency graph. Dependabot update configuration does not enable repository settings by itself.

## Manual repository and release configuration

Enable dependency graph, Dependabot alerts and security updates, secret scanning, push protection, and code-scanning merge protection in GitHub. Configure rulesets for main and development only after real runs establish check names: require PRs and Validation gate, Security gate, Browser gate and Dependency review, and code-scanning protection. Do not require another reviewer for this solo repository unless one is available. Block force pushes and deletion. Do not bypass failed checks.

The manual Production release workflow reruns checks on main before using an environment named production. Create that environment with protection rules where supported. Configure environment secret VERCEL_TOKEN and variables VERCEL_ORG_ID, VERCEL_WEB_PROJECT_ID, VERCEL_API_PROJECT_ID. Use two linked Vercel projects with verified root directories in the monorepo. Confirm Vercel CLI behavior and project settings against previews before invoking production. Disable or gate automatic production deployments in Vercel; otherwise the manual workflow is not the sole release path. A two-project release is not atomic; verify API compatibility and document rollback before first release. Configure preview deployments and verify them separately. Never put release credentials into PR jobs.

No production deployment should be attempted until the application and environment are configured and all checks have passed.
