# Architecture decisions

## Separate Next.js and Express projects

The web app serves portfolio content, diagrams and metadata. Express serves a small, read-only catalogue for clients that benefit from JSON. The shared workspace package keeps the project identity, slugs and summary consistent without introducing a network dependency, data store or account system.

Vercel’s Next.js and Express framework integrations allow each application to build, deploy and roll back independently. The trade-off is non-atomic production promotion. The web site has no runtime dependency on the API, and changes to `/v1` should remain backward-compatible.

## Request-time CSP with local content

The site uses Next.js Proxy to generate a CSP nonce for each HTML request. The framework receives the policy on the incoming headers and applies the nonce to scripts. This requires server-rendered HTML. It also lets the site avoid inline script exemptions and keep its content and diagrams free of request-time external data. Next.js still prerenders metadata files where possible and caches fingerprinted assets.

The API supports a narrower CSP because its responses are JSON. Both services apply cross-origin isolation and MIME sniffing controls. The public asset loading policy stays on the web origin.

## Rendered and interactive diagrams

Typed models keep connections and their evidence status independent from coordinates. Coordinates are authored separately for mobile where reducing a desktop diagram would make labels unreadable. Orthogonal routes and the underlying graph are checked together. The detailed topology offers a keyboard-operable SVG, native modal, selected-node details and a text transcript.

The guest and service inventory retains its 3 December 2026 snapshot date. On 4 December, Tom confirmed that the unused Route 53 hosted zone had been deleted, so its external-service nodes and conceptual DNS relationship were removed. This update does not establish a registrar transfer or change the evidence status of the remaining network paths.

Shared controls coordinate all illustrative flows. A compact current-step panel sits above the full diagram and keeps the original endpoints and relationship evidence. The caption and highlighted path share one animation clock. Each step stays visible for eight seconds, and flows repeat in their authored order while at least 95% of the panel is visible. The pause button and hidden-tab handling suspend that clock. Overlaid captions reserve room for the longest explanation without exposing hidden captions to assistive technology. Reduced-motion users can read all steps in the transcript. Inventory links center and focus the selected machine in the complete topology.

## Evidence and test boundaries

Vitest covers geometry, content, metadata, workflow extraction, release URL validation and React behavior. Supertest covers Express response contracts and error handling. Playwright runs the production apps, with separate cross-browser, accessibility and deterministic visual suites. Lighthouse mobile checks are lab measurements. They do not establish real-user INP or performance.

The geometry tests check that nodes fit their authored canvas and that orthogonal routes reach the correct endpoint boxes. Browser interaction tests cover keyboard selection, Escape and focus restoration when an expanded diagram closes. Normal-motion tests check moving markers while the page stays still, automatic sequence looping, synchronized captions, pause/resume and offscreen behavior. Visual baselines run with reduced motion to check layout separately. These checks cover the tested revision and scenarios; they are not evidence that every interaction or network isolation rule has been verified.
