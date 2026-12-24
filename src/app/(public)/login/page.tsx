import Link from "next/link";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { LoginForm } from "@/components/LoginForm";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { AuthShell } from "@/components/public/auth/AuthShell";

export async function generateMetadata() {
  const t = getDictionary(await getLocale());
  return { title: t.login.metaTitle, robots: { index: false, follow: false } };
}

export default async function LoginPage() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const { shop } = await getPublicSiteSnapshot(locale);
  const name = locale === "en" ? shop.nameEn || shop.nameBn : shop.nameBn || shop.nameEn;
  return (
    <AuthShell
      shopName={name}
      eyebrow={t.login.eyebrow}
      heading={t.login.heading}
      sub={t.login.sub}
      points={t.login.points}
      footer={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14.5px]">
          <span className="text-ink-3">{t.login.newCustomer}</span>
          <Link href="/register" className="chalk-link font-medium text-gold-dark">
            {t.login.registerLink}
          </Link>
          <Link href="/staff-login" className="chalk-link ml-auto text-ink-3">
            {t.login.staffLink}
          </Link>
        </div>
      }
    >
      <h2 className="text-[24px] font-semibold leading-snug tracking-tight">{t.login.title}</h2>
      <p className="mt-1.5 mb-5 text-[14px] leading-relaxed text-ink-3">{t.login.codeNote}</p>
      <LoginForm />
    </AuthShell>
  );
}
