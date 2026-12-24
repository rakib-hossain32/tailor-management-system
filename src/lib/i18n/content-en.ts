/**
 * Owner-entered English for admin-editable public content (v19).
 * Stored as one JSON document in the settings table (key below), edited
 * from the same admin content editor beside each Bengali field. An empty
 * English field falls back to the Bengali text — never blank, never
 * auto-translated. No schema migration needed.
 */
export const CONTENT_EN_KEY = "content-en-v1";

export type SectionEn = {
  heading?: string;
  body?: string;
  subtitle?: string;
  label?: string;
  /** English for section.data lists/strings (features, benefits, button…). */
  data?: Record<string, unknown>;
};

export type ContentEn = {
  shop?: { tagline?: string; address?: string };
  pages?: Record<string, { title?: string; intro?: string; seoTitle?: string; seoDescription?: string }>;
  sections?: Record<string, SectionEn>;
  gallery?: Record<string, { title?: string; caption?: string; category?: string }>;
  services?: Record<string, { summary?: string; features?: string[] }>;
};

export function asContentEn(value: unknown): ContentEn {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as ContentEn;
}

/** English when the owner wrote it, otherwise the Bengali original. */
export function pickEn(english: string | undefined | null, bengali: string): string {
  return english && english.trim() ? english : bengali;
}
