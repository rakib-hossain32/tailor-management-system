import "server-only";
import type { Metadata } from "next";
import type { PublicShop } from "@/server/cms/types";
import { ogLocale, type Locale } from "@/lib/i18n/locale";

/**
 * SEO / share-card essentials (v18): one module builds metadata, canonical
 * URLs, OpenGraph/Twitter cards and LocalBusiness structured data from the
 * owner's own shop settings. Empty owner fields are omitted, never invented.
 */

export function siteUrl(): URL {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000");
  try {
    return new URL(raw);
  } catch {
    return new URL("http://localhost:3000");
  }
}

export function shopName(shop: PublicShop, locale: Locale = "en"): string {
  if (locale === "en") return shop.nameEn || shop.nameBn || "Tailor Management";
  return shop.nameBn || shop.nameEn || "টেইলর ব্যবস্থাপনা";
}

/** Share image: owner's hero, then logo, then the checked-in hero photo. */
export function shareImage(shop: PublicShop): string {
  return shop.heroUrl || shop.logoUrl || "/images/hero-cutting-table.jpg";
}

export function pageMetadata(
  shop: PublicShop,
  opts: {
    title?: string;
    description?: string;
    path: string;
    image?: string | null;
    locale?: Locale;
  },
): Metadata {
  const locale = opts.locale ?? "en";
  const name = shopName(shop, locale);
  const bnPath = opts.path === "/" ? "/?lang=bn" : `${opts.path}?lang=bn`;
  const title = opts.title || name;
  const description = opts.description || shop.tagline || undefined;
  const image = opts.image || shareImage(shop);
  return {
    metadataBase: siteUrl(),
    title,
    description,
    alternates: {
      canonical: locale === "bn" ? bnPath : opts.path,
      languages: { en: opts.path, bn: bnPath, "x-default": opts.path },
    },
    openGraph: {
      type: "website",
      locale: ogLocale(locale),
      alternateLocale: [ogLocale(locale === "en" ? "bn" : "en")],
      siteName: name,
      title: title === name ? name : `${title} · ${name}`,
      description,
      url: opts.path,
      images: [{ url: image, alt: name }],
    },
    twitter: {
      card: "summary_large_image",
      title: title === name ? name : `${title} · ${name}`,
      description,
      images: [image],
    },
    robots: { index: true, follow: true },
  };
}

const WEEKDAY_EN = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const hhmm = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;

/** LocalBusiness JSON-LD from owner settings only; empty facts omitted. */
export function localBusinessJsonLd(shop: PublicShop, locale: Locale = "en"): Record<string, unknown> {
  const name = shopName(shop, locale);
  const data: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name,
    url: siteUrl().toString(),
    image: new URL(shareImage(shop), siteUrl()).toString(),
  };
  if (shop.tagline) data.description = shop.tagline;
  if (shop.phone) data.telephone = shop.phone;
  if (shop.email) data.email = shop.email;
  if (shop.address) data.address = { "@type": "PostalAddress", streetAddress: shop.address, addressCountry: "BD" };
  if (shop.foundedYear) data.foundingDate = String(shop.foundedYear);
  if (shop.facebookUrl) data.sameAs = [shop.facebookUrl];
  const open = shop.hours.filter((h) => !h.closed);
  if (open.length) {
    data.openingHoursSpecification = open.map((h) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: WEEKDAY_EN[h.weekday],
      opens: hhmm(h.opensAtMinute),
      closes: hhmm(h.closesAtMinute),
    }));
  }
  return data;
}
