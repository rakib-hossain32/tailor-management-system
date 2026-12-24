import "server-only";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { pageMetadata } from "@/lib/seo";

const PATHS: Record<string, string> = {
  home: "/",
  about: "/about",
  contact: "/contact",
  gallery: "/gallery",
  "how-it-works": "/how-it-works",
  services: "/services",
  privacy: "/privacy",
  terms: "/terms",
};

export async function publicPageMetadata(slug: string) {
  const snapshot = await getPublicSiteSnapshot();
  const page = snapshot.pages[slug];
  return pageMetadata(snapshot.shop, {
    title: page?.seoTitle || page?.title || undefined,
    description: page?.seoDescription || page?.intro || undefined,
    path: PATHS[slug] ?? `/${slug}`,
  });
}
