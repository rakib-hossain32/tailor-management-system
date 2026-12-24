import Image from "next/image";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { CalendarDays, MapPin } from "lucide-react";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { publicPageMetadata } from "@/lib/public-page";
import { digits } from "@/lib/i18n/format";
import { ContentSections } from "@/components/public/ContentSections";
import { SectionHeading } from "@/components/public/SectionHeading";
import { Reveal } from "@/components/public/motion/Reveal";

export async function generateMetadata() {
  return publicPageMetadata("about");
}

/**
 * আমাদের সম্পর্কে — editorial split hero (owner's words + owner's photo),
 * facts strip from shop settings only when the owner has set them,
 * then the owner's own sections (story, milestones, team…).
 */
export default async function AboutPage() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const snapshot = await getPublicSiteSnapshot(locale);
  const page = snapshot.pages.about;
  const { shop } = snapshot;

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
      <div className="mb-14 grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Reveal variant="slide-left">
          <SectionHeading
            eyebrow={t.about.eyebrow}
            title={page?.title || (locale === "en" ? shop.nameEn || shop.nameBn : shop.nameBn) || t.about.eyebrow}
            sub={page?.intro || undefined}
          />
          {(shop.foundedYear || shop.address) && (
            <div className="mt-7 flex flex-wrap gap-2.5 text-sm text-ink-3">
              {shop.foundedYear && (
                <span className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-[#fffdf9] px-4 py-2">
                  <CalendarDays className="size-4 text-gold-dark" />
                  {t.about.founded} <span className="num font-medium text-ink">{digits(locale, shop.foundedYear)}</span>
                </span>
              )}
              {shop.address && (
                <span className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-[#fffdf9] px-4 py-2">
                  <MapPin className="size-4 shrink-0 text-gold-dark" />
                  {shop.address.replace(/\n/g, ", ")}
                </span>
              )}
            </div>
          )}
        </Reveal>
        {shop.aboutUrl && (
          <Reveal variant="curtain">
            <figure className="relative">
              <div
                className="absolute -inset-3 rounded-[2rem] border border-gold/35"
                aria-hidden
              />
              <Image
                src={shop.aboutUrl}
                width={1536}
                height={1024}
                alt={page?.title || shop.nameBn || ""}
                loading="eager"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="relative h-[320px] w-full rounded-[1.75rem] object-cover shadow-[0_30px_60px_-30px_rgba(15,26,44,0.5)] sm:h-[420px]"
              />
            </figure>
          </Reveal>
        )}
      </div>
      {page?.sections.length ? (
        <ContentSections sections={page.sections} />
      ) : (
        <p className="rounded-3xl border border-ink/10 bg-[#fffdf9] p-6 text-ink-3">
          {t.about.empty}
        </p>
      )}
    </section>
  );
}
