import Image from "next/image";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { digits, money } from "@/lib/i18n/format";
import Link from "next/link";
import { ArrowRight, Check, Clock3, Ruler } from "lucide-react";
import { matchGarmentName } from "@/lib/garment-match";
import type { PublicGarment, PublicSection } from "@/server/cms/types";
import { asList, asRecord, asText } from "./home/content";
import { Reveal } from "./motion/Reveal";

/**
 * The service / appointment card (v20) — compact premium card shared
 * by home and সার্ভিস ও মূল্য: short image, tight editorial type,
 * price + appointment CTA pinned to the foot. Everything on it is
 * owner-edited content; booking preselects that garment.
 */
export async function ServiceCard({
  section,
  garments = [],
  index = 0,
}: {
  section: PublicSection;
  garments?: PublicGarment[];
  index?: number;
}) {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const data = asRecord(section.data);
  // The সার্ভিসের বিবরণ tab edits the garment detail (summary /
  // features / image); the editorial section carries heading, label,
  // price, days and fabric. Merge both so an edit in either place
  // is what the visitor sees (v37 audit: services-tab edits were
  // invisible while editorial sections existed).
  const garment =
    garments.find((g) => typeof data.code === "string" && g.code === data.code) ??
    garments.find((g) => g.nameBn === matchGarmentName(section.heading, garments));
  const summary = garment?.summary || section.body;
  const features = garment?.features.length
    ? garment.features
    : asList(data.features).filter(
        (item): item is string => typeof item === "string",
      );
  const imageUrl = section.imageUrl || garment?.imageUrl || null;
  const price =
    typeof data.price === "number" || typeof data.price === "string"
      ? data.price
      : null;
  const nameByCode = new Map(garments.map((g) => [g.code, g.nameBn]));
  const garmentName =
    (typeof data.code === "string" && nameByCode.get(data.code)) ||
    matchGarmentName(section.heading, garments);
  const bookHref = garmentName
    ? `/book?garment=${encodeURIComponent(garmentName)}`
    : "/book";

  return (
    <Reveal variant="scale" index={index} className="h-full">
      <article className="luxe lift group flex h-full flex-col overflow-hidden">
        {imageUrl && (
          <div className="img-zoom relative overflow-hidden">
            <Image
              src={imageUrl}
              width={1000}
              height={700}
              sizes="(max-width: 768px) 100vw, 33vw"
              alt={section.heading}
              className="h-40 w-full object-cover sm:h-44"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-ink/45 via-transparent to-transparent"
              aria-hidden
            />
            {section.label && (
              <span className="smallcaps absolute bottom-3 left-4 rounded-full bg-ink/55 px-3 py-1 text-gold-light backdrop-blur-sm">
                {section.label}
              </span>
            )}
          </div>
        )}
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          {!imageUrl && section.label && (
            <div className="smallcaps text-gold-dark">{section.label}</div>
          )}
          <h3 className="mt-1 text-[20px] font-semibold leading-snug tracking-tight">
            {section.heading}
          </h3>
          {summary && (
            <p className="mt-2 whitespace-pre-line text-[14.5px] leading-relaxed text-ink-3">
              {summary}
            </p>
          )}
          {(data.days != null || data.fabric != null) && (
            <div className="mt-4 flex flex-wrap gap-2 text-[12.5px] text-ink-3">
              {data.days != null && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-3 py-1">
                  <Clock3 className="size-3.5 text-gold-dark" />
                  {t.service.time}: <span className="num">{digits(locale, asText(data.days))}</span>
                </span>
              )}
              {data.fabric != null && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-3 py-1">
                  <Ruler className="size-3.5 text-gold-dark" />
                  {t.service.fabric}: <span className="num">{digits(locale, asText(data.fabric))}</span>
                </span>
              )}
            </div>
          )}
          {features.length > 0 && (
            <ul className="mt-4 space-y-1.5 text-sm text-ink-3">
              {features.map((feature) => (
                <li key={feature} className="flex gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-gold-dark" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-auto flex items-end justify-between gap-3 border-t border-ink/10 pt-4">
            <div className="pt-1">
              {price !== null && (
                <>
                  <div className="text-[11px] uppercase tracking-wide text-stone">
                    {t.service.stitchingCharge}
                  </div>
                  <strong className="num text-[22px] font-semibold leading-tight">
                    {money(locale, price)}
                  </strong>
                </>
              )}
            </div>
            <Link
              href={bookHref}
              className="sheen press inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-medium text-paper transition hover:bg-ink-2"
            >
              {t.service.appointment}
              <ArrowRight className="size-4 text-gold transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function ServiceCards({
  sections,
  garments = [],
}: {
  sections: PublicSection[];
  garments?: PublicGarment[];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {sections.map((section, index) => (
        <ServiceCard
          key={section.id}
          section={section}
          garments={garments}
          index={index % 3}
        />
      ))}
    </div>
  );
}
