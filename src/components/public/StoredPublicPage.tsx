import { getPublicSiteSnapshot } from "@/server/cms/service";
import { SectionHead } from "@/components/public/PublicPage";
import { Reveal } from "@/components/public/motion/Reveal";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { digits } from "@/lib/i18n/format";

/**
 * শর্তাবলি / গোপনীয়তা (v20) — editorial narrow-column typography:
 * numbered clauses with hairline rules, a sticky mini table of
 * contents on desktop, FAQ sections as the single-open accordion.
 * No giant text cards. All wording is owner-edited CMS content.
 */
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
  const sections = [...(page?.sections ?? [])].sort((a, b) => a.position - b.position);
  const clauses = sections.filter((s) => s.kind !== "faq");
  const faqs = sections.filter((s) => s.kind === "faq" && s.heading.trim());

  return (
    <section className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6 sm:py-16">
      <SectionHead
        eyebrow={title}
        title={page?.title || title}
        sub={page?.intro || undefined}
      />
      {sections.length ? (
        <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-14">
          <aside className="hidden lg:block">
            <nav aria-label={t.stored.contents} className="sticky top-28">
              <div className="smallcaps mb-3 text-gold-dark">{t.stored.contents}</div>
              <ol className="space-y-1 border-l border-ink/10">
                {clauses.map((section, index) => (
                  <li key={section.id}>
                    <a
                      href={`#clause-${index + 1}`}
                      className="press -ml-px block border-l-2 border-transparent py-1.5 pl-4 text-[14px] leading-snug text-ink-3 transition hover:border-gold hover:text-ink"
                    >
                      <span className="num mr-2 text-gold-dark">
                        {digits(locale, String(index + 1).padStart(2, "0"))}
                      </span>
                      {section.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </aside>
          <div className="min-w-0 max-w-[720px]">
            {clauses.map((section, index) => (
              <Reveal key={section.id} variant="rise" index={index % 3}>
                <article
                  id={`clause-${index + 1}`}
                  className="scroll-mt-28 border-t border-ink/10 py-6 first:border-t-0 first:pt-0"
                >
                  <div className="flex items-baseline gap-3">
                    <span className="num text-[15px] font-semibold text-gold-dark">
                      {digits(locale, String(index + 1).padStart(2, "0"))}
                    </span>
                    <h2 className="text-[21px] font-semibold leading-snug tracking-tight">
                      {section.heading}
                    </h2>
                  </div>
                  {section.label && (
                    <div className="smallcaps mt-2 pl-9 text-stone">
                      {digits(locale, section.label)}
                    </div>
                  )}
                  {section.body && (
                    <p className="mt-2.5 whitespace-pre-line pl-9 text-[15.5px] leading-[1.85] text-ink-3">
                      {section.body}
                    </p>
                  )}
                </article>
              </Reveal>
            ))}
            {faqs.length > 0 && (
              <Reveal variant="rise" className="mt-4">
                <FaqAccordion
                  items={faqs.map((s) => ({ id: s.id, heading: s.heading, body: s.body }))}
                />
              </Reveal>
            )}
          </div>
        </div>
      ) : (
        <p className="luxe max-w-[720px] p-5 text-ink-3">{t.stored.empty}</p>
      )}
    </section>
  );
}
