import { DiagramFigure } from "./diagram-figure";
import {
  domainConfiguration,
  portfolioDomain,
  portfolioDomainNarrow,
  portfolioDomainWide,
} from "./portfolio-domain";

export function PortfolioDomainMap() {
  return (
    <section
      className="case-diagram domain-map"
      id="domain-hosting"
      aria-labelledby="domain-hosting-title"
    >
      <h2 id="domain-hosting-title">Domain and hosting</h2>
      <p className="domain-introduction">
        AWS Route 53 Domains manages the domain registration. Cloudflare answers
        DNS queries. Both names resolve to Vercel, which hosts the site at www
        and redirects the apex with HTTP 308.
      </p>
      <DiagramFigure
        diagram={portfolioDomain}
        layout={portfolioDomainWide}
        mobile={portfolioDomainNarrow}
        note={domainConfiguration.hostname}
      />
      <p className="domain-attachment-note">
        <strong>Custom domain connected.</strong> {domainConfiguration.hostname}{" "}
        is verified on Vercel and serves the portfolio over HTTPS.
      </p>
      <details className="domain-records">
        <summary>View DNS configuration</summary>
        <dl>
          <div>
            <dt>Cloudflare nameservers</dt>
            <dd>
              {domainConfiguration.nameservers.map((nameserver) => (
                <code key={nameserver}>{nameserver}</code>
              ))}
            </dd>
          </div>
          <div>
            <dt>A answers</dt>
            <dd>
              <code>{domainConfiguration.apex}</code>
              <code>{domainConfiguration.hostname}</code>
              <span>
                Resolve to <code>{domainConfiguration.address}</code>
              </span>
            </dd>
          </div>
          <div>
            <dt>DNS-only routing</dt>
            <dd>
              Inferred from DNS answers and Vercel domain settings on{" "}
              {domainConfiguration.checked}.
            </dd>
          </div>
        </dl>
      </details>
    </section>
  );
}
