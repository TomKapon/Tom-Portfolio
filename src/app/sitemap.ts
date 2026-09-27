import type { MetadataRoute } from "next";
import { projects } from "@/content/portfolio";
import { siteOrigin } from "@/lib/metadata";
export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteOrigin();
  if (!origin) return [];
  return [
    "/",
    "/projects",
    "/about",
    ...projects.map((project) => `/projects/${project.slug}`),
  ].map((path) => ({ url: new URL(path, origin).href }));
}
