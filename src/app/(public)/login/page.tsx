import Image from "next/image";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { LoginForm } from "@/components/LoginForm";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";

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
    <section className="mx-auto grid max-w-[1100px] items-start gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2">
      <div>
        <h1 className="mb-5 text-[34px]">{name}</h1>
        {shop.heroUrl && (
          <Image src={shop.heroUrl} width={1536} height={1024} alt={name} loading="eager" sizes="(max-width: 1024px) 100vw, 50vw" className="h-80 w-full rounded-xl object-cover" />
        )}
      </div>
      <div className="paper-card p-6 sm:p-8">
        <h2 className="text-[30px]">{t.login.title}</h2>
        <p className="mt-3 mb-6 text-ink-3">{t.login.sub}</p>
        <LoginForm />
      </div>
    </section>
  );
}
