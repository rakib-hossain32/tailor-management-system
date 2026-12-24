import Image from "next/image";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { LoginForm } from "@/components/LoginForm";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { Reveal } from "@/components/public/motion/Reveal";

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
    <section className="mx-auto grid max-w-[1040px] items-center gap-6 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-10">
      <div>
        <h1 className="mb-4 text-[30px] font-semibold tracking-tight">{name}</h1>
        {shop.heroUrl && (
          <Image src={shop.heroUrl} width={1536} height={1024} alt={name} loading="eager" sizes="(max-width: 1024px) 100vw, 50vw" className="h-64 w-full rounded-3xl object-cover shadow-[0_24px_50px_-30px_rgba(15,26,44,0.5)] sm:h-80" />
        )}
      </div>
      <Reveal variant="slide-right"><div className="luxe p-5 sm:p-7">
        <h2 className="text-[26px] font-semibold tracking-tight">{t.login.title}</h2>
        <p className="mt-3 mb-6 text-ink-3">{t.login.sub}</p>
        <LoginForm />
      </div></Reveal>
    </section>
  );
}
