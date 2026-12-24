import Image from "next/image";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { digits, money } from "@/lib/i18n/format";
import { Check } from "lucide-react";
import { FaqAccordion } from "./FaqAccordion";
import { ProgressLine } from "./motion/ProgressLine";
import type { PublicSiteSnapshot } from "@/server/cms/types";
import { asList, asRecord, asText } from "./home/content";
import { Reveal } from "./motion/Reveal";
import { SectionHeading } from "./SectionHeading";

type Section = PublicSiteSnapshot["pages"][string]["sections"][number];

/**
 * Renders owner-edited page sections with a design per kind (v20):
 * milestones a drawn timeline (empty ones hidden), paragraphs and
 * policies editorial numbered rows — never giant cards — statistics
 * compact figures, FAQs one single-open accordion. All text comes
 * from the admin panel; nothing is written into the code.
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
    <article className="luxe lift h-full overflow-hidden">
      {section.imageUrl && (
        <div className="img-zoom overflow-hidden">
          <Image
            src={section.imageUrl}
            alt={section.heading || section.personName || ""}
            width={1000}
            height={700}
            sizes="(max-width: 768px) 100vw, 50vw"
            className="h-44 w-full object-cover"
          />
        </div>
      )}
      <div className="p-4 sm:p-5">
        {section.label && (
          <div className="smallcaps mb-2 text-gold-dark">{section.label}</div>
        )}
        <h2 className="text-[20px] font-semibold leading-snug tracking-tight">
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
      <li className="relative pl-24 sm:pl-28">
        <span className="num absolute left-0 top-0.5 inline-flex min-w-[4.5rem] items-center justify-center rounded-full bg-ink px-2.5 py-1.5 text-[13px] font-semibold text-gold ring-4 ring-paper sm:min-w-[5.5rem]">
          {digits(locale, section.label || String(index + 1))}
        </span>
        <h3 className="text-[19px] font-semibold leading-snug tracking-tight">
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

export async function ContentSections({
  sections,
  compact = false,
}: {
  sections: Section[];
  /** Dense mode (v26, contact): sparse sections sit side by side in
   *  compact cards instead of each taking a whole row. */
  compact?: boolean;
}) {
  const locale = await getLocale();
  if (!sections.length) return null;
  const sorted = [...sections].sort((a, b) => a.position - b.position);
  // Empty milestones (a year with nothing written) never render as
  // giant empty date cards — they simply don't appear (v20).
  const milestones = sorted.filter(
    (s) =>
      s.kind === "milestone" &&
      (s.heading.trim() || s.body.trim()) &&
      s.heading.trim() !== "—",
  );
  const faqs = sorted.filter((s) => s.kind === "faq" && s.heading.trim());
  const rest = sorted.filter((s) => s.kind !== "milestone" && s.kind !== "faq");

  return (
    <div className={compact ? "space-y-4" : "space-y-14"}>
      {milestones.length > 0 && (
        <ol className="relative space-y-7">
          <span className="absolute bottom-2 left-[35px] top-2 w-px bg-ink/10 sm:left-[43px]" aria-hidden />
          <ProgressLine className="absolute bottom-2 left-[34px] top-2 w-[3px] sm:left-[42px]" />
          {milestones.map((section, index) => (
            <Milestone key={section.id} section={section} index={index} />
          ))}
        </ol>
      )}
      {rest.length > 0 && (
        <div className={`grid gap-4 sm:grid-cols-2 ${compact ? "" : "xl:grid-cols-3"}`}>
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
            if (section.kind === "statistic") {
              return (
                <Reveal key={section.id} variant="rise" index={index % 3} className="h-full">
                  <article className="luxe lift h-full p-5">
                    <div className="num text-[32px] font-semibold leading-none tracking-tight text-ink">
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
              if (compact) {
                // Compact card (v26): a short note earns half a row,
                // not a whole one — equal height with its neighbour.
                return (
                  <Reveal key={section.id} variant="rise" index={index % 3} className="h-full">
                    <article className="luxe lift h-full p-4">
                      {section.label && (
                        <div className="smallcaps text-gold-dark">{section.label}</div>
                      )}
                      <h2 className="mt-1.5 text-[18px] font-semibold leading-snug tracking-tight">
                        {section.heading}
                      </h2>
                      {section.body && (
                        <p className="mt-1.5 whitespace-pre-line text-[14.5px] leading-relaxed text-ink-3">
                          {section.body}
                        </p>
                      )}
                      <Features data={data} />
                    </article>
                  </Reveal>
                );
              }
              // Editorial row, not a giant card: numbered clause with
              // a hairline rule, text in a readable narrow column.
              return (
                <Reveal key={section.id} variant="rise" index={index % 3} className="col-span-full">
                  <article className="grid gap-2 border-t border-ink/10 py-5 sm:grid-cols-[3.5rem_1fr] sm:gap-5">
                    <span className="num text-[15px] font-semibold text-gold-dark">
                      {section.label
                        ? digits(locale, section.label)
                        : digits(locale, String(index + 1).padStart(2, "0"))}
                    </span>
                    <div className="max-w-3xl">
                      <h2 className="text-[19px] font-semibold leading-snug tracking-tight">
                        {section.heading}
                      </h2>
                      {section.body && (
                        <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-ink-3">
                          {section.body}
                        </p>
                      )}
                      <Features data={data} />
                    </div>
                  </article>
                </Reveal>
              );
            }
            return <Card key={section.id} section={section} index={index} />;
          })}
        </div>
      )}
      {faqs.length > 0 && (
        <Reveal variant="rise" className="mx-auto max-w-3xl">
          <FaqAccordion
            items={faqs.map((s) => ({ id: s.id, heading: s.heading, body: s.body }))}
          />
        </Reveal>
      )}
    </div>
  );
}
