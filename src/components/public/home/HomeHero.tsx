import type { PublicGarment, PublicSection, PublicShop } from "@/server/cms/types";
import { asList, asRecord } from "./content";
import { HeroBackdrop } from "./hero/HeroBackdrop";
import { HeroOverlay } from "./hero/HeroOverlay";
import { HeroMotion } from "./hero/HeroMotion";

/**
 * Hero (v21) — the tailor's table: one unified full-bleed scene of
 * dark fabric, a chalked garment outline and a gold thread stitching
 * itself across the seam on scroll, copy woven over the scene.
 * Deliberately NEVER the split layout (text one side, picture the
 * other) — the owner's hard rule. Mobile first.
 * Composed from the modules in ./hero — nothing else lives here.
 */
export function HomeHero({ section, title, intro, shop, showPromises = true }: {
  section?: PublicSection;
  title: string;
  intro: string;
  shop: PublicShop;
  garments?: PublicGarment[];
  /** False when the stats strip below carries the figures (v20 dedupe). */
  showPromises?: boolean;
}) {
  const data = asRecord(section?.data);
  const promises = asList(data.promises).map(asRecord);
  const heading = section?.heading || title;
  const image = section?.imageUrl || shop.heroUrl;

  return (
    <section data-hero-scene className="relative isolate flex min-h-[92svh] sm:min-h-[100svh] flex-col overflow-hidden bg-ink text-paper">
      <HeroBackdrop image={image} alt={heading} />
      <HeroOverlay
        label={section?.label || section?.subtitle || shop.nameEn}
        heading={heading}
        body={section?.body || intro}
        promises={showPromises ? promises : []}
      />
      <HeroMotion />
    </section>
  );
}
