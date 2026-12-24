import Link from "next/link";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { publicPageMetadata } from "@/lib/public-page";
import { SectionHead } from "@/components/public/PublicPage";
import { GalleryGrid } from "@/components/public/GalleryGrid";

export async function generateMetadata() {
  return publicPageMetadata("gallery");
}

/**
 * গ্যালারি (v20) — owner's published photos, category filters, and a
 * touchable lightbox (GalleryGrid): tap to open large, swipe or use
 * arrows, captions and counter included.
 */
export default async function GalleryPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const [snapshot, search] = await Promise.all([
    getPublicSiteSnapshot(locale),
    searchParams,
  ]);
  const page = snapshot.pages.gallery;
  const categories = [
    ...new Set(snapshot.gallery.map((item) => item.category).filter(Boolean)),
  ];
  const items = search.category
    ? snapshot.gallery.filter((item) => item.category === search.category)
    : snapshot.gallery;

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
      <SectionHead
        eyebrow={t.gallery.eyebrow}
        title={page?.title || t.gallery.title}
        sub={page?.intro || undefined}
      />
      {categories.length > 0 && (
        <nav className="mb-9 flex flex-wrap gap-2" aria-label={t.gallery.categories}>
          <Link
            href="/gallery"
            className={`press sheen sheen-soft inline-flex h-11 items-center rounded-full border px-5 text-sm font-medium transition ${
              !search.category
                ? "border-ink bg-ink text-paper"
                : "border-ink/20 bg-[#fffdf9] hover:border-gold/60"
            }`}
          >
            {t.gallery.allPhotos}
          </Link>
          {categories.map((category) => (
            <Link
              key={category}
              href={`/gallery?category=${encodeURIComponent(category)}`}
              className={`press sheen sheen-soft inline-flex h-11 items-center rounded-full border px-5 text-sm font-medium transition ${
                search.category === category
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/20 bg-[#fffdf9] hover:border-gold/60"
              }`}
            >
              {category}
            </Link>
          ))}
        </nav>
      )}

      {items.length > 0 ? (
        <GalleryGrid items={items} />
      ) : (
        <p className="luxe p-5 text-ink-3">{t.gallery.empty}</p>
      )}
    </section>
  );
}
