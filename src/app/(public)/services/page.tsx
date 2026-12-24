import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { publicPageMetadata } from "@/lib/public-page";
import { SectionHead } from "@/components/public/PublicPage";
import { ServiceDetails } from "@/components/public/ServiceDetails";
import { ServiceCards } from "@/components/public/ServiceCard";
import { GarmentServiceCard } from "@/components/public/GarmentServiceCard";
import { matchGarmentName } from "@/lib/garment-match";
import { asRecord } from "@/components/public/home/content";
import { SectionHeading } from "@/components/public/SectionHeading";

export async function generateMetadata() {
  return publicPageMetadata("services");
}

/**
 * সার্ভিস ও মূল্য — the owner's editorial service cards when published,
 * otherwise the live garment catalog (name, price, delivery days all
 * from admin). Either way the price shown is the owner's own figure.
 */
export default async function ServicesPage() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const snapshot = await getPublicSiteSnapshot(locale);
  const page = snapshot.pages.services;
  const editorialServices =
    page?.sections.filter((section) => section.kind === "service") ?? [];
  const details =
    page?.sections.filter(
      (section) =>
        section.kind !== "service" && section.data.sectionKey !== "offerings",
    ) ?? [];
  const offeringsHeading = page?.sections.find(
    (section) => section.data.sectionKey === "offerings",
  );
  // Garments no editorial card covers still get a card, so every
  // সার্ভিসের বিবরণ edit is visible (v37 audit: পায়জামা was missing).
  const coveredCodes = new Set(
    editorialServices
      .map((section) => asRecord(section.data).code)
      .filter((code): code is string => typeof code === "string"),
  );
  const coveredNames = new Set(
    editorialServices
      .map((section) => matchGarmentName(section.heading, snapshot.garments))
      .filter((name): name is string => Boolean(name)),
  );
  const uncoveredGarments = snapshot.garments.filter(
    (garment) => !coveredCodes.has(garment.code) && !coveredNames.has(garment.nameBn),
  );

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 sm:py-16">
      <SectionHead
        eyebrow={t.service.eyebrow}
        title={page?.title || t.service.title}
        sub={page?.intro || undefined}
      />

      {editorialServices.length > 0 ? (
        <>
          {offeringsHeading && (
            <div className="mb-10 max-w-3xl">
              <SectionHeading
                eyebrow={offeringsHeading.label || undefined}
                title={offeringsHeading.heading}
                sub={offeringsHeading.body || undefined}
              />
            </div>
          )}
          <ServiceCards sections={editorialServices} garments={snapshot.garments} />
          {uncoveredGarments.length > 0 && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {uncoveredGarments.map((garment, index) => (
                <GarmentServiceCard key={garment.id} garment={garment} index={index} />
              ))}
            </div>
          )}
        </>
      ) : snapshot.garments.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {snapshot.garments.map((garment, index) => (
            <GarmentServiceCard key={garment.id} garment={garment} index={index} />
          ))}
        </div>
      ) : (
        <p className="luxe p-5 text-ink-3">
          {t.service.empty}
        </p>
      )}

      {details.length > 0 && (
        <div className="mt-10">
          <ServiceDetails sections={details} />
        </div>
      )}
    </section>
  );
}
