# Architecture decisions

## Separate Next.js and Express projects

The web app serves portfolio content, diagrams and metadata. Express serves a small, read-only catalogue for clients that benefit from JSON. The shared workspace package keeps the project identity, slugs and summary consistent without introducing a network dependency, data store or account system.

Vercel’s Next.js and Express framework integrations allow each application to build, deploy and roll back independently. The trade-off is non-atomic production promotion. The web site has no runtime dependency on the API, and changes to `/v1` should remain backward-compatible.

## Portfolio registration, DNS and hosting

The domain map records the configuration shown in screenshots supplied on 4 December 2026, together with Tom’s confirmation that the unused Route 53 hosted zone was deleted. Domain registration, authoritative DNS and application hosting have separate roles:

| Role                     | Recorded configuration                                                                                                                                                 |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Domain registration      | AWS Route 53 Domains manages `kapon-myportfolio.com`; registration is `ACTIVE`.                                                                                        |
| Nameserver delegation    | The registration delegates to `coco.ns.cloudflare.com` and `martin.ns.cloudflare.com`.                                                                                 |
| Authoritative DNS        | Cloudflare hosts the domain’s DNS records. There is no Route 53 hosted zone in use.                                                                                    |
| Apex record              | One Cloudflare `A` record for `kapon-myportfolio.com` targets `216.198.79.1`, with proxy status **Proxied** and TTL **Auto**.                                          |
| Application hosting      | Vercel project `tom-portfolio` serves production revision `3fbd960da454fac01bd718dab44299bb593b84ef` at `https://tom-portfolio-tau.vercel.app` in this recorded state. |
| Custom-domain attachment | The apex is intentionally not attached to the Vercel project yet. Tom will attach it when the site is ready.                                                           |

The registrar records the DNS delegation; it is not a hop in an HTTP request. Cloudflare’s proxied record makes its network the web entry point for the apex, while `216.198.79.1` is the configured origin target. Public DNS answers for a proxied record can therefore contain Cloudflare addresses rather than that target. Vercel’s project-domain attachment is a separate step from creating the DNS record, so the current working portfolio URL remains the `vercel.app` address.

This map describes the externally hosted portfolio. The homelab’s OPNsense, Traefik and cloudflared publishing paths remain a separate system; the portfolio map does not imply that its traffic traverses the home network.

Provider references: [AWS domain nameserver delegation](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/domain-name-servers-glue-records.html), [Cloudflare proxy status](https://developers.cloudflare.com/dns/proxy-status/) and [Vercel project-domain configuration](https://vercel.com/docs/domains/working-with-domains/add-a-domain).

## Request-time CSP with local content

The site uses Next.js Proxy to generate a CSP nonce for each HTML request. The framework receives the policy on the incoming headers and applies the nonce to scripts. This requires server-rendered HTML. It also lets the site avoid inline script exemptions and keep its content and diagrams free of request-time external data. Next.js still prerenders metadata files where possible and caches fingerprinted assets.

The API supports a narrower CSP because its responses are JSON. Both services apply cross-origin isolation and MIME sniffing controls. The public asset loading policy stays on the web origin.

## Rendered and interactive diagrams

Typed models keep connections and their evidence status independent from coordinates. Coordinates are authored separately for mobile where reducing a desktop diagram would make labels unreadable. Orthogonal routes and the underlying graph are checked together. The detailed topology offers a keyboard-operable SVG, native modal, selected-node details and a text transcript.

The guest and service inventory retains its 3 December 2026 snapshot date. The deleted Route 53 hosted zone was removed from the homelab diagrams. The portfolio’s registrar, DNS and hosting roles are documented separately above; the newer domain information does not change the recorded status of the remaining homelab network paths.

Shared controls coordinate all illustrative flows. A compact current-step panel sits above the full diagram and keeps the original endpoints and relationship evidence. The caption and highlighted path share one animation clock. Each step stays visible for eight seconds, and flows repeat in their authored order while at least 95% of the panel is visible. The pause button and hidden-tab handling suspend that clock. Overlaid captions reserve room for the longest explanation without exposing hidden captions to assistive technology. Reduced-motion users can read all steps in the transcript. Inventory links center and focus the selected machine in the complete topology.

## Evidence and test boundaries

Vitest covers geometry, content, metadata, workflow extraction, release URL validation and React behavior. Supertest covers Express response contracts and error handling. Playwright runs the production apps, with separate cross-browser, accessibility and deterministic visual suites. Lighthouse mobile checks are lab measurements. They do not establish real-user INP or performance.

The geometry tests check that nodes fit their authored canvas and that orthogonal routes reach the correct endpoint boxes. Browser interaction tests cover keyboard selection, Escape and focus restoration when an expanded diagram closes. Normal-motion tests check moving markers while the page stays still, automatic sequence looping, synchronized captions, pause/resume and offscreen behavior. Visual baselines run with reduced motion to check layout separately. These checks cover the tested revision and scenarios; they are not evidence that every interaction or network isolation rule has been verified.
