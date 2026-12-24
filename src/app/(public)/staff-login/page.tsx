import Link from "next/link";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { StaffLoginForm } from "@/components/StaffLoginForm";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { digits } from "@/lib/i18n/format";
import { AuthShell } from "@/components/public/auth/AuthShell";

export async function generateMetadata() {
  const t = getDictionary(await getLocale());
  return { title: t.login.staff.metaTitle, robots: { index: false, follow: false } };
}

export default async function StaffLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const s = t.login.staff;
  const [{ shop }, { error }] = await Promise.all([getPublicSiteSnapshot(locale), searchParams]);
  const name = locale === "en" ? shop.nameEn || shop.nameBn : shop.nameBn || shop.nameEn;
  return (
    <AuthShell
      shopName={name}
      eyebrow={s.eyebrow}
      heading={s.heading}
      sub={s.sub}
      points={s.points}
      footer={
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14.5px]">
          <Link href="/" className="chalk-link text-ink-3">{s.website}</Link>
          <Link href="/login" className="chalk-link font-medium text-gold-dark">{s.customerLogin}</Link>
          {shop.phone && (
            <a href={`tel:${shop.phone}`} className="num chalk-link ml-auto text-ink-3">
              {digits(locale, shop.phone)}
            </a>
          )}
        </div>
      }
    >
      <h2 className="mb-5 text-[24px] font-semibold leading-snug tracking-tight">{s.title}</h2>
      <StaffLoginForm initialError={error} />
    </AuthShell>
  );
}
