# Deployment and rollback

## Domain configuration and activation

Screenshots supplied on 4 December 2026 show `kapon-myportfolio.com` registered with AWS Route 53 Domains and marked `ACTIVE`. Its delegated nameservers are `coco.ns.cloudflare.com` and `martin.ns.cloudflare.com`, making Cloudflare the authoritative DNS provider. Tom confirmed that the unused Route 53 hosted zone was deleted; registration remains managed in Route 53 Domains.

The 13 December 2026 [DNS and provider review](architecture.md#portfolio-registration-dns-and-hosting) supports DNS-only routing for the apex and `www`. Keep sending records separate. Vercel verifies both web domains and redirects the apex to `https://www.kapon-myportfolio.com` with a 308 response. Keep the project attachment and registrar delegation in place during releases. Portfolio hosting is separate from the homelab’s Cloudflare Tunnel and reverse proxy.

The sending subdomain `mail.kapon-myportfolio.com` is verified in Resend. Its `_dmarc.mail` TXT record currently publishes `v=DMARC1; p=none;` as a monitoring stage. Check alignment and legitimate mail before moving to an enforcement policy; the parent domain needs a separate mail-use decision.

A read-only check on 13 December 2026 confirmed that the web project has a `POST /contact` rate rule with a fixed 10-minute, 10-request window keyed by IP. Its over-limit action is **Log**, so it currently observes potential abuse without blocking visitors. Review aggregate traffic and shared-network false positives before changing the over-limit action to 429. The application also retains its per-instance five-per-hour counter, body limit, honeypot and Resend idempotency key.

Before enabling contact, provision `CONTACT_TO_EMAIL` as a dedicated revocable forwarding alias on the web server alongside `RESEND_API_KEY` and `CONTACT_FROM_EMAIL`. Never use a public environment prefix. Use independent test settings on Preview or leave delivery disabled. Missing configuration returns 503 without charging the attempt budget. Five provider attempts, including provider failures, exhaust a one-hour per-instance window. A 429 includes `Retry-After`. Multiple instances and restarts give independent budgets. A honeypot and origin check cannot prevent scripted clients. Review aggregate results and separately approve an enforced edge or shared limit before relying on global throttling.

The proxy must preserve the original public Host, terminate TLS, overwrite client address headers and block direct origin access. The route compares Origin with Host and the configured www origin or the exact Vercel Preview deployment or branch URL. It ignores forwarded host and scheme, and uses [Vercel's client address header](https://vercel.com/docs/headers/request-headers) on Vercel. Submit directly to www. Local development also accepts matching loopback HTTP authorities.

See [adding a domain to a Vercel project](https://vercel.com/docs/domains/working-with-domains/add-a-domain). The division of registrar, DNS and hosting roles is documented in [Architecture decisions](architecture.md#portfolio-registration-dns-and-hosting).

## Preview configuration

Use two Vercel projects for this repository, with root directories `apps/web` and `apps/api`. Use the Next.js framework for web and the Express framework for API. Allow workspace sources outside each configured root and use Node 24. Verify the frozen pnpm workspace build and the automatic Vercel environment variables in both projects. The web app generates canonical and sitemap URLs from `https://www.kapon-myportfolio.com`, matching the domain that Vercel serves. Any Production `SITE_URL` override must resolve to that same bare HTTPS origin.

In the GitHub `Preview` environment, configure variables `VERCEL_ORG_ID`, `VERCEL_WEB_PROJECT_ID` and `VERCEL_API_PROJECT_ID` and a `VERCEL_PREVIEW_TOKEN` that can deploy to the two linked projects. Scope the environment to trusted branches. If deployment protection is enabled, set the project-specific automation bypass values in `VERCEL_WEB_PREVIEW_BYPASS` and `VERCEL_API_PREVIEW_BYPASS`. Keep release credentials in the separate production environment.

Once **Preview deployment verification** is registered on the GitHub default branch, dispatch it on a trusted branch. Both Vercel projects need a ready production deployment in their history because Vercel can classify a project's first deployment as production even when the CLI requests Preview. Any production bootstrap requires separate approval. [Vercel first-deployment behavior](https://github.com/vercel/vercel-plugin/blob/main/commands/deploy.md)

The workflow checks the project roots, builds both applications, uploads the checked-out commit, and runs HTTPS smoke checks against the resulting ready Preview URLs. Checks cover routes, headers, crawl controls, canonical metadata, public assets, the API contract, and custom 404 behavior. Bypass headers are scoped to their own Vercel origins. The verifier checks redirect responses directly.

## Production release

Coordinate one operator and freeze external promotions, aliases, automatic assignment and configuration changes for the full release and recovery window. The workflow checks the current main tip before staging and promotion. It rechecks the public API catalogue, both project settings and both immutable deployment identities before promoting web, then verifies the final pair around the public smoke check. Each provider read and write is independent. A change can still land between checks or immediately afterwards. Keep the journal and stop on unexpected drift. Restore web first, then API, only while the aliases match recorded deployments. Recovery remains independent of the current main tip. Rehearse interrupted promotion and restoration on separate non-production projects before authorizing release.

Apply the repository security settings and branch rules in the pipeline contract after confirming the check names. The root Vercel configuration disables automatic Git deployments for legacy projects pointed at the repository root. Each application’s Vercel configuration requests no Git deployment from `main`, but both projects still built the 5 December merge automatically. The effective control is that **Auto-assign Custom Production Domains is disabled on both projects**: Git-triggered Production builds may be staged, but they do not change the public aliases.

The **Production release** workflow runs only by manual dispatch on `main`. It reruns validation, security, CodeQL and browser checks before accessing the GitHub `production` environment. That environment must be restricted to `main` and provide `VERCEL_ORG_ID`, `VERCEL_API_PROJECT_ID`, `VERCEL_WEB_PROJECT_ID` and a scoped `VERCEL_TOKEN`. Staged runtime checks also require project-specific `VERCEL_API_RELEASE_BYPASS` and `VERCEL_WEB_RELEASE_BYPASS` secrets. Those headers are sent only to the verified immutable deployment URL for the matching project, with redirects disabled. Public checks use ordinary requests.

1. Read both public aliases and record their deployment IDs and immutable revisions. Verify the intended team, project roots, framework, production targets and apex redirect. Stop if there is already a split release, an alias operation is pending, or automatic domain assignment is enabled.
2. Stage both deployments from an archive of the checked-out workflow SHA using the locked Vercel CLI and `--prod --skip-domain`. Verify the deployment IDs, project membership, release SHA metadata, target and READY state against Vercel. Check that both public aliases still point at the recorded deployments.
3. Check the existing and staged API health, catalogue, category filters, detail routes and error contract. The web app reads the shared catalogue package directly. Require the staged API to retain the old slugs and category memberships and to match the catalogue built into the new frontend. Check existing and staged web routes, canonical metadata, sitemap, security headers and presence of the contact form using read-only requests.
4. Upload the non-secret release journal as `production-journal-<attempt>` before any promotion. Re-read both public aliases, promote the API, and check its public revision, health, contract and project setting. Promote the web deployment only after those checks. Verify public web routes, canonical URLs, redirect, headers and contact form, then confirm both public deployment IDs and revisions again.

The two promotions are separate operations. A temporary old-web/new-API combination can serve while the workflow progresses. Before authorizing production use, verify on non-production projects that Vercel promotion keeps automatic domain assignment disabled. Vercel documents that promotion after instant rollback can restore auto-assignment, and a reported promotion issue also describes this setting changing. The workflow checks the setting after each promotion and treats drift as a failure. It does not patch project settings. If the check fails, follow the recovery procedure before any other release. See [Vercel rollback behavior](https://vercel.com/docs/instant-rollback#undo-a-rollback) and [Vercel CLI issue 15095](https://github.com/vercel/vercel/issues/15095).

### Recover a failed or interrupted release

- If staging, compatibility verification or journal upload fails, the workflow does not promote either deployment. Check the public aliases if Vercel activity indicates an unexpected change. A staged deployment can remain available at its protected immutable URL.
- After a promotion failure, failed public check or ordinary cancellation, the workflow attempts to reconcile both aliases with the journal. It uses Vercel Instant Rollback only when an alias points at this attempt's staged deployment. It restores the web first and verifies its alias before restoring the API. Then it verifies both public revisions, routes, API contracts and auto-assignment settings. The initiating release run still shows the original failure or cancellation.
- A force cancellation, runner loss or provider timeout can interrupt recovery or leave a Vercel operation pending. Wait for the originating run to finish and check the Vercel promotion and rollback status in both projects. Once operations have settled, open **Actions → Production release → Run workflow** on `main`, enter the failed or cancelled run ID as `recovery_run_id` and its journal attempt number as `recovery_run_attempt`. Recovery shares the release concurrency group and uses that attempt's journal. It does not deploy another build.
- If recovery reports an unexpected alias, pending Vercel operation, failed rollback, missing journal or configuration drift, investigate both projects before retrying. If the web alias cannot be restored to its prior deployment, recovery keeps the API in place to avoid pairing the new web with the old API. Inspect the per-project status and recorded deployment IDs, then reconcile the aliases with an authorized operator. Treat recovery as incomplete until both public IDs, runtime checks and project settings are verified. Journals are retained for 30 days while GitHub and Vercel retain the relevant records.

The 5 December 2026 readback showed web deployment `dpl_ZoTSMnFVGWaHoTpwE9oz3tFagwux` and API deployment `dpl_3cyNxP9jUQw1dRAxXi8LhYBa6C2U` serving their public aliases. Use the journal from the actual release attempt for recovery.

## Recorded release evidence

The [production run on 4 December 2026](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47401706038) passed all 17 jobs and deployed revision `3fbd960da454fac01bd718dab44299bb593b84ef` to the web and API projects. It includes the automatic diagram loops and synchronized captions. This is a completed release example, not a claim about the status of later revisions. [Workflow at that revision](https://github.com/TomKapon/Tom-Portfolio/blob/3fbd960da454fac01bd718dab44299bb593b84ef/.github/workflows/release.yml).

Earlier draft PR evidence checked revision `2f922df19d881c6d92902d43791d14f61609e487` on the same date. These historical runs predate the automatic-loop release:

- [Validation](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648305)
- [Browser and runtime](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648727)
- [Security](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648951)
- [CodeQL](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648660)
- [Dependency review](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648336)
