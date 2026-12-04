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
        provides authoritative DNS and is configured to proxy web traffic to
        Vercel, which hosts the portfolio.
      </p>
      <DiagramFigure
        diagram={portfolioDomain}
        layout={portfolioDomainWide}
        mobile={portfolioDomainNarrow}
        note={domainConfiguration.hostname}
      />
      <p className="domain-launch-note">
        <strong>Custom domain:</strong> I’ll connect{" "}
        {domainConfiguration.hostname} to this portfolio when the site is ready
        to launch.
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
