# Tom Kapon · Software & infrastructure

A recruiter-focused professional portfolio for an experienced software developer specializing further in platform engineering and cloud infrastructure. Stage 1 establishes the application, visual system, honest content model and reproducible validation. It does not deploy infrastructure or project demos.

## Technology decisions

- **Next.js 16 / App Router, React and strict TypeScript.** Pages use Server Components; only navigation and the theme control need client JavaScript. Project pages are generated from local content at build time.
- **Tailwind CSS 4 and semantic CSS tokens.** A restrained neutral/teal palette supports light and dark themes, responsive layouts, visible keyboard focus and reduced motion. System fonts eliminate external font requests and build-time font downloads.
- **Node.js 24 LTS and npm.** Exact dependency versions and `package-lock.json` provide repeatable installs. No backend service, database, authentication or tracking.
- **ESLint and Vitest.** Small content/rendering tests protect truthful statuses, optional links, unknown routes and metadata. No browser runtime is required for CI.

ESLint is pinned to 9.39.5 because Next.js 16.3.6 bundles React/import/accessibility plugins whose declared peers and runtime APIs do not yet support ESLint 10. npm marks ESLint 9 deprecated; revisit this development-only pin when those plugins support ESLint 10. No lint rules are disabled to work around that incompatibility. Prettier keeps source formatting consistent.

Stable versions were checked against the official [Next.js installation guide](https://nextjs.org/docs/app/getting-started/installation) and [Node release schedule](https://nodejs.org/en/about/previous-releases). Installed patch versions are recorded in `package.json` and the lockfile.

## Local setup

```sh
nvm install
nvm use
npm ci
npm run dev
```

Open <http://localhost:3000>. `nvm` is optional; any current Node 24 LTS installation works. No environment variables or credentials are needed for local use. To disable Next.js CLI telemetry locally, set `NEXT_TELEMETRY_DISABLED=1`; CI already does so. The portfolio contains no visitor analytics.

## Commands

| Command                | Purpose                                                       |
| ---------------------- | ------------------------------------------------------------- |
| `npm run dev`          | Local development with live reload                            |
| `npm run lint`         | ESLint, failing on warnings                                   |
| `npm run typecheck`    | Generate Next.js route types, then strict TypeScript checking |
| `npm test`             | Run the Vitest suite once                                     |
| `npm run test:watch`   | Interactive test development                                  |
| `npm run build`        | Production build and static page generation                   |
| `npm start`            | Serve an existing production build                            |
| `npm run validate`     | Lint, typecheck, tests, production build                      |
| `npm run format`       | Format source and documentation                               |
| `npm run format:check` | Check formatting without changes                              |

GitHub Actions runs `npm ci`, linting, type-checking, tests and the production build on pull requests and pushes to `main`, with read-only repository permissions. No deployment step is included.

## Content structure

```text
src/
  app/                    Pages, layout, metadata routes, favicon, global styles
    projects/[slug]/      Reusable project detail route
  components/             Navigation, theme control, shared sections and UI
  content/portfolio.ts    Profile, projects, capabilities, credentials and evidence
  lib/metadata.ts         Shared SEO and origin handling
tests/content.test.tsx    Content and rendered-output regression tests
```

All personal content lives in `src/content/portfolio.ts`. Homepage and About narrative copy lives in their page components. No MDX compiler or CMS is needed for this small structured collection.

### Add a project

Append a `Project` to `projects` in `src/content/portfolio.ts`. Use a unique lowercase hyphenated `slug`, a title, summary, category, truthful status, problem, role, technologies and current-functionality notes. The project automatically receives a listing and `/projects/your-slug` page. The homepage displays the first project.

Optional fields include `architecture`, `plannedFunctionality`, `highlights`, `lessonsLearned`, `repositoryUrl`, `demoUrl` and `documentationUrl`. Omit unknown values. Empty optional sections and missing URL actions do not render. External URLs use HTTPS; tests reject placeholder hostnames in published data. State explicitly when an architecture or capability is planned rather than implemented.

### Add a certification

Append a `Certification` with `name`, `issuer`, `status` and `detail`. Supported states are `Earned`, `In progress` and `Planned`. Only add `earnedOn` or a verified `credentialUrl` when appropriate. Planned certifications are grouped under an expandable future-plans section. RHCSA / EX200 is currently preparation, not an earned qualification. Updating verified credential status also requires updating the corresponding factual regression test.

### Experience and open-source contributions

`experience` and `contributions` are intentionally empty. Their sections are omitted until real records exist. Experience entries require actual employer, role, period and description. Contributions require the project, a factual summary, contribution type and a direct evidence URL. A GitHub profile by itself is not claimed as a contribution.

### Résumé, contact and project links

- Place an approved PDF under `public/` and set `profile.resumeUrl` to its root-relative path (for example `/tom-kapon-resume.pdf`), or use a verified HTTPS URL. A test checks the existence of a local résumé. With no value, the résumé action is hidden.
- Add `profile.email` only when a real public contact address has been approved. With no address, there is no contact form or invented email. GitHub remains the available public profile link.
- Add source, demo and documentation URLs to each project only when verified. The current lab intentionally has no project-specific outbound links.

### SEO and deployment configuration

Page titles, descriptions and Open Graph/Twitter text metadata work without a deployment domain. No stock or generated social image is used. Set `SITE_URL` to the final public HTTPS origin before a deployment build (see `.env.example`). This enables canonical URLs and populated sitemap entries. An unset origin intentionally produces an empty sitemap rather than publishing a fabricated or localhost domain. Robots metadata points to the sitemap only when an origin is configured. Invalid origins fail validation/build.

Theme follows the operating system on first visit. A manual toggle persists the choice locally, with a small initial script avoiding a theme flash; storage failure does not break the control. Navigation supports keyboard access and Escape to close the mobile menu. Motion respects `prefers-reduced-motion`.

## Stage 1 boundaries and real information still needed

Implemented: homepage, project index and dynamic details, About, capabilities, certification states, contribution/experience models, optional résumé/contact links, custom 404, responsive navigation, themes, metadata and CI.

Still needed before a full public launch: an approved résumé, preferred public contact method, verified employment history, lab repository/documentation and specific implemented features, any actual contribution evidence, and the final public domain. None of these are fabricated or required for the application to run.

No license has been added. No content publication, Git commit, deployment, cloud resources or executable infrastructure labs are part of Stage 1.

## Future stages

Recommended Stage 2: turn Platform Incident Lab into a verifiable case study with a real repository, documented implemented behavior, architecture and debugging decisions, and reproducible tests. Then add an approved résumé/contact method and choose a hosting/domain strategy. Demo deployment and infrastructure provisioning remain separate explicitly scoped work.
