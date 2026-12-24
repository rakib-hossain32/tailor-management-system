import type { PublicSection } from "@/server/cms/types";
import { getLocale } from "@/lib/i18n/server";
import { digits } from "@/lib/i18n/format";
import { Reveal } from "../motion/Reveal";
import { CountUp } from "../motion/CountUp";

/**
 * The ONE stats strip under the hero (v20) — owner-edited figures
 * only (admin → পাতার লেখা → পরিসংখ্যান). Compact ink band, figures
 * count up as they scroll into view, hairline dividers, no giant
 * cards. The hero proof strip hides whenever this strip exists.
 */
export async function HomeStats({ sections }: { sections: PublicSection[] }) {
  const locale = await getLocale();
  if (!sections.length) return null;
  const shown = sections;
  return (
    <section className="relative overflow-hidden bg-ink text-paper">
      <div
        className="pointer-events-none absolute -top-24 left-1/3 size-64 rounded-full bg-gold/10 blur-3xl"
        aria-hidden
      />
      <dl
        className={`relative mx-auto grid max-w-[1280px] grid-cols-2 px-4 sm:px-6 ${
          shown.length > 2 ? "lg:grid-cols-4" : "lg:grid-cols-2"
        }`}
      >
        {shown.map((section, index) => (
          <Reveal
            key={section.id}
            variant="rise"
            index={index}
            className={`px-3 py-7 sm:px-6 sm:py-9 ${
              index % 2 === 1 ? "border-l border-white/10" : ""
            } ${index >= 2 ? "border-t border-white/10 lg:border-t-0" : ""} ${
              index > 0 ? "lg:border-l lg:border-white/10" : ""
            }`}
          >
            <div className="flex flex-col items-start">
              <dd className="num order-1 text-[32px] font-semibold leading-none tracking-tight text-white sm:text-[42px]">
                <CountUp value={digits(locale, section.label)} locale={locale} />
                <span className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle" aria-hidden />
              </dd>
              <dt className="order-2 mt-2 text-[13px] font-medium leading-snug text-gold-light">
                {section.heading}
              </dt>
              {section.body && (
                <dd className="order-3 mt-1 text-[12.5px] leading-snug text-paper/60">
                  {section.body}
                </dd>
              )}
            </div>
          </Reveal>
        ))}
      </dl>
    </section>
  );
}
