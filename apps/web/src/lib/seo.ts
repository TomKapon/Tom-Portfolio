import type { Metadata } from "next";
import { profile } from "../content/profile";

export function siteOrigin(value = process.env.SITE_URL ?? profile.origin) {
  const origin = new URL(value);
  if (
    origin.protocol !== "https:" ||
    origin.username ||
    origin.password ||
    origin.pathname !== "/" ||
    origin.search ||
    origin.hash
  ) {
    throw new Error("SITE_URL must be a bare HTTPS origin.");
  }
  return origin;
}

export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  const fullTitle =
    path === "/"
      ? "Tom Kapon — Software, Infrastructure & Cybersecurity"
      : `${title} | Tom Kapon`;
  return {
    title: fullTitle,
    description,
    alternates: { canonical: new URL(path, siteOrigin()) },
    openGraph: {
      title: fullTitle,
      description,
      type: "website",
      siteName: profile.name,
      url: new URL(path, siteOrigin()),
      images: ["/opengraph-image"],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: ["/opengraph-image"],
    },
  };
}

export function personStructuredData() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: siteOrigin().href,
    sameAs: [profile.github],
  };
}
