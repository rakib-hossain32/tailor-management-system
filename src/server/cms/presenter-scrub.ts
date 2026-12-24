import "server-only";
import type { Locale } from "@/lib/i18n/locale";

/**
 * The old placeholder hotline must never reach a visitor (v20) —
 * scrubbed from every presented string, so even a live database
 * still holding it in CMS content cannot show it. Owner-entered
 * real numbers are untouched; phone UI hides when unset.
 */
const DUMMY_NUMBER = /০১৭১১[-\s]?০০০০০১|01711[-\s]?000001/g;
export const scrubDummy = (text: string) =>
  text.replace(DUMMY_NUMBER, "").replace(/[ \t]{2,}/g, " ").trim();

/**
 * Language purity (v21): known stray-English fragments from the old
 * seed must never show inside Bengali text, even when the live
 * database still holds them (owner caught "fit_adjusted" inside the
 * কেন অনন্য card). Bengali view only; English view and owner-entered
 * real names (bKash, order codes) are untouched.
 */
const BN_PURITY: Array<[RegExp, string]> = [
  [/\s*\(?`?fit_adjusted`?\)?/g, ""],
  [/\s*\(sms_opt_in\)/g, ""],
  [/Bespoke Standard/g, "বেসপোক মান"],
  [/\bWhatsApp\b/g, "হোয়াটসঅ্যাপ"],
  [/\bSMS\b/g, "এসএমএস"],
  [/\s*\(QC\)/g, ""],
  [/\bQC\b/g, "মান যাচাই"],
];
export const scrubText = (text: string, locale: Locale) => {
  let out = scrubDummy(text);
  if (locale === "bn")
    for (const [pattern, replacement] of BN_PURITY)
      out = out.replace(pattern, replacement);
  return out.replace(/[ \t]{2,}/g, " ").trim();
};
export const scrubValue = (value: unknown, locale: Locale): unknown => {
  if (typeof value === "string") return scrubText(value, locale);
  if (Array.isArray(value)) return value.map((entry) => scrubValue(entry, locale));
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [
        k,
        scrubValue(v, locale),
      ]),
    );
  return value;
};

export function localizeData(
  data: Record<string, unknown>,
  enData: Record<string, unknown> | undefined,
): Record<string, unknown> {
  if (!enData) return data;
  return { ...data, ...enData };
}
