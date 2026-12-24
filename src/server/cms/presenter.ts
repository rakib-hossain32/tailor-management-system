import "server-only";
import type { PublicShop, PublicSiteSnapshot } from "./types";
import type { loadPublicSiteData } from "./repository";
import type { Locale } from "@/lib/i18n/locale";
import { asContentEn, pickEn, type ContentEn } from "@/lib/i18n/content-en";
import { normalizeDigits } from "@/lib/units";
import {
  DEFAULT_GALLERY_EN,
  DEFAULT_PAGES_EN,
  DEFAULT_SECTIONS_EN,
  DEFAULT_SHOP_EN,
} from "./content-defaults-en";

/**
 * English presentation (v19): owner-entered English wins, then the
 * prepared seed translation (only while the Bengali still matches the
 * seed), then the Bengali original. Never blank, never auto-translated.
 * Bengali digits in fallback text become English digits.
 */
const enDigits = (text: string) => normalizeDigits(text);

/**
 * The old placeholder hotline must never reach a visitor (v20) —
 * scrubbed from every presented string, so even a live database
 * still holding it in CMS content cannot show it. Owner-entered
 * real numbers are untouched; phone UI hides when unset.
 */
const DUMMY_NUMBER = /০১৭১১[-\s]?০০০০০১|01711[-\s]?000001/g;
const scrubDummy = (text: string) =>
  text.replace(DUMMY_NUMBER, "").replace(/[ \t]{2,}/g, " ").trim();

/**
 * Language purity (v21): known stray-English fragments from the old
 * seed must never show inside Bengali text, even when the live
 * database still holds them (owner caught "fit_adjusted" inside the
 * কেন অনন্য card). Bengali view only; English view and owner-entered
 * real names (bKash, order codes) are untouched.
 */
const BN_PURITY: Array<[RegExp, string]> = [
  [/\s*\(?`?fit_adjusted`?\)?/g, ""],
  [/\s*\(sms_opt_in\)/g, ""],
  [/Bespoke Standard/g, "বেসপোক মান"],
  [/\bWhatsApp\b/g, "হোয়াটসঅ্যাপ"],
  [/\bSMS\b/g, "এসএমএস"],
  [/\s*\(QC\)/g, ""],
  [/\bQC\b/g, "মান যাচাই"],
];
const scrubText = (text: string, locale: Locale) => {
  let out = scrubDummy(text);
  if (locale === "bn")
    for (const [pattern, replacement] of BN_PURITY)
      out = out.replace(pattern, replacement);
  return out.replace(/[ \t]{2,}/g, " ").trim();
};
const scrubValue = (value: unknown, locale: Locale): unknown => {
  if (typeof value === "string") return scrubText(value, locale);
  if (Array.isArray(value)) return value.map((entry) => scrubValue(entry, locale));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [
        k,
        scrubValue(v, locale),
      ]),
    );
  return value;
};

function localizeData(
  data: Record<string, unknown>,
  enData: Record<string, unknown> | undefined,
): Record<string, unknown> {
  if (!enData) return data;
  return { ...data, ...enData };
}

type PublicSiteData = Awaited<ReturnType<typeof loadPublicSiteData>>;

function toPublicImageUrl(asset: PublicSiteData["assets"][number] | undefined) {
  if (!asset) return null;
  if (asset.secureUrl) return asset.secureUrl;
  // Keep the checked-in source image visible until the Cloudinary sync runs.
  return asset.originalFileName
    ? "/images/" + encodeURIComponent(asset.originalFileName)
    : null;
}

function presentShop(data: PublicSiteData, locale: Locale, contentEn: ContentEn): PublicShop {
  const source = data.shop;
  const assets = new Map(data.assets.map((asset) => [asset.id, asset]));
  const imageUrl = (id: string | null | undefined) =>
    id ? toPublicImageUrl(assets.get(id)) : null;

  return {
    nameBn: source?.nameBn ?? "",
    nameEn: source?.nameEn ?? "",
    tagline:
      locale === "en"
        ? pickEn(
            contentEn.shop?.tagline,
            (source?.tagline ?? "") === DEFAULT_SHOP_EN.bnTagline
              ? DEFAULT_SHOP_EN.tagline
              : enDigits(source?.tagline ?? ""),
          )
        : (source?.tagline ?? ""),
    address:
      locale === "en"
        ? pickEn(contentEn.shop?.address, enDigits(source?.address ?? ""))
        : (source?.address ?? ""),
    phone: scrubDummy(source?.phone ?? ""),
    email: source?.email ?? "",
    whatsapp: scrubDummy(source?.whatsapp ?? ""),
    facebookUrl: source?.facebookUrl ?? "",
    foundedYear: source?.foundedYear ?? null,
    invoiceFooter: source?.invoiceFooter ?? "",
    logoUrl: imageUrl(source?.logoAssetId),
    heroUrl: imageUrl(source?.heroAssetId),
    aboutUrl: imageUrl(source?.aboutAssetId),
    timezone: source?.timezone ?? "Asia/Dhaka",
    currency: source?.currency ?? "BDT",
    hours: data.hours.map(
      ({ weekday, closed, opensAtMinute, closesAtMinute, slotMinutes }) => ({
        weekday,
        closed,
        opensAtMinute,
        closesAtMinute,
        slotMinutes,
      }),
    ),
  };
}

function presentPages(
  data: PublicSiteData,
  imageUrl: (id: string | null) => string | null,
  locale: Locale,
  contentEn: ContentEn,
) {
  const sectionsByPage = new Map<string, PublicSiteData["sections"]>();
  for (const row of data.sections) {
    const entries = sectionsByPage.get(row.section.pageSlug) ?? [];
    entries.push(row);
    sectionsByPage.set(row.section.pageSlug, entries);
  }

  return Object.fromEntries(
    data.pages.map((page) => {
      const pageEn = locale === "en" ? contentEn.pages?.[page.slug] : undefined;
      const pageDefault =
        locale === "en" && DEFAULT_PAGES_EN[page.slug]?.bnTitle === page.title
          ? DEFAULT_PAGES_EN[page.slug].en
          : undefined;
      const pick = (owner: string | undefined, prepared: string | undefined, bn: string) =>
        scrubText(locale === "en" ? pickEn(owner, prepared ?? enDigits(bn)) : bn, locale);
      return [
        page.slug,
        {
          slug: page.slug,
          title: pick(pageEn?.title, pageDefault?.title, page.title),
          intro: pick(pageEn?.intro, pageDefault?.intro, page.intro),
          seoTitle: pick(pageEn?.seoTitle, pageDefault?.seoTitle, page.seoTitle),
          seoDescription: pick(
            pageEn?.seoDescription,
            pageDefault?.seoDescription,
            page.seoDescription,
          ),
          sections: (sectionsByPage.get(page.slug) ?? []).map(
            ({ section, personName }) => {
              const ownerEn = locale === "en" ? contentEn.sections?.[section.id] : undefined;
              const key = `${section.pageSlug}|${section.kind}|${section.position}`;
              const prepared =
                locale === "en" && DEFAULT_SECTIONS_EN[key]?.bnHeading === section.heading
                  ? DEFAULT_SECTIONS_EN[key].en
                  : undefined;
              return {
                id: section.id,
                kind: section.kind,
                heading: pick(ownerEn?.heading, prepared?.heading, section.heading),
                body: pick(ownerEn?.body, prepared?.body, section.body),
                subtitle: pick(ownerEn?.subtitle, prepared?.subtitle, section.subtitle),
                label: pick(ownerEn?.label, prepared?.label, section.label),
                position: section.position,
                imageUrl: imageUrl(section.mediaAssetId),
                personName,
                data: scrubValue(
                  locale === "en"
                    ? localizeData(
                        localizeData(section.data, prepared?.data),
                        ownerEn?.data,
                      )
                    : section.data,
                  locale,
                ) as Record<string, unknown>,
              };
            },
          ),
        },
      ];
    }),
  );
}

function presentGarments(
  data: PublicSiteData,
  imageUrl: (id: string | null) => string | null,
  locale: Locale,
  contentEn: ContentEn,
) {
  const details = new Map(
    data.serviceDetails.map((detail) => [detail.garmentTypeId, detail]),
  );

  return data.garments.map((garment) => {
    const detail = details.get(garment.id);
    return {
      id: garment.id,
      code: garment.code,
      nameBn: garment.nameBn,
      nameEn: garment.nameEn,
      category: garment.category,
      basePrice: garment.basePrice,
      defaultDeliveryDays: garment.defaultDeliveryDays,
      defaultFabricEstimate: garment.defaultFabricEstimate,
      summary:
        locale === "en"
          ? pickEn(contentEn.services?.[garment.id]?.summary, enDigits(detail?.summary ?? ""))
          : scrubText(detail?.summary ?? "", locale),
      features:
        locale === "en" && contentEn.services?.[garment.id]?.features?.length
          ? contentEn.services[garment.id].features!
          : (detail?.features ?? []),
      imageUrl: imageUrl(detail?.mediaAssetId ?? null),
      featured: detail?.featured ?? false,
    };
  });
}

function presentGallery(
  data: PublicSiteData,
  imageUrl: (id: string | null) => string | null,
  locale: Locale,
  contentEn: ContentEn,
) {
  return data.gallery.flatMap((entry) => {
    const url = imageUrl(entry.mediaAssetId);
    return url
      ? [
          {
            id: entry.id,
            title:
              locale === "en"
                ? pickEn(
                    contentEn.gallery?.[entry.id]?.title,
                    DEFAULT_GALLERY_EN[entry.title]?.title ?? enDigits(entry.title),
                  )
                : scrubText(entry.title, locale),
            caption:
              locale === "en"
                ? pickEn(
                    contentEn.gallery?.[entry.id]?.caption,
                    DEFAULT_GALLERY_EN[entry.title]?.caption ?? enDigits(entry.caption),
                  )
                : scrubText(entry.caption, locale),
            category:
              locale === "en"
                ? pickEn(
                    contentEn.gallery?.[entry.id]?.category,
                    DEFAULT_GALLERY_EN[entry.title]?.category ?? enDigits(entry.category),
                  )
                : scrubText(entry.category, locale),
            imageUrl: url,
          },
        ]
      : [];
  });
}

export function toPublicSiteSnapshot(
  data: PublicSiteData,
  locale: Locale = "bn",
): PublicSiteSnapshot {
  const assets = new Map(data.assets.map((asset) => [asset.id, asset]));
  const imageUrl = (id: string | null) => (id ? toPublicImageUrl(assets.get(id)) : null);
  const contentEn = asContentEn(data.contentEn);
  const shop = presentShop(data, locale, contentEn);

  return {
    shop,
    pages: presentPages(data, imageUrl, locale, contentEn),
    garments: presentGarments(data, imageUrl, locale, contentEn),
    gallery: presentGallery(data, imageUrl, locale, contentEn),
    stats: {
      customers: data.customerCount,
      measurements: data.measurementCount,
      deliveredOrders: data.deliveredOrderCount,
      todayOrders: data.todayOrderCount,
      workers: data.workerCount,
      years: shop.foundedYear
        ? Math.max(0, new Date().getFullYear() - shop.foundedYear)
        : null,
    },
  };
}
