# Verification and security controls

The GitHub contract and inherited workflows remain authoritative. [Portfolio CI/CD contract](../.github/PIPELINE.md)

## Browser and runtime

- Playwright covers Chromium, Firefox and WebKit. Axe checks named routes and selected diagram states.
- Visual baselines run through the digest-pinned Playwright Ubuntu image with reduced motion and bundled fonts. To review an intended layout change, run `pnpm test:visual --update-snapshots=changed` after building and inspect the actual PNG diff before committing it.
- LHCI runs three mobile lab audits per page with Chrome DevTools applying network and CPU throttling during each load. It writes filesystem reports and asserts medians for score, LCP, CLS and total blocking time. Total blocking time is a lab diagnostic. [Lighthouse throttling modes](https://github.com/GoogleChrome/lighthouse/blob/main/docs/throttling.md)
- ZAP runs the pinned baseline scanner against the two loopback applications. The baseline uses a spider and passive rules. There is no active scan. WARN, FAIL and tool errors fail the job. Rule 10049 reports expected cache classifications as informational, including deliberately non-storable nonce-bearing HTML and immutable fingerprinted assets. CSP errors and missing MIME-sniffing or frame-protection headers remain failures.
- The SBOM uses the pinned official CycloneDX JavaScript library to serialize the pnpm v9 lock graph. It includes workspace projects, development tools and platform-specific optional dependencies. The footprint differs from the packages loaded in each deployment.

## Supply chain and publication review

The inherited gate runs actionlint, Gitleaks, Semgrep, pnpm audit and OSV. The pipeline uploads coverage, browser results and the SBOM as artifacts. Reports stay out of version control. pnpm blocks exotic transitive sources, applies a release cooldown, and checks for provenance downgrades. The Vercel CLI and Lighthouse toolchain use versions whose dependency graph passes those checks. Review the scoped overrides against upstream releases and both vulnerability scans when updating tooling.

The seven-day pnpm cooldown has exact temporary exceptions for the first patched tar and cross-spawn releases. The workspace lists the time each exception can be removed. The Vercel Sandbox command is outside the portfolio’s deployment workflow, so its flagged `sandbox` dependency is removed from the install graph.

The public content uses role-based workload names, public service brands and audit totals. The raw audit, configuration, identifiers and internal addresses do not belong in public content, source maps, diagrams, fixtures or reports. Review contributions for this boundary before publication.

Local runs and preview smoke checks do not prove that GitHub rulesets, CodeQL gating, secret detection or Vercel environment protections are enabled. The account settings in the pipeline contract must be checked separately.
