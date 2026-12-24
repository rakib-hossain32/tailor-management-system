import Link from "next/link";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { digits } from "@/lib/i18n/format";
import { ArrowRight } from "lucide-react";
import type { PublicGarment, PublicSection } from "@/server/cms/types";
import { ServiceCards } from "../ServiceCard";
import { SectionHeading } from "../SectionHeading";

export { ServiceCards };

/** Signature services on the home page — cards scale in, staggered. */
export async function HomeServices({
  heading,
  sections,
  garments = [],
}: {
  heading?: PublicSection;
  sections: PublicSection[];
  garments?: PublicGarment[];
}) {
  const t = getDictionary(await getLocale());
  if (!sections.length) return null;
  return (
    <section className="border-y border-ink/10 bg-paper-2/50">
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
          <div className="max-w-2xl">
            <SectionHeading
              eyebrow={heading?.label || undefined}
              title={heading?.heading || t.home.servicesTitle}
              sub={heading?.body || undefined}
            />
          </div>
          <Link
            href="/services"
            className="press sheen sheen-soft group inline-flex min-h-11 items-center gap-2 rounded-full border border-ink/15 px-5 py-2 text-sm font-medium text-ink transition hover:border-gold/60 hover:text-gold-dark"
          >
            {t.home.allServices}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <ServiceCards sections={sections} garments={garments} />
      </div>
    </section>
  );
}
