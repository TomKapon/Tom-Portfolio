import Link from "next/link";
import { TextLink } from "./editorial";
import { profile } from "../content/profile";

export function SiteHeader() {
  return (
    <header id="top" className="site-header">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="shell site-nav">
        <Link href="/" className="wordmark" aria-label="TK. Tom Kapon home">
          <span className="wordmark-mark" aria-hidden="true" />
          <span aria-hidden="true">TK.</span>
        </Link>
        <nav aria-label="Primary">
          <Link href="/projects" prefetch={false}>
            Work
          </Link>
          <Link
            href="/projects/infrastructure-security-homelab"
            prefetch={false}
          >
            Homelab
          </Link>
          <Link href="/about" prefetch={false}>
            About
          </Link>
          <TextLink href={profile.github}>GitHub</TextLink>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer id="contact" className="site-footer">
      <div className="shell footer-content" id="source">
        <p>
          I document the systems I run and the checks that go into this site.
        </p>
        <nav className="footer-links" aria-label="Footer">
          <TextLink href="/projects">Work</TextLink>
          <TextLink href={profile.repository}>Portfolio source</TextLink>
          <TextLink href={profile.github}>GitHub profile</TextLink>
          <TextLink href="#top">Back to top</TextLink>
        </nav>
      </div>
    </footer>
  );
}
