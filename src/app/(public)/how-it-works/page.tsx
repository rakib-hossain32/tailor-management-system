import Image from "next/image";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { publicPageMetadata } from "@/lib/public-page";
import { digits } from "@/lib/i18n/format";
import { SectionHead } from "@/components/public/PublicPage";
import { ContentSections } from "@/components/public/ContentSections";
import { Reveal } from "@/components/public/motion/Reveal";
import { SectionHeading } from "@/components/public/SectionHeading";

export async function generateMetadata() {
  return publicPageMetadata("how-it-works");
}

/**
 * কীভাবে কাজ করে — the owner's steps as one connected journey
 * (alternating slide-ins along a thread), then his own policy/FAQ
 * sections, then the booking invitation.
 */
export default async function HowItWorksPage() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const snapshot = await getPublicSiteSnapshot(locale);
  const page = snapshot.pages["how-it-works"];
  const sections = page?.sections ?? [];
  const steps = sections
    .filter((section) => section.kind === "process")
    .sort((a, b) => a.position - b.position);
  const rest = sections.filter((section) => section.kind !== "process");

  return (
    <section className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 sm:py-16">
      <SectionHead
        eyebrow={t.how.eyebrow}
        title={page?.title || t.how.title}
        sub={page?.intro || undefined}
      />

      {steps.length > 0 && (
        <ol className="relative mx-auto max-w-3xl space-y-6">
          <span
            className="absolute bottom-6 left-[27px] top-6 w-px bg-gradient-to-b from-gold/70 via-ink/15 to-transparent sm:left-1/2"
            aria-hidden
          />
          {steps.map((step, index) => {
            const left = index % 2 === 0;
            return (
              <Reveal
                key={step.id}
                variant={left ? "slide-left" : "slide-right"}
                index={index}
              >
                <li
                  className={`relative pl-[4.5rem] sm:w-1/2 sm:pl-0 ${
                    left
                      ? "sm:pr-14 sm:text-right"
                      : "sm:ml-auto sm:pl-14"
                  }`}
                >
                  <span
                    className={`num absolute left-0 top-5 z-10 flex size-14 items-center justify-center rounded-full bg-ink text-[19px] font-semibold text-gold ring-4 ring-paper sm:top-6 ${
                      left
                        ? "sm:-right-7 sm:left-auto"
                        : "sm:-left-7"
                    }`}
                  >
                    {digits(locale, step.label || String(index + 1).padStart(2, "0"))}
                  </span>
                  <article className="lift overflow-hidden rounded-3xl border border-ink/10 bg-[#fffdf9] text-left">
                    {step.imageUrl && (
                      <div className="img-zoom overflow-hidden">
                        <Image
                          src={step.imageUrl}
                          width={900}
                          height={600}
                          sizes="(max-width: 640px) 100vw, 50vw"
                          alt={step.heading}
                          className="h-44 w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-5 sm:p-6">
                      <h2 className="text-[21px] font-semibold leading-snug tracking-tight">
                        {step.heading}
                      </h2>
                      {step.body && (
                        <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-3">
                          {step.body}
                        </p>
                      )}
                    </div>
                  </article>
                </li>
              </Reveal>
            );
          })}
        </ol>
      )}

      {rest.length > 0 && (
        <div className="mt-16">
          <ContentSections sections={rest} />
        </div>
      )}

      <Reveal variant="scale" className="mt-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-10 text-center text-paper sm:px-10 sm:py-12">
          <div
            className="pointer-events-none absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
            aria-hidden
          />
          <div className="relative">
            <SectionHeading
              align="center"
              dark
              eyebrow={t.how.startEyebrow}
              title={t.how.startTitle}
            />
            <Link
              href="/book"
              className="group mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-7 py-3 font-medium text-ink transition hover:bg-gold-light"
            >
              <CalendarCheck className="size-5" />
              {t.how.bookAppointment}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
