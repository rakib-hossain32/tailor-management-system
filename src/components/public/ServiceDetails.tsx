import Link from "next/link";
import { ArrowRight, Check, Sparkles, Wallet } from "lucide-react";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { PublicSiteSnapshot } from "@/server/cms/types";
import { ContentSections } from "./ContentSections";
import { asList, asRecord } from "./home/content";
import { Reveal } from "./motion/Reveal";
import { SectionHeading } from "./SectionHeading";

type Section = PublicSiteSnapshot["pages"][string]["sections"][number];

/**
 * Bottom of /services (v22): বিশেষ সেবাসমূহ and পেমেন্ট / বুকিং.
 * These owner-edited sections used to fall through the generic
 * renderer — the special-services list became one tall plain card
 * and the payment policy an editorial row whose long label was
 * squeezed into the number column, with its payment methods never
 * shown at all. Now: special services as an elegant check-list
 * panel, payment/booking as a compact ink panel with method chips
 * (locale script) and the booking CTA. Text stays owner-edited.
 */

const PAYMENT_BN: Record<string, string> = {
  cash: "ক্যাশ",
  bkash: "বিকাশ",
  nagad: "নগদ",
  rocket: "রকেট",
  "card/bank": "কার্ড/ব্যাংক",
  card: "কার্ড",
  bank: "ব্যাংক",
};

function paymentLabel(raw: string, locale: string) {
  if (locale !== "bn") return raw;
  return PAYMENT_BN[raw.trim().toLowerCase()] ?? raw;
}

function lines(body: string) {
  return body
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export async function ServiceDetails({ sections }: { sections: Section[] }) {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const sorted = [...sections].sort((a, b) => a.position - b.position);
  const special = sorted.filter((s) => s.kind === "benefit");
  const payment = sorted.filter(
    (s) => s.kind === "policy" && asList(asRecord(s.data).payments).length > 0,
  );
  const notes = sorted.filter(
    (s) => s.kind === "paragraph" && asRecord(s.data).sectionHeader !== true,
  );
  const handled = new Set([...special, ...payment, ...notes].map((s) => s.id));
  const rest = sorted.filter((s) => !handled.has(s.id));

  return (
    <div className="space-y-10">
      {special.map((section) => (
        <Reveal key={section.id} variant="rise">
          <div className="luxe p-5 sm:p-7">
            <div className="flex items-start gap-3.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-gold">
                <Sparkles className="size-4.5" />
              </span>
              <div className="min-w-0">
                {section.label && (
                  <div className="smallcaps text-gold-dark">{section.label}</div>
                )}
                <h2 className="mt-1 text-[22px] font-semibold leading-snug tracking-tight">
                  {section.heading}
                </h2>
                {section.subtitle && (
                  <p className="mt-1 text-sm text-stone">{section.subtitle}</p>
                )}
              </div>
            </div>
            <ul className="mt-5 grid gap-x-8 gap-y-3 border-t border-ink/10 pt-5 sm:grid-cols-2">
              {lines(section.body).map((line) => (
                <li key={line} className="flex gap-2.5 text-[15px] leading-relaxed text-ink-2">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-gold/20">
                    <Check className="size-3.5 text-gold-dark" />
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      ))}

      {(payment.length > 0 || notes.length > 0) && (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {payment.map((section) => {
            const methods = asList(asRecord(section.data).payments).filter(
              (item): item is string => typeof item === "string",
            );
            return (
              <Reveal key={section.id} variant="rise" className="h-full">
                <div className="flex h-full flex-col rounded-[1.25rem] bg-ink p-5 text-paper shadow-[0_24px_50px_-30px_rgba(15,26,44,0.55)] sm:p-7">
                  <div className="flex items-start gap-3.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-paper/10 text-gold">
                      <Wallet className="size-4.5" />
                    </span>
                    <div className="min-w-0">
                      {section.label && (
                        <div className="smallcaps text-gold">{section.label}</div>
                      )}
                      <h2 className="mt-1 text-[22px] font-semibold leading-snug tracking-tight">
                        {section.heading}
                      </h2>
                    </div>
                  </div>
                  {section.body && (
                    <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-paper/80">
                      {section.body}
                    </p>
                  )}
                  {methods.length > 0 && (
                    <div className="mt-5 border-t border-paper/15 pt-5">
                      <div className="smallcaps text-paper/60">
                        {t.service.paymentMethods}
                      </div>
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {methods.map((method) => (
                          <li
                            key={method}
                            className="rounded-full border border-paper/20 bg-paper/5 px-3.5 py-1.5 text-sm font-medium"
                          >
                            {paymentLabel(method, locale)}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <Link
                    href="/book"
                    className="sheen press group mt-6 inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-gold-light"
                  >
                    {t.contact.bookAppointment}
                    <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </Reveal>
            );
          })}

          {notes.length > 0 && (
            <div className="grid gap-4">
              {notes.map((section, index) => (
                <Reveal key={section.id} variant="rise" index={index}>
                  <article className="luxe lift p-5 sm:p-6">
                    {section.label && (
                      <div className="smallcaps text-gold-dark">{section.label}</div>
                    )}
                    <h2 className="mt-1.5 text-[19px] font-semibold leading-snug tracking-tight">
                      {section.heading}
                    </h2>
                    {section.body && (
                      <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed text-ink-3">
                        {section.body}
                      </p>
                    )}
                  </article>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      )}

      {rest.length > 0 &&
        rest.map((section) =>
          asRecord(section.data).sectionHeader === true ? (
            <SectionHeading
              key={section.id}
              eyebrow={section.label || undefined}
              title={section.heading}
              sub={section.body || undefined}
            />
          ) : (
            <ContentSections key={section.id} sections={[section]} />
          ),
        )}
    </div>
  );
}
