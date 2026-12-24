import { BookForm } from "@/components/BookForm";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { ShopContactLine } from "@/components/ShopBrand";
import { SectionHead } from "@/components/public/PublicPage";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { pageMetadata } from "@/lib/seo";
export async function generateMetadata() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const { shop } = await getPublicSiteSnapshot(locale);
  return pageMetadata(shop, { title: t.book.metaTitle, description: t.book.metaDescription, path: "/book", locale });
}
export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ garment?: string | string[] }>;
}) {
  const sp = await searchParams;
  // Coming from a service card: /book?garment=পাঞ্জাবি preselects that
  // garment below. Several can be passed (repeat the parameter or
  // separate names with commas).
  const raw = sp.garment === undefined ? [] : Array.isArray(sp.garment) ? sp.garment : [sp.garment];
  const initialGarments = raw
    .flatMap((value) => value.split(","))
    .map((value) => value.trim())
    .filter(Boolean)
    .slice(0, 20);

  const locale = await getLocale();
  const t = getDictionary(locale);
  const snapshot = await getPublicSiteSnapshot(locale);
  // Active garments are managed in Admin Panel → ব্যবস্থাপনা → পোশাক ও মাপ.
  // Whatever the admin adds and activates there is what visitors can pick here.
  const garments = snapshot.garments.map((g) => ({ id: g.id, nameBn: g.nameBn, nameEn: g.nameEn }));
  return (
    <section className="mx-auto w-full max-w-[900px] px-3 py-8 sm:px-6 sm:py-12">
      <SectionHead eyebrow={t.book.eyebrow} title={t.book.title} sub={t.book.sub} />
      <BookForm garments={garments} initialGarments={initialGarments} />
      <p className="mt-6 text-ink-3">{t.book.contact}: <ShopContactLine className="text-gold-dark" /></p>
    </section>
  );
}
