import Image from "next/image";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { digits } from "@/lib/i18n/format";
import type { PublicSection } from "@/server/cms/types";
import { Reveal } from "../motion/Reveal";
import { SectionHeading } from "../SectionHeading";

/**
 * How it works — a connected step timeline. Steps alternate sliding in
 * from left and right along a hairline thread (vertical on phone,
 * horizontal on desktop).
 */
export async function HomeProcess({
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
      <div className="mb-12 max-w-3xl">
        <SectionHeading
          eyebrow={heading?.label || undefined}
          title={heading?.heading}
          sub={heading?.body || undefined}
        />
      </div>
      <ol className="relative grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
        <span
          className="reveal reveal-line absolute left-6 top-2 hidden h-[calc(100%-1rem)] w-px bg-gradient-to-b from-gold/60 via-ink/15 to-transparent max-lg:block"
          aria-hidden
        />
        <span
          className="reveal reveal-line absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-gold/60 via-ink/15 to-transparent lg:block"
          aria-hidden
        />
        {sections.map((section, index) => (
          <Reveal
            key={section.id}
            variant={index % 2 === 0 ? "slide-left" : "slide-right"}
            index={index}
          >
            <li className="relative pl-16 lg:pl-0 lg:pt-16">
              <span className="num absolute left-0 top-0 z-10 flex size-12 items-center justify-center rounded-full bg-ink text-[17px] font-semibold text-gold ring-4 ring-paper">
                {digits(locale, section.label || String(index + 1).padStart(2, "0"))}
              </span>
              <article className="lift overflow-hidden rounded-3xl border border-ink/10 bg-[#fffdf9]">
                {section.imageUrl && (
                  <div className="img-zoom overflow-hidden">
                    <Image
                      src={section.imageUrl}
                      width={900}
                      height={650}
                      sizes="(max-width: 640px) 100vw, 50vw"
                      alt={section.heading}
                      className="h-44 w-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5">
                  <h3 className="text-[20px] font-semibold leading-snug tracking-tight">
                    {section.heading}
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-[14.5px] leading-relaxed text-ink-3">
                    {section.body}
                  </p>
                </div>
              </article>
            </li>
          </Reveal>
        ))}
      </ol>
    </section>
  );
}
