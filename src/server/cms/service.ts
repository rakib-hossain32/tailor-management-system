import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { toPublicSiteSnapshot } from "./presenter";
import { loadPublicSiteData } from "./repository";
import type { PublicSiteSnapshot } from "./types";
import type { Locale } from "@/lib/i18n/locale";

export type { PublicSiteSnapshot } from "./types";

/**
 * Read editable public content at request time, presented in the
 * visitor's chosen language only (Bengali by default).
 */
export const getPublicSiteSnapshot = cache(
  async (locale: Locale = "bn"): Promise<PublicSiteSnapshot> => {
    await connection();
    return toPublicSiteSnapshot(await loadPublicSiteData(), locale);
  },
);
