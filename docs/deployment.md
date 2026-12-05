# Deployment and rollback

## Domain configuration and activation

Screenshots supplied on 4 December 2026 show `kapon-myportfolio.com` registered with AWS Route 53 Domains and marked `ACTIVE`. Its delegated nameservers are `coco.ns.cloudflare.com` and `martin.ns.cloudflare.com`, making Cloudflare the authoritative DNS provider. Tom confirmed that the unused Route 53 hosted zone was deleted; registration remains managed in Route 53 Domains.

Cloudflare has DNS-only `A` records for the apex and `www`, plus the dedicated Resend sending records. Vercel verifies both web domains and redirects the apex to `https://www.kapon-myportfolio.com` with a 308 response. Keep the project attachment and registrar delegation in place during releases. Portfolio hosting is separate from the homelab’s Cloudflare Tunnel and reverse proxy.

The sending subdomain `mail.kapon-myportfolio.com` is verified in Resend. Its `_dmarc.mail` TXT record currently publishes `v=DMARC1; p=none;` as a monitoring stage. Check alignment and legitimate mail before moving to an enforcement policy; the parent domain needs a separate mail-use decision.

The web project's firewall has a `POST /contact` rate rule with a fixed 10-minute, 10-request window keyed by IP. Its over-limit action is **Log**, so it currently observes potential abuse without blocking visitors. Review aggregate traffic and shared-network false positives before changing the over-limit action to 429. The application also retains its per-instance five-per-hour counter, body limit, honeypot and Resend idempotency key.

Reference: [adding a domain to a Vercel project](https://vercel.com/docs/domains/working-with-domains/add-a-domain). The division of registrar, DNS and hosting roles is documented in [Architecture decisions](architecture.md#portfolio-registration-dns-and-hosting).

## Preview configuration

Use two Vercel projects for this repository, with root directories `apps/web` and `apps/api`. Use the Next.js framework for web and the Express framework for API. Allow workspace sources outside each configured root and use Node 24. Verify the frozen pnpm workspace build and the automatic Vercel environment variables in both projects. The web app generates canonical and sitemap URLs from `https://www.kapon-myportfolio.com`, matching the domain that Vercel serves. Any Production `SITE_URL` override must resolve to that same bare HTTPS origin.

In the GitHub `Preview` environment, configure variables `VERCEL_ORG_ID`, `VERCEL_WEB_PROJECT_ID` and `VERCEL_API_PROJECT_ID` and a `VERCEL_PREVIEW_TOKEN` that can deploy to the two linked projects. Scope the environment to trusted branches. If deployment protection is enabled, set the project-specific automation bypass values in `VERCEL_WEB_PREVIEW_BYPASS` and `VERCEL_API_PREVIEW_BYPASS`. Keep release credentials in the separate production environment.

Once **Preview deployment verification** is registered on the GitHub default branch, dispatch it on a trusted branch. Both Vercel projects need a ready production deployment in their history because Vercel can classify a project's first deployment as production even when the CLI requests Preview. Any production bootstrap requires separate approval. [Vercel first-deployment behavior](https://github.com/vercel/vercel-plugin/blob/main/commands/deploy.md)

The workflow checks the project roots, builds both applications, uploads the checked-out commit, and runs HTTPS smoke checks against the resulting ready Preview URLs. Checks cover routes, headers, crawl controls, canonical metadata, public assets, the API contract, and custom 404 behavior. Bypass headers are scoped to their own Vercel origins. The verifier checks redirect responses directly.

## Production release

Apply the repository security settings and branch rules in the pipeline contract after confirming the check names. The root Vercel configuration disables automatic Git deployments for legacy projects pointed at the repository root. Each application’s Vercel configuration requests no Git deployment from `main`, but both projects still built the 5 December merge automatically. The effective control is that **Auto-assign Custom Production Domains is disabled on both projects**: Git-triggered Production builds may be staged, but they do not change the public aliases.

Record the currently serving deployment ID for each production project and verify the existing public URL before starting a release. The manual workflow reruns validation, security, CodeQL and browser checks on `main`, stages both Production deployments with `--skip-domain`, then promotes the API, checks its public health endpoint and promotes the web application. It requires a Production environment restricted to `main`. No merge to `main` alone should change the public aliases. The promotion order assumes that the new API remains backward-compatible with the old web application.

The 5 December 2026 readback showed web deployment `dpl_ZoTSMnFVGWaHoTpwE9oz3tFagwux` and API deployment `dpl_3cyNxP9jUQw1dRAxXi8LhYBa6C2U` still serving their public aliases after auto-assignment was disabled. These are dated rollback candidates, not permanent current IDs.

If a release fails, use Vercel to roll the affected project back to its recorded prior deployment. If the web app fails after API promotion, restore the web deployment and verify API compatibility. Restore the prior API too if that compatibility check fails. Recheck the public URL and API health before closing the release.

## Recorded release evidence

The [production run on 4 December 2026](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47401706038) passed all 17 jobs and deployed revision `3fbd960da454fac01bd718dab44299bb593b84ef` to the web and API projects. It includes the automatic diagram loops and synchronized captions. This is a completed release example, not a claim about the status of later revisions. [Workflow at that revision](https://github.com/TomKapon/Tom-Portfolio/blob/3fbd960da454fac01bd718dab44299bb593b84ef/.github/workflows/release.yml).

Earlier draft PR evidence checked revision `2f922df19d881c6d92902d43791d14f61609e487` on the same date. These historical runs predate the automatic-loop release:

- [Validation](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648305)
- [Browser and runtime](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648727)
- [Security](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648951)
- [CodeQL](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648660)
- [Dependency review](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648336)
