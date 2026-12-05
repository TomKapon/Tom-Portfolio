import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "../components/site-chrome";
import { siteDescription } from "../content/portfolio-copy";
import { profile } from "../content/profile";
import { pageMetadata, personStructuredData, siteOrigin } from "../lib/seo";
import "../styles/globals.css";
import "../styles/diagrams.css";

const display = localFont({
  src: "../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2",
  variable: "--font-display",
  weight: "300 700",
  display: "swap",
});
const body = localFont({
  src: "../../node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "100 900",
  display: "swap",
  preload: false,
});
const mono = localFont({
  src: "../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2",
  variable: "--font-mono",
  weight: "500",
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#0b0d10",
  colorScheme: "dark",
};
export const metadata: Metadata = {
  metadataBase: siteOrigin(),
  ...pageMetadata(profile.name, siteDescription, "/"),
};

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html
      lang="en"
      className={`${display.variable} ${body.variable} ${mono.variable}`}
    >
      <body>
        <script type="application/ld+json" nonce={nonce}>
          {JSON.stringify(personStructuredData()).replace(/</g, "\\u003c")}
        </script>
        <SiteHeader />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
