import { Ruler, Scissors, ShieldCheck, Sparkles } from "lucide-react";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { digits } from "@/lib/i18n/format";
import type { LucideIcon } from "lucide-react";
import type { PublicSection } from "@/server/cms/types";
import { Reveal } from "../motion/Reveal";
import { SectionHeading } from "../SectionHeading";

const ICONS: Record<string, LucideIcon> = {
  ruler: Ruler,
  scissors: Scissors,
  shield: ShieldCheck,
  sparkles: Sparkles,
};

/**
 * Why-us benefits — editorial numbered cards that cascade upward.
 * Heading and every card are owner-edited content.
 */
export async function HomeBenefits({
  heading,
  sections,
}: {
  heading?: PublicSection;
  sections: PublicSection[];
}) {
  const locale = await getLocale();
  if (!sections.length) return null;
  return (
    <section className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20">
      <div className="mb-10 max-w-3xl">
        <SectionHeading
          eyebrow={heading?.label || undefined}
          title={heading?.heading}
          sub={heading?.body || undefined}
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {sections.map((section, index) => {
          const Icon = ICONS[section.label] ?? Sparkles;
          return (
            <Reveal key={section.id} variant="rise" index={index} className="h-full">
              <article className="lift relative h-full overflow-hidden rounded-3xl border border-ink/10 bg-[#fffdf9] p-6">
                <span
                  className="num pointer-events-none absolute -right-1 top-3 text-[64px] font-semibold leading-none text-ink/[0.05]"
                  aria-hidden
                >
                  {digits(locale, String(index + 1).padStart(2, "0"))}
                </span>
                <span className="flex size-12 items-center justify-center rounded-2xl bg-ink text-gold">
                  <Icon className="size-5.5" />
                </span>
                <h3 className="mt-5 text-[21px] font-semibold leading-snug tracking-tight">
                  {section.heading}
                </h3>
                <p className="mt-2 whitespace-pre-line text-[14.5px] leading-relaxed text-ink-3">
                  {section.body}
                </p>
              </article>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
