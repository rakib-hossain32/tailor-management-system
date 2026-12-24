import type { Locale } from "../locale";
import { normalizeDigits } from "@/lib/units";
import { shellEn } from "./shell";
import { adminCoreEn } from "./admin-core";
import { adminOpsEn } from "./admin-ops";
import { adminShopEn } from "./admin-shop";
import { workerEn } from "./worker";
import { measurementEn } from "./measurement";

/**
 * Dashboard bilingual system (v30) — admin + worker, বাংলা / English.
 *
 * Modular by area: each dictionary module owns one part of the
 * dashboard (shell, admin core, operations, shop settings, worker,
 * measurement). The Bengali source string is the key, so Bengali view
 * renders exactly the string written in the component (zero drift),
 * and English view renders the module's translation. Same cookie and
 * server-side rendering as the public site (v19): only the chosen
 * language is sent, so dashboards stay light.
 *
 * Dynamic values use {name} placeholders:
 *   dt(locale, "মোট {n}টি অর্ডার", { n: digits(locale, count) })
 */
const EN: Record<string, string> = {
  ...shellEn,
  ...adminCoreEn,
  ...adminOpsEn,
  ...adminShopEn,
  ...workerEn,
  ...measurementEn,
};

export type DtVars = Record<string, string | number>;

export function dt(locale: Locale, bn: string, vars?: DtVars): string {
  let out = locale === "en" ? (EN[bn] ?? bn) : bn;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
  }
  // English view never shows Bengali digits inside translated text.
  if (locale === "en") out = normalizeDigits(out);
  return out;
}

/** Bound translator for a known locale (server pages). */
export function makeDt(locale: Locale) {
  return (bn: string, vars?: DtVars) => dt(locale, bn, vars);
}
