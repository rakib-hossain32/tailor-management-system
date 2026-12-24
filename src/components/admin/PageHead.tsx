import Link from "next/link";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";

/**
 * Every admin page opens the same quiet way: a small eyebrow naming
 * the section, a large title that says what the page is for, and one
 * plain-Bengali line explaining why the page exists — so the owner
 * never has to guess. Primary actions sit right (below on phone,
 * full-width thumb targets).
 */
export async function PageHead({
  eyebrow,
  title,
  sub,
  actions,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  actions?: React.ReactNode;
}) {
  const t = makeDt(await getLocale());
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3 border-b border-dashed border-gold/50 pb-4">
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-gold" aria-hidden />
          <span className="smallcaps text-gold-dark">{t(eyebrow)}</span>
        </div>
        <h1 className="mt-1.5 text-[28px] leading-tight tracking-tight sm:text-4xl">
          {t(title)}
        </h1>
        {sub && (
          <p className="mt-1 max-w-2xl text-[15px] leading-relaxed text-ink-3">
            {t(sub)}
          </p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      )}
    </header>
  );
}

export function BackLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="chalk-link inline-block py-1 text-[14.5px] text-gold-dark"
    >
      {children}
    </Link>
  );
}

export function Empty({
  children,
  action,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="space-y-3 px-5 py-10 text-center">
      <p className="text-[15px] leading-relaxed text-ink-3">{children}</p>
      {action}
    </div>
  );
}
