import type { PublicSection } from "@/server/cms/types";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { digits } from "@/lib/i18n/format";
import { Reveal } from "../motion/Reveal";

/**
 * Stats strip directly under the hero — owner-edited figures only
 * (admin → পাতার লেখা → পরিসংখ্যান). Numbers rise in one by one.
 */
export async function HomeStats({ sections }: { sections: PublicSection[] }) {
  const locale = await getLocale();
  if (!sections.length) return null;
  return (
    <section className="border-b border-ink/10 bg-paper">
      <dl className="mx-auto grid max-w-[1280px] grid-cols-2 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
        {sections.map((section, index) => (
          <Reveal
            key={section.id}
            variant="rise"
            index={index}
            className={`px-2 py-9 sm:px-6 sm:py-12 ${
              index % 2 === 1 ? "border-l border-ink/10" : ""
            } ${index >= 2 ? "border-t border-ink/10 lg:border-t-0" : ""} ${
              index > 0 ? "lg:border-l lg:border-ink/10" : ""
            } ${index === 2 ? "lg:border-l-0" : ""}`}
          >
            <div className="flex flex-col">
              <dd className="num order-1 text-[36px] font-semibold leading-none tracking-tight text-ink sm:text-[46px]">
                {digits(locale, section.label)}
                <span
                  className="ml-2 inline-block h-1.5 w-1.5 rounded-full bg-gold align-middle"
                  aria-hidden
                />
              </dd>
              <dt className="order-2 mt-2.5 text-[13px] leading-snug text-ink-3">
                {section.heading}
              </dt>
              {section.body && (
                <dd className="order-3 mt-1 text-[12.5px] leading-snug text-stone">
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
