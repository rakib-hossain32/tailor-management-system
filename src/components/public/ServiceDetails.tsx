import Link from "next/link";
import { ArrowRight, Check, Sparkles, Wallet } from "lucide-react";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { PublicSiteSnapshot } from "@/server/cms/types";
import { ContentSections } from "./ContentSections";
import { asList, asRecord } from "./home/content";
import { Reveal } from "./motion/Reveal";
import { SectionHeading } from "./SectionHeading";
import { WovenDecor } from "./WovenDecor";

type Section = PublicSiteSnapshot["pages"][string]["sections"][number];

/**
 * Bottom of /services: বিশেষ সেবাসমূহ + পেমেন্ট / বুকিং as ONE
 * dense elegant info strip (v23, owner: sparse text, little space,
 * tidy — not two big cards). One panel, paper half + ink half,
 * equal height by construction, compact padding, two-column
 * check list, payment chips + CTA. Stacks on phone. Owner-edited.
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

function CardHead({
  icon,
  label,
  heading,
  subtitle,
  dark = false,
}: {
  icon: React.ReactNode;
  label?: string | null;
  heading: string;
  subtitle?: string | null;
  dark?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`flex size-9 shrink-0 items-center justify-center rounded-full ${
          dark ? "bg-paper/10 text-gold" : "bg-ink text-gold"
        }`}
      >
        {icon}
      </span>
      <div className="min-w-0">
        {label && (
          <div className={`smallcaps ${dark ? "text-gold" : "text-gold-dark"}`}>
            {label}
          </div>
        )}
        <h2 className="text-[20px] font-semibold leading-snug tracking-tight">
          {heading}
        </h2>
        {subtitle && (
          <p className={`text-sm ${dark ? "text-paper/70" : "text-stone"}`}>
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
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
  const pair = [...special, ...payment];

  return (
    <div className="space-y-4">
      {pair.length > 0 && (
        <Reveal variant="rise">
          <div
            className={`grid overflow-hidden rounded-[1.25rem] shadow-[0_24px_50px_-34px_rgba(15,26,44,0.5)] ring-1 ring-ink/10 ${
              pair.length > 1 ? "lg:grid-cols-[1.15fr_0.85fr]" : ""
            }`}
          >
            {special.map((section) => (
              <div key={section.id} className="hero-fabric relative overflow-hidden p-5 pb-7 text-paper">
                <WovenDecor />
                <div className="relative">
                <CardHead
                  dark
                  icon={<Sparkles className="size-4" />}
                  label={section.label}
                  heading={section.heading}
                  subtitle={section.subtitle}
                />
                <ul className="mt-3.5 grid gap-x-6 gap-y-2 border-t border-paper/15 pt-3.5 sm:grid-cols-2">
                  {lines(section.body).map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-2 text-[14.5px] leading-snug text-paper/88"
                    >
                      <span className="mt-0.5 flex size-[18px] shrink-0 items-center justify-center rounded-full bg-gold/20">
                        <Check className="size-3 text-gold" />
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
                </div>
              </div>
            ))}

            {payment.map((section) => {
              const methods = asList(asRecord(section.data).payments).filter(
                (item): item is string => typeof item === "string",
              );
              return (
                <div
                  key={section.id}
                  className="flex flex-col bg-ink p-5 text-paper"
                >
                  <CardHead
                    dark
                    icon={<Wallet className="size-4" />}
                    label={section.label}
                    heading={section.heading}
                    subtitle={section.subtitle}
                  />
                  {section.body && (
                    <p className="mt-3 whitespace-pre-line text-[14.5px] leading-relaxed text-paper/80">
                      {section.body}
                    </p>
                  )}
                  {methods.length > 0 && (
                    <ul className="mt-3.5 flex flex-wrap gap-1.5">
                      {methods.map((method) => (
                        <li
                          key={method}
                          className="rounded-full border border-paper/20 bg-paper/5 px-3 py-1 text-[13px] font-medium"
                        >
                          {paymentLabel(method, locale)}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-auto pt-4">
                    <Link
                      href="/book"
                      className="sheen press group inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 py-2 text-sm font-semibold text-ink transition hover:bg-gold-light"
                    >
                      {t.contact.bookAppointment}
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>
      )}

      {notes.length > 0 && (
        <div className="grid items-stretch gap-4 sm:grid-cols-2">
          {notes.map((section, index) => (
            <Reveal key={section.id} variant="rise" index={index} className="h-full">
              <article className="luxe lift h-full p-4 sm:p-5">
                {section.label && (
                  <div className="smallcaps text-gold-dark">{section.label}</div>
                )}
                <h2 className="mt-1 text-[18px] font-semibold leading-snug tracking-tight">
                  {section.heading}
                </h2>
                {section.body && (
                  <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-ink-3">
                    {section.body}
                  </p>
                )}
              </article>
            </Reveal>
          ))}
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
