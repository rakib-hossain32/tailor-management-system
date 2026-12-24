import type { Locale } from "../locale";
import { bn, type Dictionary } from "./bn";
import { en } from "./en";

export type { Dictionary };

export const DICTIONARIES: Record<Locale, Dictionary> = { bn, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
