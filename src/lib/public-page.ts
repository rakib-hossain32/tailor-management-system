import "server-only";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { pageMetadata } from "@/lib/seo";
import { getLocale } from "@/lib/i18n/server";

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
  const locale = await getLocale();
  const snapshot = await getPublicSiteSnapshot(locale);
  const page = snapshot.pages[slug];
  return pageMetadata(snapshot.shop, {
    title: page?.seoTitle || page?.title || undefined,
    description: page?.seoDescription || page?.intro || undefined,
    path: PATHS[slug] ?? `/${slug}`,
    locale,
  });
}
