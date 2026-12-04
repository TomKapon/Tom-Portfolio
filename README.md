# Tom Kapon’s technology portfolio

This portfolio documents my software development and IT support background, the Linux infrastructure I run and the engineering practices I use to verify changes.

## Applications

- `apps/web` is the Next.js App Router site. App Router Server Components read local, versioned content. The homelab explorer is a small client component.
- `apps/api` is a standalone Express application. It exposes a read-only project catalogue and a health endpoint.
- `packages/content` owns the public project records used by both applications. Both applications compile the catalogue to JavaScript for deployment, while development and tests use the typed source.

The site does not require the API to render. Deploy the two applications as independent Vercel projects within this repository. [Architecture decisions](docs/architecture.md)

## Local development

Use the exact Node and pnpm versions in `.nvmrc` and `package.json`. Install with pnpm’s frozen lockfile. The web server listens on port 3000, and the API uses loopback port 4000.

```bash
nvm use
pnpm install --frozen-lockfile
pnpm dev
```

The web app uses the existing public HTTPS origin for canonical metadata. Set `SITE_URL` only if the public origin changes. The Express local launcher uses `API_PORT` when provided. Vercel detects the exported Express application and manages the listener. No credentials are required for local development.

## Catalogue API

| Method    | Route                                  | Response                                                         |
| --------- | -------------------------------------- | ---------------------------------------------------------------- |
| GET, HEAD | `/`                                    | Service discovery                                                |
| GET, HEAD | `/health`                              | Health of this service                                           |
| GET, HEAD | `/v1/projects`                         | Public catalogue                                                 |
| GET, HEAD | `/v1/projects?category=infrastructure` | Catalogue filtered by `infrastructure`, `software` or `learning` |
| GET, HEAD | `/v1/projects/:slug`                   | Single public project                                            |

Validated project responses can be cached. Errors use a stable JSON envelope with an error code and safe message. Browser cross-origin access is disabled, and the API accepts no request body.

## Verification

| Command                                                          | Checks                                                                           |
| ---------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `pnpm format:check`, `pnpm lint`, `pnpm typecheck`               | Formatting, ESLint, workflow diagram drift and TypeScript                        |
| `pnpm test:unit`, `pnpm test:component`, `pnpm test:integration` | Content, graph geometry, React behavior and HTTP contracts                       |
| `pnpm test:coverage`                                             | Vitest coverage with 80% minimums for selected logic                             |
| `pnpm build`                                                     | Production Next.js and standalone Express builds                                 |
| `pnpm test:e2e`, `pnpm test:a11y`                                | Playwright across Chromium, Firefox and WebKit, plus Chromium axe checks         |
| `pnpm test:visual`                                               | Desktop, tablet and mobile screenshot comparisons in a digest-pinned Linux image |
| `pnpm start:ci`                                                  | Run both built applications on loopback                                          |
| `pnpm test:smoke`, `pnpm test:performance`, `pnpm test:dast`     | Checks against the running builds                                                |
| `pnpm sbom`                                                      | CycloneDX inventory of the resolved pnpm dependency graph                        |

Build before running browser or runtime tests. Install the Playwright browser runtimes with `pnpm exec playwright install --with-deps chromium firefox webkit`. Docker is needed for visual tests and the passive ZAP baseline. Run browser jobs separately from `start:ci` because they manage their own servers. [Testing and security controls](docs/verification.md)

## Content and diagrams

Edit biographies in `apps/web/src/content/profile.ts`, project summaries in the shared content package, and case-study narrative in `apps/web/src/content/case-studies.ts`. The research type is available for reviewed notes when material is ready for publication.

The SVG diagrams use typed entities and connections with separately authored layout coordinates. For workflow edits, run `pnpm pipeline:generate` and review the resulting graph and labels together. The homelab figures use the public inventory from 3 December 2026 and distinguish verified, conceptual and historical relationships. Do not copy raw audit evidence into the repository.

## Deployment

The existing CI/CD contract governs both application projects and production approval. The preview workflow runs independently against Vercel’s preview environment. Production requires reviewed repository settings, a protected release environment and explicit approval. [Pipeline contract](.github/PIPELINE.md) · [Deployment and rollback](docs/deployment.md)

The public contact link is GitHub. The published portfolio and supplied materials did not establish working personal email, LinkedIn or résumé URLs.
