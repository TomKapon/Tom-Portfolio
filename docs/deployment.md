# Deployment and rollback

## Domain configuration and activation

Screenshots supplied on 4 December 2026 show `kapon-myportfolio.com` registered with AWS Route 53 Domains and marked `ACTIVE`. Its delegated nameservers are `coco.ns.cloudflare.com` and `martin.ns.cloudflare.com`, making Cloudflare the authoritative DNS provider. Tom confirmed that the unused Route 53 hosted zone was deleted; registration remains managed in Route 53 Domains.

The supplied Cloudflare configuration contains one apex record:

| Type | Name                    | Target         | Proxy status | TTL  |
| ---- | ----------------------- | -------------- | ------------ | ---- |
| `A`  | `kapon-myportfolio.com` | `216.198.79.1` | Proxied      | Auto |

The recorded Vercel production project is `tom-portfolio`, serving revision `3fbd960da454fac01bd718dab44299bb593b84ef` at `https://tom-portfolio-tau.vercel.app`. The custom apex is intentionally not attached to the project yet. This is a staged domain configuration, not a completed custom-domain launch. The `vercel.app` URL remains the canonical origin until that launch.

Tom will attach the apex when the site is ready. At that point, use the exact project-specific configuration shown by Vercel, verify the custom hostname and HTTPS response, and update the canonical origin only after the domain serves the intended release. The recorded Cloudflare target above documents the supplied configuration; it should not be substituted for Vercel’s instructions at activation time. Keep portfolio domain work separate from the homelab’s Cloudflare Tunnel and reverse-proxy configuration.

Reference: [adding a domain to a Vercel project](https://vercel.com/docs/domains/working-with-domains/add-a-domain). The division of registrar, DNS and hosting roles is documented in [Architecture decisions](architecture.md#portfolio-registration-dns-and-hosting).

## Preview configuration

Use two Vercel projects for this repository, with root directories `apps/web` and `apps/api`. Use the Next.js framework for web and the Express framework for API. Allow workspace sources outside each configured root and use Node 24. Verify the frozen pnpm workspace build and the automatic Vercel environment variables in both projects. The current public canonical origin is `https://tom-portfolio-tau.vercel.app`.

In the GitHub `Preview` environment, configure variables `VERCEL_ORG_ID`, `VERCEL_WEB_PROJECT_ID` and `VERCEL_API_PROJECT_ID` and a `VERCEL_PREVIEW_TOKEN` that can deploy to the two linked projects. Scope the environment to trusted branches. If deployment protection is enabled, set the project-specific automation bypass values in `VERCEL_WEB_PREVIEW_BYPASS` and `VERCEL_API_PREVIEW_BYPASS`. Keep release credentials in the separate production environment.

Once **Preview deployment verification** is registered on the GitHub default branch, dispatch it on a trusted branch. Both Vercel projects need a ready production deployment in their history because Vercel can classify a project's first deployment as production even when the CLI requests Preview. Any production bootstrap requires separate approval. [Vercel first-deployment behavior](https://github.com/vercel/vercel-plugin/blob/main/commands/deploy.md)

The workflow checks the project roots, builds both applications, uploads the checked-out commit, and runs HTTPS smoke checks against the resulting ready Preview URLs. Checks cover routes, headers, crawl controls, canonical metadata, public assets, the API contract, and custom 404 behavior. Bypass headers are scoped to their own Vercel origins. The verifier checks redirect responses directly.

## Production release

Apply the repository security settings and branch rules in the pipeline contract after confirming the check names. The root Vercel configuration disables automatic Git deployments for legacy projects pointed at the repository root. Each application’s Vercel configuration disables Git deployments from main when that app is the project root. Review the live project’s settings before switching its root or attaching its domain.

Record the currently serving deployment ID for each production project and verify the existing public URL before starting a release. The existing manual workflow deploys the API before the web site after repeating the required checks. This order assumes that the new API remains backward-compatible.

If a release fails, use Vercel to roll the affected project back to its recorded prior deployment. If the web app fails after API promotion, restore the web deployment and verify API compatibility. Restore the prior API too if that compatibility check fails. Recheck the public URL and API health before closing the release.

## Recorded release evidence

The [production run on 4 December 2026](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47401706038) passed all 17 jobs and deployed revision `3fbd960da454fac01bd718dab44299bb593b84ef` to the web and API projects. It includes the automatic diagram loops and synchronized captions. This is a completed release example, not a claim about the status of later revisions. [Workflow at that revision](https://github.com/TomKapon/Tom-Portfolio/blob/3fbd960da454fac01bd718dab44299bb593b84ef/.github/workflows/release.yml).

Earlier draft PR evidence checked revision `2f922df19d881c6d92902d43791d14f61609e487` on the same date. These historical runs predate the automatic-loop release:

- [Validation](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648305)
- [Browser and runtime](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648727)
- [Security](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648951)
- [CodeQL](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648660)
- [Dependency review](https://github.com/TomKapon/Tom-Portfolio/actions/runs/47346648336)
