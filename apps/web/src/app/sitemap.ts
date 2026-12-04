import type { MetadataRoute } from "next";
import { projects } from "@portfolio/content";
import { siteOrigin } from "../lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/about",
    "/projects",
    ...projects.map(({ slug }) => `/projects/${slug}`),
  ].map((path) => ({ url: new URL(path, siteOrigin()).href }));
}
