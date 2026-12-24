import "server-only";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { shopHours, shopSettings } from "@/db/content-schema";

/**
 * ONE source of truth for shop identity.
 *
 * History: shop info lived in two places — the typed shop_settings
 * table (written by the CMS/settings) and a legacy JSON blob in
 * settings.key='shop' (read by the PDFs and the old settings page).
 * They disagreed, so renaming the shop in settings did not change
 * the invoice. This reader prefers shop_settings and falls back to
 * the legacy blob field-by-field, and every consumer (sidebar,
 * PDFs, payroll page, worker shell) goes through here.
 */

export interface ShopProfile {
  nameBn: string;
  nameEn: string;
  tagline: string;
  address: string;
  phone: string;
  email: string;
  whatsapp: string;
  facebookUrl: string;
  foundedYear: number | null;
  invoiceFooter: string;
  /** Human line like "সকাল ১০টা – রাত ৯টা · শুক্রবার বন্ধ" built from shop_hours. */
  hoursLine: string;
}

const WEEKDAY_BN = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];

function minuteLabel(minute: number): string {
  const h24 = Math.floor(minute / 60);
  const m = minute % 60;
  const period = h24 < 12 ? "সকাল" : h24 < 17 ? "দুপুর" : h24 < 20 ? "বিকেল" : "রাত";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const bn = (n: number) => String(n).replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
  return m === 0 ? `${period} ${bn(h12)}টা` : `${period} ${bn(h12)}:${bn(m)}`;
}

export async function getShopProfile(): Promise<ShopProfile> {
  const [shopRows, legacyRows, hourRows] = await Promise.all([
    db.select().from(shopSettings).where(eq(shopSettings.id, 1)).limit(1),
    db.select().from(settings).where(eq(settings.key, "shop")).limit(1),
    db.select().from(shopHours).orderBy(asc(shopHours.weekday)),
  ]);
  const shop = shopRows[0];
  const legacy = (legacyRows[0]?.value ?? {}) as Record<string, string>;

  const open = hourRows.filter((h) => !h.closed);
  const closedDays = hourRows.filter((h) => h.closed).map((h) => WEEKDAY_BN[h.weekday]);
  let hoursLine = legacy.hours ?? "";
  if (open.length) {
    const first = open[0];
    const sameEveryDay = open.every(
      (h) => h.opensAtMinute === first.opensAtMinute && h.closesAtMinute === first.closesAtMinute,
    );
    hoursLine = sameEveryDay
      ? `${minuteLabel(first.opensAtMinute)} – ${minuteLabel(first.closesAtMinute)}`
      : open
          .map((h) => `${WEEKDAY_BN[h.weekday]} ${minuteLabel(h.opensAtMinute)}–${minuteLabel(h.closesAtMinute)}`)
          .join(" · ");
    if (closedDays.length) hoursLine += ` · ${closedDays.join(", ")} বন্ধ`;
  }

  return {
    nameBn: shop?.nameBn || legacy.name_bn || "রহমান টেইলার্স",
    nameEn: shop?.nameEn || legacy.name_en || "",
    tagline: shop?.tagline || legacy.tagline || "",
    address: shop?.address || legacy.address || "",
    phone: shop?.phone || legacy.phone || "",
    email: shop?.email || legacy.email || "",
    whatsapp: shop?.whatsapp || "",
    facebookUrl: shop?.facebookUrl || "",
    foundedYear: shop?.foundedYear ?? null,
    invoiceFooter: shop?.invoiceFooter || legacy.invoice_footer || "",
    hoursLine,
  };
}
