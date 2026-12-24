import { Check, SearchCheck } from "lucide-react";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { digits } from "@/lib/i18n/format";
import { TrackForm } from "@/components/TrackForm";
import type { PublicSection } from "@/server/cms/types";
import { asList, asText } from "./content";
import { Reveal } from "../motion/Reveal";
import { SectionHeading } from "../SectionHeading";

/**
 * Live order tracking — copy slides in from the left, the form card
 * from the right. Text is owner-edited; the form itself is the real
 * tracking lookup (status / delivery date / due only).
 */
export async function HomeTracking({ section }: { section?: PublicSection }) {
  const t = getDictionary(await getLocale());
  if (!section) return null;
  const benefits = asList(section.data.benefits).filter(
    (item): item is string => typeof item === "string",
  );
  // overflow-x-clip only: vertical overflow stays visible so the
  // form card's shadow is never sliced at the section edge.
  return (
    <section id="track" className="scroll-mt-24 overflow-x-clip bg-paper-2/50">
      <div className="mx-auto grid max-w-[1280px] items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[.92fr_1.08fr] lg:gap-16">
        <Reveal variant="slide-left">
          <SectionHeading
            eyebrow={section.label || undefined}
            title={section.heading}
            sub={section.body || undefined}
          />
          {benefits.length > 0 && (
            <ul className="mt-6 space-y-2.5 text-[15px] text-ink-3">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex gap-2.5">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-gold/20">
                    <Check className="size-3.5 text-gold-dark" />
                  </span>
                  <span>{asText(benefit)}</span>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
        <Reveal variant="slide-right">
          <div className="relative luxe p-5 shadow-[0_24px_50px_-30px_rgba(15,26,44,0.45)] sm:p-6">
            <div
              className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-gold/80 to-transparent"
              aria-hidden
            />
            <div className="mb-5 flex items-center gap-2.5 text-ink">
              <span className="flex size-9 items-center justify-center rounded-full bg-ink text-gold">
                <SearchCheck className="size-4.5" />
              </span>
              <span className="font-medium">{t.home.trackYourOrder}</span>
            </div>
            <TrackForm compact />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
