import Link from "next/link";
import { ArrowUp, ArrowUpRight, GitBranch } from "lucide-react";
import { PrimaryLink } from "./editorial";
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
          <Link href="/#source" prefetch={false}>
            Source
          </Link>
        </nav>
        <a
          className="button button--quiet nav-github"
          href={profile.repository}
        >
          Repository <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer id="contact" className="site-footer">
      <div className="shell">
        <div className="contact-content" id="source">
          <div>
            <p className="eyebrow">PROJECTS &amp; SOURCE</p>
            <h2>The work behind this portfolio.</h2>
            <p>
              I’m using this site to document the infrastructure I run and the
              checks around changes to its code. The case studies explain the
              lab, the DNS problem I worked through and the pipeline used to
              test and build the site.
            </p>
          </div>
          <div className="source-links">
            <PrimaryLink href="/projects">Read the case studies</PrimaryLink>
            <a className="contact-link" href={profile.repository}>
              <GitBranch size={20} aria-hidden="true" /> View the repository
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="footer-line">
          <a href={profile.github}>GitHub profile</a>
          <a href="#top">
            Back to top <ArrowUp size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
