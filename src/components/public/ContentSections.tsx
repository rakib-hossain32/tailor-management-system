import Image from "next/image";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { digits, money } from "@/lib/i18n/format";
import { Check } from "lucide-react";
import { FaqItem } from "./FaqItem";
import type { PublicSiteSnapshot } from "@/server/cms/types";
import { asList, asRecord, asText } from "./home/content";
import { Reveal } from "./motion/Reveal";
import { SectionHeading } from "./SectionHeading";

type Section = PublicSiteSnapshot["pages"][string]["sections"][number];

/**
 * Renders owner-edited page sections with a design per kind instead of
 * one generic card for everything: milestones become a timeline,
 * paragraphs editorial text, statistics figures, team portraits,
 * policies numbered clauses, FAQs an accordion. All text comes from
 * the admin panel — nothing is written into the code.
 */

function safeHref(raw: string) {
  return /^(https:\/\/|mailto:|tel:|\/)/i.test(raw) ? raw : "";
}

function Features({ data }: { data: Record<string, unknown> }) {
  const features = asList(data.features).filter(
    (item): item is string => typeof item === "string",
  );
  if (!features.length) return null;
  return (
    <ul className="mt-4 space-y-1.5 text-sm text-ink-3">
      {features.map((feature) => (
        <li key={feature} className="flex gap-2">
          <Check className="mt-0.5 size-4 shrink-0 text-gold-dark" />
          <span>{feature}</span>
        </li>
      ))}
    </ul>
  );
}

async function Meta({ data }: { data: Record<string, unknown> }) {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const price =
    typeof data.price === "number" || typeof data.price === "string"
      ? data.price
      : null;
  if (price === null && data.days == null && data.fabric == null) return null;
  return (
    <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-ink/10 pt-3.5 text-sm">
      {price !== null && (
        <div>
          <dt className="text-ink-3">{t.service.stitchingCharge}</dt>
          <dd className="num text-lg font-semibold">{money(locale, price)}</dd>
        </div>
      )}
      {data.days != null && (
        <div>
          <dt className="text-ink-3">{t.service.time}</dt>
          <dd className="num">{digits(locale, asText(data.days))}</dd>
        </div>
      )}
      {data.fabric != null && (
        <div>
          <dt className="text-ink-3">{t.service.fabric}</dt>
          <dd className="num">{digits(locale, asText(data.fabric))}</dd>
        </div>
      )}
    </dl>
  );
}

function Card({ section, index }: { section: Section; index: number }) {
  const data = asRecord(section.data);
  const href = safeHref(asText(data.href));
  const card = (
    <article className="lift h-full overflow-hidden rounded-3xl border border-ink/10 bg-[#fffdf9]">
      {section.imageUrl && (
        <div className="img-zoom overflow-hidden">
          <Image
            src={section.imageUrl}
            alt={section.heading || section.personName || ""}
            width={1000}
            height={700}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="h-56 w-full object-cover"
          />
        </div>
      )}
      <div className="p-5 sm:p-6">
        {section.label && (
          <div className="smallcaps mb-2 text-gold-dark">{section.label}</div>
        )}
        <h2 className="text-[23px] font-semibold leading-snug tracking-tight">
          {section.heading}
        </h2>
        {section.subtitle && (
          <p className="mt-1.5 text-[14px] text-stone">{section.subtitle}</p>
        )}
        {section.body &&
          (section.kind === "testimonial" ? (
            <blockquote className="mt-3 whitespace-pre-line text-[16px] leading-relaxed text-ink-2">
              {section.body}
            </blockquote>
          ) : (
            <p className="mt-3 whitespace-pre-line text-[15.5px] leading-relaxed text-ink-3">
              {section.body}
            </p>
          ))}
        <Features data={data} />
        <Meta data={data} />
        {section.personName && (
          <p className="mt-4 border-t border-ink/10 pt-3 font-medium">
            {section.personName}
          </p>
        )}
      </div>
    </article>
  );
  return (
    <Reveal variant="rise" index={index % 3} className="h-full">
      {href ? (
        <a
          href={href}
          rel={href.startsWith("https://") ? "noreferrer" : undefined}
          className="block h-full min-w-0"
        >
          {card}
        </a>
      ) : (
        card
      )}
    </Reveal>
  );
}

async function Milestone({ section, index }: { section: Section; index: number }) {
  const locale = await getLocale();
  return (
    <Reveal variant={index % 2 === 0 ? "slide-left" : "slide-right"} index={index}>
      <li className="relative pl-14 sm:pl-16">
        <span className="num absolute left-0 top-0 flex size-11 items-center justify-center rounded-full bg-ink text-[13px] font-semibold text-gold ring-4 ring-paper">
          {digits(locale, section.label || String(index + 1))}
        </span>
        <h3 className="pt-1.5 text-[20px] font-semibold leading-snug tracking-tight">
          {section.heading}
        </h3>
        {section.subtitle && (
          <p className="mt-0.5 text-sm text-stone">{section.subtitle}</p>
        )}
        {section.body && (
          <p className="mt-2 max-w-2xl whitespace-pre-line text-[15px] leading-relaxed text-ink-3">
            {section.body}
          </p>
        )}
      </li>
    </Reveal>
  );
}

export async function ContentSections({ sections }: { sections: Section[] }) {
  const locale = await getLocale();
  if (!sections.length) return null;
  const sorted = [...sections].sort((a, b) => a.position - b.position);
  const milestones = sorted.filter((s) => s.kind === "milestone");
  const rest = sorted.filter((s) => s.kind !== "milestone");

  return (
    <div className="space-y-14">
      {milestones.length > 0 && (
        <ol className="relative space-y-9">
          <span
            className="absolute bottom-2 left-[21px] top-2 w-px bg-gradient-to-b from-gold/60 via-ink/15 to-transparent"
            aria-hidden
          />
          {milestones.map((section, index) => (
            <Milestone key={section.id} section={section} index={index} />
          ))}
        </ol>
      )}
      {rest.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {rest.map((section, index) => {
            const data = asRecord(section.data);
            if (data.sectionHeader === true) {
              return (
                <div key={section.id} className="col-span-full">
                  <SectionHeading
                    eyebrow={section.label || undefined}
                    title={section.heading}
                    sub={section.body || undefined}
                  />
                </div>
              );
            }
            if (section.kind === "faq") {
              return (
                <Reveal key={section.id} variant="fade" index={index % 3}>
                  <FaqItem heading={section.heading} body={section.body} />
                </Reveal>
              );
            }
            if (section.kind === "statistic") {
              return (
                <Reveal key={section.id} variant="rise" index={index % 3} className="h-full">
                  <article className="lift h-full rounded-3xl border border-ink/10 bg-[#fffdf9] p-6">
                    <div className="num text-[38px] font-semibold leading-none tracking-tight text-ink">
                      {digits(locale, section.label)}
                      <span
                        className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle"
                        aria-hidden
                      />
                    </div>
                    <h2 className="mt-3 text-[18px] font-medium">{section.heading}</h2>
                    {section.body && (
                      <p className="mt-1.5 text-sm leading-relaxed text-ink-3">
                        {section.body}
                      </p>
                    )}
                  </article>
                </Reveal>
              );
            }
            if (section.kind === "paragraph" || section.kind === "policy") {
              return (
                <Reveal key={section.id} variant="fade" index={index % 3} className="h-full">
                  <article className="h-full rounded-3xl border border-ink/10 bg-[#fffdf9] p-6">
                    {section.label && (
                      <div className="smallcaps mb-2 text-gold-dark">
                        {digits(locale, section.label)}
                      </div>
                    )}
                    <h2 className="text-[21px] font-semibold leading-snug tracking-tight">
                      {section.heading}
                    </h2>
                    {section.body && (
                      <p className="mt-2.5 whitespace-pre-line text-[15px] leading-relaxed text-ink-3">
                        {section.body}
                      </p>
                    )}
                    <Features data={data} />
                  </article>
                </Reveal>
              );
            }
            return <Card key={section.id} section={section} index={index} />;
          })}
        </div>
      )}
    </div>
  );
}
