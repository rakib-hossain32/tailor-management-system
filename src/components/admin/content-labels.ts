/**
 * Bengali labels for the website-content editor.
 *
 * The public site stores pages/sections by English slug/kind in the
 * database, but the owner should never have to read those codes: every
 * dropdown and list in ওয়েবসাইটের লেখা-ছবি shows these Bengali names,
 * so e.g. the "৩২+ বছর" statistic is found under
 * হোম পাতা · সংখ্যা/পরিসংখ্যান and a testimonial under
 * হোম পাতা · কাস্টমারের মতামত.
 *
 * Bilingual (v30): these Bengali labels are dictionary keys — render
 * sites wrap them in t() (useDt/makeDt) and admin-shop.ts carries the
 * English for every value below.
 */
export const PAGE_BN: Record<string, string> = {
  home: "হোম পাতা",
  about: "আমাদের সম্পর্কে",
  services: "সার্ভিস ও মূল্য",
  gallery: "গ্যালারি",
  contact: "যোগাযোগ",
  "how-it-works": "কীভাবে কাজ করে",
  terms: "শর্তাবলি",
  privacy: "গোপনীয়তা",
};

export const SECTION_KIND_BN: Record<string, string> = {
  hero: "বড় শিরোনাম (হিরো)",
  statistic: "সংখ্যা/পরিসংখ্যান",
  testimonial: "কাস্টমারের মতামত",
  benefit: "সুবিধা",
  process: "কাজের ধাপ",
  paragraph: "অনুচ্ছেদ",
  team: "দলের সদস্য",
  milestone: "ইতিহাসের ঘটনা",
  faq: "সাধারণ প্রশ্ন",
  policy: "নিয়ম/নীতি",
  service: "সার্ভিসের কার্ড",
  tracking: "অর্ডার ট্র্যাকিং অংশ",
  cta: "ডাক/বাটনের অংশ",
  showroom: "দোকান/শোরুমের তথ্য",
};

export const pageBn = (slug: string) => PAGE_BN[slug] ?? slug;
export const sectionKindBn = (kind: string) => SECTION_KIND_BN[kind] ?? kind;
