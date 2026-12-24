import { TrackForm } from "@/components/TrackForm";
import { SectionHead } from "@/components/public/PublicPage";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { Reveal } from "@/components/public/motion/Reveal";

export async function generateMetadata() {
  const t = getDictionary(await getLocale());
  return { title: t.track.metaTitle, robots: { index: false, follow: false } };
}

export default async function TrackPage() {
  const t = getDictionary(await getLocale());
  return (
    <section className="mx-auto max-w-[900px] px-4 py-12 sm:px-6 sm:py-16">
      <SectionHead eyebrow={t.track.eyebrow} title={t.track.title} sub={t.track.sub} />
      <Reveal variant="scale"><TrackForm /></Reveal>
    </section>
  );
}
