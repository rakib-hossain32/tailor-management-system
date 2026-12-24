import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { settings } from "@/db/schema";
import { ApiError } from "@/lib/api-route";
import type { StaffSession } from "@/lib/access";
import { recordAudit } from "@/server/audit";

/**
 * Owner customization, stored as one JSON document in the settings
 * table (key "customization") — no schema migration needed, and every
 * value here is consumed somewhere real:
 *  - accentColor      → --color-gold override in the root layout
 *                       (admin + public site recolour instantly)
 *  - logoUrl          → sidebar, mobile header, public header logo
 *  - smsTemplates     → rendered into notification log rows when an
 *                       order/appointment event fires
 *  - smsEnabled       → master switch for creating those messages
 *  - defaultDeliveryDays / trialDaysBefore → new-order date defaults
 *  - receiptFooter    → printed at the foot of invoice PDFs
 *                       (falls back to shop invoiceFooter when empty)
 */

export interface SmsTemplates {
  orderConfirmed: string;
  orderReady: string;
  orderDelivered: string;
  appointmentConfirmed: string;
}

export interface Customization {
  accentColor: string;
  logoUrl: string;
  smsEnabled: boolean;
  smsTemplates: SmsTemplates;
  defaultDeliveryDays: number;
  trialDaysBefore: number;
  receiptFooter: string;
}

export const DEFAULT_CUSTOMIZATION: Customization = {
  accentColor: "#c9961a",
  logoUrl: "",
  smsEnabled: true,
  smsTemplates: {
    orderConfirmed:
      "প্রিয় {name}, আপনার অর্ডার {order} নিশ্চিত হয়েছে। ডেলিভারির তারিখ: {date}। বকেয়া: ৳{due}। — {shop}",
    orderReady:
      "প্রিয় {name}, আপনার অর্ডার {order} তৈরি। দোকান থেকে সংগ্রহ করুন। বকেয়া: ৳{due}। — {shop}",
    orderDelivered:
      "প্রিয় {name}, অর্ডার {order} ডেলিভারি সম্পন্ন হয়েছে। আমাদের সঙ্গে থাকার জন্য ধন্যবাদ। — {shop}",
    appointmentConfirmed:
      "প্রিয় {name}, আপনার মাপের বুকিং নিশ্চিত হয়েছে। সময়: {date}। — {shop}",
  },
  defaultDeliveryDays: 7,
  trialDaysBefore: 2,
  receiptFooter: "",
};

const KEY = "customization";

function sanitize(raw: unknown): Customization {
  const base = structuredClone(DEFAULT_CUSTOMIZATION);
  if (!raw || typeof raw !== "object") return base;
  const v = raw as Record<string, unknown>;
  if (typeof v.accentColor === "string" && /^#[0-9a-fA-F]{6}$/.test(v.accentColor))
    base.accentColor = v.accentColor.toLowerCase();
  // Only https or site-relative logo URLs; anything else (javascript:,
  // data:, plain http) is dropped so settings can never break the site.
  if (typeof v.logoUrl === "string" && (/^https:\/\//i.test(v.logoUrl.trim()) || v.logoUrl.trim().startsWith("/")))
    base.logoUrl = v.logoUrl.trim().slice(0, 1000);
  if (typeof v.smsEnabled === "boolean") base.smsEnabled = v.smsEnabled;
  if (v.smsTemplates && typeof v.smsTemplates === "object") {
    const t = v.smsTemplates as Record<string, unknown>;
    for (const k of Object.keys(base.smsTemplates) as (keyof SmsTemplates)[]) {
      if (typeof t[k] === "string" && t[k].trim())
        base.smsTemplates[k] = (t[k] as string).slice(0, 1000);
    }
  }
  if (typeof v.defaultDeliveryDays === "number" && v.defaultDeliveryDays >= 1 && v.defaultDeliveryDays <= 90)
    base.defaultDeliveryDays = Math.round(v.defaultDeliveryDays);
  if (typeof v.trialDaysBefore === "number" && v.trialDaysBefore >= 0 && v.trialDaysBefore <= 30)
    base.trialDaysBefore = Math.round(v.trialDaysBefore);
  if (typeof v.receiptFooter === "string")
    base.receiptFooter = v.receiptFooter.slice(0, 2000);
  return base;
}

export async function getCustomization(): Promise<Customization> {
  try {
    const rows = await db
      .select()
      .from(settings)
      .where(eq(settings.key, KEY))
      .limit(1);
    return sanitize(rows[0]?.value);
  } catch {
    // Settings must never take the whole site down.
    return structuredClone(DEFAULT_CUSTOMIZATION);
  }
}

export async function saveCustomization(
  actor: StaffSession,
  patch: Partial<Customization>,
): Promise<Customization> {
  if (!["owner", "manager"].includes(actor.role))
    throw new ApiError(403, "FORBIDDEN", "সেটিংস বদলানোর অনুমতি নেই");
  const current = await getCustomization();
  const next = sanitize({
    ...current,
    ...patch,
    smsTemplates: { ...current.smsTemplates, ...(patch.smsTemplates ?? {}) },
  });
  await db.transaction(async (tx) => {
    await tx
      .insert(settings)
      .values({ key: KEY, value: next, updatedAt: new Date() })
      .onConflictDoUpdate({
        target: settings.key,
        set: { value: next, updatedAt: new Date() },
      });
    await recordAudit(tx, {
      actorId: actor.userId,
      action: "update",
      entity: "customization",
      entityId: KEY,
    });
  });
  return next;
}

/** Render an SMS template with {name} {order} {due} {date} {shop}. */
export function renderSmsTemplate(
  template: string,
  vars: { name?: string; order?: string; due?: string; date?: string; shop?: string },
): string {
  return template
    .replaceAll("{name}", vars.name ?? "")
    .replaceAll("{order}", vars.order ?? "")
    .replaceAll("{due}", vars.due ?? "০")
    .replaceAll("{date}", vars.date ?? "")
    .replaceAll("{shop}", vars.shop ?? "")
    .replace(/\s+/g, " ")
    .trim();
}
