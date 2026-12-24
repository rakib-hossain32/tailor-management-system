import { Quote } from "lucide-react";
import type { PublicSection } from "@/server/cms/types";
import { Reveal } from "../motion/Reveal";
import { SectionHeading } from "../SectionHeading";

/**
 * Customer words — owner-published testimonials only; nothing is
 * invented in code. Cards simply fade in, calmly, one after another.
 */
export function HomeTestimonials({
  heading,
  sections,
}: {
  heading?: PublicSection;
  sections: PublicSection[];
}) {
  if (!sections.length) return null;
  return (
    <section className="border-y border-ink/10 bg-paper-2/50">
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-10 max-w-3xl">
          <SectionHeading
            eyebrow={heading?.label || undefined}
            title={heading?.heading}
            sub={heading?.body || undefined}
          />
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {sections.map((section, index) => (
            <Reveal key={section.id} variant="fade" index={index} className="h-full">
              <figure className="lift flex h-full flex-col rounded-3xl border border-ink/10 bg-[#fffdf9] p-6 sm:p-7">
                <span className="flex size-10 items-center justify-center rounded-full bg-gold/15 text-gold-dark">
                  <Quote className="size-4.5 fill-current" />
                </span>
                <blockquote className="mt-4 flex-1 whitespace-pre-line text-[15.5px] leading-relaxed text-ink-2">
                  {section.body}
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3 border-t border-ink/10 pt-4">
                  <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink font-display text-[16px] font-semibold text-gold"
                    aria-hidden
                  >
                    {(section.personName || section.heading).trim().charAt(0)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {section.personName || section.heading}
                    </span>
                    {section.subtitle && (
                      <span className="block truncate text-sm text-ink-3">
                        {section.subtitle}
                      </span>
                    )}
                    {section.label && (
                      <span className="smallcaps mt-0.5 block text-gold-dark">
                        {section.label}
                      </span>
                    )}
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
