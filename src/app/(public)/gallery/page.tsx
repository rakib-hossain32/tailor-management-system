import Link from "next/link";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import Image from "next/image";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { publicPageMetadata } from "@/lib/public-page";
import { SectionHead } from "@/components/public/PublicPage";
import { Reveal } from "@/components/public/motion/Reveal";

export async function generateMetadata() {
  return publicPageMetadata("gallery");
}

/**
 * গ্যালারি — the owner's own published photos in a masonry flow with
 * category filters; captions reveal over a quiet ink gradient.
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
            className={`min-h-11 rounded-full border px-5 py-2.5 text-sm font-medium transition ${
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
              className={`min-h-11 rounded-full border px-5 py-2.5 text-sm font-medium transition ${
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
        <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
          {items.map((item, index) => (
            <Reveal
              key={item.id}
              variant="curtain"
              index={index % 3}
              className="mb-5 break-inside-avoid"
            >
              <figure className="img-zoom group relative overflow-hidden rounded-3xl border border-ink/10 bg-ink">
                <Image
                  src={item.imageUrl}
                  alt={item.title}
                  width={1200}
                  height={900}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  loading={index === 0 ? "eager" : "lazy"}
                  className={`w-full object-cover ${
                    index % 3 === 0
                      ? "aspect-[4/5]"
                      : index % 3 === 1
                        ? "aspect-[4/3]"
                        : "aspect-square"
                  }`}
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/90 via-ink/45 to-transparent p-5 pt-14 text-paper">
                  {item.category && (
                    <div className="smallcaps mb-1.5 text-gold-light">
                      {item.category}
                    </div>
                  )}
                  <h2 className="text-[21px] font-semibold leading-snug">
                    {item.title}
                  </h2>
                  {item.caption && (
                    <p className="mt-1 whitespace-pre-line text-[14px] leading-relaxed text-paper/85">
                      {item.caption}
                    </p>
                  )}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      ) : (
        <p className="rounded-3xl border border-ink/10 bg-[#fffdf9] p-6 text-ink-3">
          {t.gallery.empty}
        </p>
      )}
    </section>
  );
}
