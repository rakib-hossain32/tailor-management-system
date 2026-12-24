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
import { WovenDecor } from "@/components/public/WovenDecor";
import { Reveal } from "@/components/public/motion/Reveal";
import { SectionHeading } from "@/components/public/SectionHeading";
import { ProgressLine } from "@/components/public/motion/ProgressLine";
import { FaqAccordion } from "@/components/public/FaqAccordion";

export async function generateMetadata() {
  return publicPageMetadata("how-it-works");
}

/**
 * কীভাবে কাজ করে (v20) — owner's steps along a gold thread that
 * draws itself as you scroll, then নীতিমালা সংক্ষেপ and সাধারণ প্রশ্ন
 * (owner CMS content when published, dictionary text otherwise),
 * then the booking invitation.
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
  const rest = sections.filter(
    (section) => section.kind !== "process" && section.kind !== "faq" && section.kind !== "policy",
  );
  const cmsPolicies = sections.filter((section) => section.kind === "policy" && section.heading.trim());
  const cmsFaqs = sections.filter((section) => section.kind === "faq" && section.heading.trim());
  // Owner content wins; dictionary text only fills the gap so
  // নীতিমালা সংক্ষেপ / সাধারণ প্রশ্ন are never missing (v20).
  const policies = cmsPolicies.length
    ? cmsPolicies.map((x) => ({ heading: x.heading, body: x.body }))
    : t.how.policies;
  const faqs = cmsFaqs.length
    ? cmsFaqs.map((x) => ({ id: x.id, heading: x.heading, body: x.body }))
    : t.how.faqs.map((x, i) => ({ id: `faq-${i}`, heading: x.heading, body: x.body }));

  return (
    <section className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 sm:py-12">
      <SectionHead
        eyebrow={t.how.eyebrow}
        title={page?.title || t.how.title}
        sub={page?.intro || undefined}
      />

      {steps.length > 0 && (
        <ol className="relative mx-auto max-w-3xl space-y-5">
          <span className="absolute bottom-6 left-[21px] top-6 w-px bg-ink/10 sm:left-1/2" aria-hidden />
          <ProgressLine className="absolute bottom-6 left-[20px] top-6 w-[3px] sm:left-[calc(50%-1px)]" />
          {steps.map((step, index) => {
            const left = index % 2 === 0;
            return (
              <Reveal
                key={step.id}
                variant={left ? "slide-left" : "slide-right"}
                index={index}
              >
                <li
                  className={`relative pl-14 sm:w-1/2 sm:pl-0 ${
                    left
                      ? "sm:pr-14 sm:text-right"
                      : "sm:ml-auto sm:pl-14"
                  }`}
                >
                  <span
                    className={`num absolute left-0 top-4 z-10 flex size-11 items-center justify-center rounded-full bg-ink text-[16px] font-semibold text-gold shadow-[0_10px_24px_-10px_rgba(15,26,44,0.6)] ring-4 ring-paper sm:top-5 ${
                      left
                        ? "sm:-right-[22px] sm:left-auto"
                        : "sm:-left-[22px]"
                    }`}
                  >
                    {digits(locale, step.label || String(index + 1).padStart(2, "0"))}
                  </span>
                  <article className="luxe lift overflow-hidden text-left">
                    {step.imageUrl && (
                      <div className="img-zoom overflow-hidden">
                        <Image
                          src={step.imageUrl}
                          width={900}
                          height={600}
                          sizes="(max-width: 640px) 100vw, 50vw"
                          alt={step.heading}
                          className="h-36 w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="p-4 sm:p-5">
                      <h2 className="text-[19px] font-semibold leading-snug tracking-tight">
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
        <div className="mt-10">
          <ContentSections sections={rest} />
        </div>
      )}

      <div className="mx-auto mt-10 max-w-3xl">
        <SectionHeading eyebrow={t.how.policyTitle} title={t.how.policyTitle} />
        <div className="mt-2">
          {policies.map((policy, index) => (
            <Reveal key={policy.heading} variant="rise" index={index}>
              <article className="grid gap-1.5 border-t border-ink/10 py-4 sm:grid-cols-[3.5rem_1fr] sm:gap-5">
                <span className="num text-[15px] font-semibold text-gold-dark">
                  {digits(locale, String(index + 1).padStart(2, "0"))}
                </span>
                <div>
                  <h2 className="text-[18px] font-semibold leading-snug tracking-tight">{policy.heading}</h2>
                  {policy.body && (
                    <p className="mt-1 whitespace-pre-line text-[15px] leading-relaxed text-ink-3">{policy.body}</p>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-3xl">
        <SectionHeading eyebrow={t.how.faqTitle} title={t.how.faqTitle} />
        <Reveal variant="rise" className="mt-6">
          <FaqAccordion items={faqs} />
        </Reveal>
      </div>

      <Reveal variant="scale" className="mt-10">
        <div className="hero-fabric relative overflow-hidden rounded-3xl px-6 py-7 text-center text-paper sm:px-10 sm:py-9">
          <WovenDecor />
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
              className="sheen press group mt-7 inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-7 py-3 font-medium text-ink transition hover:bg-gold-light"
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
