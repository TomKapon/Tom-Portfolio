import Link from "next/link";
import { ArrowUp, ArrowUpRight, GitBranch } from "lucide-react";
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
          <Link href="/about" prefetch={false}>
            About
          </Link>
          <Link href="/#contact" prefetch={false}>
            Contact
          </Link>
        </nav>
        <a className="button button--quiet nav-github" href={profile.github}>
          GitHub <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer id="contact" className="site-footer">
      <div className="shell">
        <div className="contact-content">
          <div>
            <p className="eyebrow">Contact</p>
            <h2>
              Let’s talk
              <br className="footer-break" /> technology.
            </h2>
            <p>
              I’m interested in work and conversations around Linux,
              infrastructure and cybersecurity. You can find my projects and
              ongoing work on GitHub.
            </p>
          </div>
          <a className="contact-link" href={profile.github}>
            <GitBranch size={20} aria-hidden="true" /> GitHub{" "}
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        </div>
        <div className="footer-line">
          <span>TK. / Tom Kapon</span>
          <a href="#top">
            Back to top <ArrowUp size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
