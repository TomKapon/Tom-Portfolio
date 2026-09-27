import type { Metadata } from "next";
import Link from "next/link";
import { Navigation, ThemeToggle } from "@/components/navigation";
import { profile } from "@/content/portfolio";
import { siteOrigin } from "@/lib/metadata";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: siteOrigin() ?? null,
  title: {
    default: "Tom Kapon | Software & Platform Engineering",
    template: "%s | Tom Kapon",
  },
  description:
    "Tom Kapon — experienced software developer specializing further in platform and cloud infrastructure. U.S. citizen based in Switzerland, targeting Dallas–Fort Worth.",
  authors: [{ name: "Tom Kapon" }],
};

const themeScript = `(function(){try{var t=localStorage.getItem('portfolio-theme');if(t==='dark'||t==='light')document.documentElement.dataset.theme=t;}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <header className="site-header wrap">
          <Link className="brand" href="/" aria-label="Tom Kapon home">
            <span className="brand-mark" aria-hidden="true">
              tk<span>.</span>
            </span>
            <span>Tom Kapon</span>
          </Link>
          <div className="header-controls">
            <Navigation />
            <ThemeToggle />
          </div>
        </header>
        <main id="main-content" tabIndex={-1}>
          {children}
        </main>
        <footer className="site-footer wrap">
          <Link href="/" className="footer-name">
            Tom Kapon<span className="muted"> / Software & infrastructure</span>
          </Link>
          <div>
            <a href={profile.githubUrl}>GitHub ↗</a>
            <span className="muted">Built with intent.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
