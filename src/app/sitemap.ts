import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const pages: Array<[string, number]> = [
    ["/", 1],
    ["/services", 0.9],
    ["/book", 0.9],
    ["/about", 0.8],
    ["/gallery", 0.8],
    ["/how-it-works", 0.8],
    ["/contact", 0.8],
    ["/privacy", 0.3],
    ["/terms", 0.3],
  ];
  return pages.map(([path, priority]) => ({
    url: new URL(path, base).toString(),
    lastModified: new Date(),
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority,
  }));
}
