import Image from "next/image";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import Link from "next/link";
import { ArrowRight, Check, Clock3 } from "lucide-react";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { publicPageMetadata } from "@/lib/public-page";
import { digits, money } from "@/lib/i18n/format";
import { SectionHead } from "@/components/public/PublicPage";
import { ContentSections } from "@/components/public/ContentSections";
import { ServiceCards } from "@/components/public/ServiceCard";
import { SectionHeading } from "@/components/public/SectionHeading";
import { Reveal } from "@/components/public/motion/Reveal";

export async function generateMetadata() {
  return publicPageMetadata("services");
}

/**
 * সার্ভিস ও মূল্য — the owner's editorial service cards when published,
 * otherwise the live garment catalog (name, price, delivery days all
 * from admin). Either way the price shown is the owner's own figure.
 */
export default async function ServicesPage() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const snapshot = await getPublicSiteSnapshot(locale);
  const page = snapshot.pages.services;
  const editorialServices =
    page?.sections.filter((section) => section.kind === "service") ?? [];
  const details =
    page?.sections.filter(
      (section) =>
        section.kind !== "service" && section.data.sectionKey !== "offerings",
    ) ?? [];
  const offeringsHeading = page?.sections.find(
    (section) => section.data.sectionKey === "offerings",
  );

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
      <SectionHead
        eyebrow={t.service.eyebrow}
        title={page?.title || t.service.title}
        sub={page?.intro || undefined}
      />

      {editorialServices.length > 0 ? (
        <>
          {offeringsHeading && (
            <div className="mb-10 max-w-3xl">
              <SectionHeading
                eyebrow={offeringsHeading.label || undefined}
                title={offeringsHeading.heading}
                sub={offeringsHeading.body || undefined}
              />
            </div>
          )}
          <ServiceCards sections={editorialServices} garments={snapshot.garments} />
        </>
      ) : snapshot.garments.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {snapshot.garments.map((garment, index) => (
            <Reveal key={garment.id} variant="scale" index={index % 3} className="h-full">
              <article className="lift group flex h-full flex-col overflow-hidden rounded-3xl border border-ink/10 bg-[#fffdf9]">
                {garment.imageUrl && (
                  <div className="img-zoom relative overflow-hidden">
                    <Image
                      src={garment.imageUrl}
                      width={1000}
                      height={700}
                      sizes="(max-width: 768px) 100vw, 33vw"
                      alt={locale === "en" ? garment.nameEn || garment.nameBn : garment.nameBn}
                      className="h-52 w-full object-cover sm:h-56"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent"
                      aria-hidden
                    />
                    {garment.category && (
                      <span className="smallcaps absolute bottom-3 left-4 rounded-full bg-ink/55 px-3 py-1 text-gold-light backdrop-blur-sm">
                        {garment.category}
                      </span>
                    )}
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h2 className="text-[23px] font-semibold leading-snug tracking-tight">
                    {locale === "en" ? garment.nameEn || garment.nameBn : garment.nameBn}
                  </h2>
                  {garment.summary && (
                    <p className="mt-2.5 whitespace-pre-line text-[15px] leading-relaxed text-ink-3">
                      {garment.summary}
                    </p>
                  )}
                  {garment.features.length > 0 && (
                    <ul className="mt-4 space-y-1.5 text-sm text-ink-3">
                      {garment.features.map((feature) => (
                        <li key={feature} className="flex gap-2">
                          <Check className="mt-0.5 size-4 shrink-0 text-gold-dark" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto flex items-end justify-between gap-3 border-t border-ink/10 pt-4">
                    <div>
                      <div className="text-[11px] uppercase tracking-wide text-stone">
                        {t.service.stitchingCharge}
                      </div>
                      <strong className="num text-[22px] font-semibold leading-tight">
                        {money(locale, garment.basePrice)}
                      </strong>
                      <div className="mt-1 flex items-center gap-1.5 text-[12.5px] text-ink-3">
                        <Clock3 className="size-3.5 text-gold-dark" />
                        {t.service.usualDelivery}{" "}
                        <span className="num">{digits(locale, garment.defaultDeliveryDays)}</span> {t.service.days}
                      </div>
                    </div>
                    <Link
                      href={`/book?garment=${encodeURIComponent(garment.nameBn)}`}
                      className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition hover:bg-ink-2"
                    >
                      {t.service.appointment}
                      <ArrowRight className="size-4 text-gold transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      ) : (
        <p className="rounded-3xl border border-ink/10 bg-[#fffdf9] p-6 text-ink-3">
          {t.service.empty}
        </p>
      )}

      {details.length > 0 && (
        <div className="mt-16">
          <ContentSections sections={details} />
        </div>
      )}
    </section>
  );
}
