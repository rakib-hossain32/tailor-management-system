import Link from "next/link";
import { CalendarCheck, PhoneCall } from "lucide-react";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { digits } from "@/lib/i18n/format";
import { AuthShell } from "@/components/public/auth/AuthShell";

/**
 * Registration guidance (v24). There is deliberately no self-service
 * signup form: a customer account is created when the shop adds the
 * person to the customer book (booking → খাতায় নিন), and the same
 * phone number then logs in with a 6-digit code. This page makes that
 * path clear instead of inventing an insecure parallel auth.
 */
export async function generateMetadata() {
  const t = getDictionary(await getLocale());
  return { title: t.login.register.metaTitle, robots: { index: false, follow: false } };
}

export default async function RegisterPage() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const r = t.login.register;
  const { shop } = await getPublicSiteSnapshot(locale);
  const name = locale === "en" ? shop.nameEn || shop.nameBn : shop.nameBn || shop.nameEn;
  return (
    <AuthShell
      shopName={name}
      eyebrow={r.eyebrow}
      heading={r.heading}
      sub={r.sub}
      points={t.login.points}
      footer={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14.5px]">
          <span className="text-ink-3">{r.haveAccount}</span>
          <Link href="/login" className="chalk-link font-medium text-gold-dark">
            {r.loginLink}
          </Link>
          <span className="ml-auto text-[13px] text-stone">{r.note}</span>
        </div>
      }
    >
      <ol className="space-y-4">
        {r.steps.map((step, i) => (
          <li key={step.title} className="flex gap-3.5">
            <span className="num grid size-8 shrink-0 place-items-center rounded-full bg-ink text-[15px] font-semibold text-gold ring-1 ring-gold/50">
              {locale === "bn" ? "১২৩"[i] : i + 1}
            </span>
            <div className="min-w-0 pt-0.5">
              <h2 className="text-[16.5px] font-semibold leading-snug">{step.title}</h2>
              <p className="mt-0.5 text-[14px] leading-relaxed text-ink-3">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
      {/* Stacked full-width, never side-by-side: the call button carries
          label + phone number, so in a half-width column the text wrapped
          to two lines and burst the fixed-height pill (owner, v25). */}
      <div className="mt-6 grid gap-2.5">
        <Link
          href="/book"
          className="press sheen inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-gold px-4 text-[14.5px] font-semibold text-ink shadow-[0_14px_28px_-16px_rgba(201,150,26,0.9)] sm:text-[15px]"
        >
          <CalendarCheck className="size-4.5 shrink-0" />
          {r.bookCta}
        </Link>
        {shop.phone && (
          <a
            href={`tel:${shop.phone}`}
            className="press sheen sheen-soft inline-flex min-h-12 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-ink/25 px-3 text-[14.5px] font-medium hover:bg-ink/5 sm:gap-2 sm:px-4 sm:text-[15px]"
          >
            <PhoneCall className="size-4.5 shrink-0 text-gold-dark" />
            {r.callCta}
            <span className="num">{digits(locale, shop.phone)}</span>
          </a>
        )}
      </div>
    </AuthShell>
  );
}
