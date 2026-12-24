import { BookForm } from "@/components/BookForm";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { ShopContactLine } from "@/components/ShopBrand";
import { SectionHead } from "@/components/public/PublicPage";
import { Reveal } from "@/components/public/motion/Reveal";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { pageMetadata } from "@/lib/seo";
import { digits } from "@/lib/i18n/format";
import { groupedHours } from "@/components/public/hours";
import { Clock3, MapPin } from "lucide-react";

export async function generateMetadata() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const { shop } = await getPublicSiteSnapshot(locale);
  return pageMetadata(shop, { title: t.book.metaTitle, description: t.book.metaDescription, path: "/book", locale });
}

/**
 * অ্যাপয়েন্টমেন্ট (v20) — modern two-column booking: a quiet ink rail
 * explaining the flow with the owner's address/hours, the form beside
 * it. Phone-first: the form comes FIRST (date + time dropdown
 * immediately), the info rail sits compact below it. All booking logic lives in BookForm, untouched.
 */
export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ garment?: string | string[] }>;
}) {
  const sp = await searchParams;
  const raw = sp.garment === undefined ? [] : Array.isArray(sp.garment) ? sp.garment : [sp.garment];
  const initialGarments = raw
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean)
    .slice(0, 20);

  const locale = await getLocale();
  const t = getDictionary(locale);
  const snapshot = await getPublicSiteSnapshot(locale);
  const { shop } = snapshot;
  const garments = snapshot.garments.map((g) => ({ id: g.id, nameBn: g.nameBn, nameEn: g.nameEn }));
  const hours = groupedHours(shop.hours, locale);

  return (
    <section className="mx-auto w-full max-w-[1180px] px-4 py-10 sm:px-6 sm:py-14">
      <SectionHead eyebrow={t.book.eyebrow} title={t.book.title} sub={t.book.sub} />
      <div className="grid items-start gap-5 lg:grid-cols-[340px_1fr] lg:gap-8">
        <Reveal variant="slide-left" className="order-2 lg:order-1 lg:sticky lg:top-28">
          <aside className="relative overflow-hidden rounded-3xl bg-ink p-5 text-paper sm:p-6">
            <div className="pointer-events-none absolute -right-14 -top-14 size-44 rounded-full bg-gold/15 blur-3xl" aria-hidden />
            <div className="relative">
              <div className="smallcaps text-gold">{t.book.railTitle}</div>
              <ol className="mt-4 space-y-3">
                {t.book.railSteps.map((step, index) => (
                  <li key={step} className="flex items-center gap-3 text-[14.5px] leading-snug">
                    <span className="num flex size-7 shrink-0 items-center justify-center rounded-full bg-gold/15 text-[13px] font-semibold text-gold ring-1 ring-gold/40">
                      {digits(locale, index + 1)}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
              <p className="mt-4 border-t border-white/10 pt-4 text-[13.5px] leading-relaxed text-paper/70">
                {t.book.railNote}
              </p>
              {shop.address && (
                <p className="mt-4 flex gap-2 whitespace-pre-line text-[14px] leading-relaxed text-paper/85">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
                  {shop.address}
                </p>
              )}
              {hours.length > 0 && (
                <dl className="mt-3 space-y-1 text-[13.5px]">
                  {hours.map((group) => (
                    <div key={group.days} className="flex items-center justify-between gap-3">
                      <dt className="flex items-center gap-1.5 text-paper/65">
                        <Clock3 className="size-3.5 text-gold" />
                        {group.days}
                      </dt>
                      <dd className={group.closed ? "font-medium text-chalk-light" : "num font-medium"}>
                        {group.time}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              <p className="mt-4 text-[14px] text-paper/75">
                {t.book.contact}: <ShopContactLine className="text-gold" />
              </p>
            </div>
          </aside>
        </Reveal>
        <Reveal variant="slide-right" className="order-1 lg:order-2">
          <BookForm garments={garments} initialGarments={initialGarments} />
        </Reveal>
      </div>
    </section>
  );
}
