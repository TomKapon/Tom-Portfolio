import Link from "next/link";
import { TextLink } from "./editorial";
import { ContactForm } from "./contact-form";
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
          <Link href="/#contact" prefetch={false}>
            Contact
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
        <div className="contact-intro">
          <h2>Contact me</h2>
          <p>
            For cybersecurity roles and technical collaborations, send me a
            message.
          </p>
        </div>
        <ContactForm />
        <nav className="footer-links" aria-label="Footer">
          <TextLink href="/#contact">Contact me</TextLink>
          <TextLink href="/projects">Work</TextLink>
          <TextLink href={profile.repository}>Portfolio source</TextLink>
          <TextLink href={profile.github}>GitHub profile</TextLink>
          <TextLink href="#top">Back to top</TextLink>
        </nav>
      </div>
    </footer>
  );
}
