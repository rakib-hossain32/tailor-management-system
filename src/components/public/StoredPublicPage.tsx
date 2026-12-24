import { getPublicSiteSnapshot } from "@/server/cms/service";
import { SectionHead } from "@/components/public/PublicPage";
import { ContentSections } from "@/components/public/ContentSections";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";

export async function StoredPublicPage({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const snapshot = await getPublicSiteSnapshot(locale);
  const page = snapshot.pages[slug];
  return (
    <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16">
      <SectionHead
        eyebrow={title}
        title={page?.title || title}
        sub={page?.intro || undefined}
      />
      {page?.sections.length ? (
        <ContentSections sections={page.sections} />
      ) : (
        <p className="rounded-3xl border border-ink/10 bg-[#fffdf9] p-6 text-ink-3">
          {t.stored.empty}
        </p>
      )}
    </section>
  );
}
