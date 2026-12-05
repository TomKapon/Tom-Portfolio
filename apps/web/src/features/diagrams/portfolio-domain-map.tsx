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
        AWS Route 53 Domains manages the domain registration. Cloudflare
        provides authoritative DNS and proxies web requests to Vercel, which
        hosts the portfolio.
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
            <dt>A record</dt>
            <dd>
              <code>{domainConfiguration.hostname}</code>
              <span>
                Points to <code>{domainConfiguration.address}</code>
              </span>
            </dd>
          </div>
          <div>
            <dt>Proxy and TTL</dt>
            <dd>
              {domainConfiguration.proxyStatus} · {domainConfiguration.ttl} TTL
            </dd>
          </div>
        </dl>
      </details>
    </section>
  );
}
