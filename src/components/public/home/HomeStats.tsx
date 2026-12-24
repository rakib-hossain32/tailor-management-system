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
        className={`relative mx-auto grid max-w-[1280px] justify-items-center px-4 sm:px-6 ${
          shown.length === 1
            ? "grid-cols-1"
            : shown.length === 3
              ? "grid-cols-2 lg:grid-cols-3"
              : "grid-cols-2 lg:grid-cols-4"
        }`}
      >
        {shown.map((section, index) => (
          <Reveal
            key={section.id}
            variant="rise"
            index={index}
            className={`w-full px-3 py-7 text-center sm:px-6 sm:py-9 ${
              shown.length === 3 && index === 2 ? "col-span-2 lg:col-span-1" : ""
            } ${
              index % 2 === 1 ? "border-l border-white/10" : ""
            } ${index >= 2 ? "border-t border-white/10 lg:border-t-0" : ""} ${
              index > 0 ? "lg:border-l lg:border-white/10" : ""
            }`}
          >
            <div className="flex flex-col items-center text-center">
              <dd className="num order-1 text-[32px] font-semibold leading-none tracking-tight text-white sm:text-[42px]">
                <CountUp value={digits(locale, section.label)} locale={locale} />
              </dd>
              <span className="order-2 mt-2.5 h-1.5 w-1.5 rounded-full bg-gold" aria-hidden />
              <dt className="order-3 mt-2 text-[13px] font-medium leading-snug text-gold-light">
                {section.heading}
              </dt>
              {section.body && (
                <dd className="order-4 mt-1 max-w-[26ch] text-[12.5px] leading-snug text-paper/60">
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
