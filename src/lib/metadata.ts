import type { Metadata } from "next";

export function siteOrigin(): URL | undefined {
  const value = process.env.SITE_URL;
  if (!value) return undefined;
  const url = new URL(value);
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  ) {
    throw new Error(
      "SITE_URL must be a public HTTPS origin without a path, credentials, query or fragment.",
    );
  }
  return url;
}

export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  const origin = siteOrigin();
  return {
    title,
    description,
    ...(origin ? { alternates: { canonical: new URL(path, origin) } } : {}),
    openGraph: {
      title: `${title} | Tom Kapon`,
      description,
      type: "website",
      siteName: "Tom Kapon",
      locale: "en_US",
      ...(origin ? { url: new URL(path, origin) } : {}),
    },
    twitter: { card: "summary", title: `${title} | Tom Kapon`, description },
  };
}
