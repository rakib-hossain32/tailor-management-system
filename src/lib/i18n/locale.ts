/**
 * Public-site language (v19). Two languages only: English (default, owner 2026-12-24) and
 * Bengali. The visitor's choice lives in one cookie; the server renders
 * ONLY the chosen language, so pages stay as light and fast as before —
 * no double payload, no client-side translation widget.
 */
export type Locale = "bn" | "en";

export const LOCALES: Locale[] = ["bn", "en"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "tailor-lang";

export function parseLocale(value: string | null | undefined): Locale {
  return value === "bn" ? "bn" : "en";
}

export function ogLocale(locale: Locale): string {
  return locale === "en" ? "en_US" : "bn_BD";
}
