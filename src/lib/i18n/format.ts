import { bnNumber, bnTaka, dateBn, taka } from "@/lib/format";
import { normalizeDigits } from "@/lib/units";
import type { Locale } from "./locale";

/**
 * Locale-aware display formatting for the public site. Bengali view keeps
 * Bengali digits (Tiro Bangla .num); English view uses English digits.
 * Order numbers stay Latin .code in both languages.
 */
export function digits(locale: Locale, value: number | string): string {
  return locale === "bn" ? bnNumber(value) : normalizeDigits(String(value));
}

export function money(locale: Locale, amount: number | string | null | undefined): string {
  return locale === "bn" ? bnTaka(amount) : taka(amount);
}

const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function dateLong(locale: Locale, value: string | Date | null | undefined): string {
  if (locale === "bn") return digits(locale, dateBn(value));
  if (!value) return "—";
  const d = value instanceof Date ? value : new Date(value.length === 10 ? `${value}T00:00:00` : value);
  if (!Number.isFinite(d.getTime())) return "—";
  return `${d.getDate()} ${MONTHS_EN[d.getMonth()]} ${d.getFullYear()}`;
}

export function relativeDay(locale: Locale, iso: string): string {
  const target = new Date(`${iso}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const n = Math.round((target.getTime() - today.getTime()) / 86_400_000);
  if (locale === "bn") {
    if (n === 0) return "আজ";
    if (n === 1) return "কাল";
    if (n === -1) return "গতকাল";
    if (n < 0) return `${digits(locale, Math.abs(n))} দিন আগে`;
    return `${digits(locale, n)} দিন পরে`;
  }
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n === -1) return "Yesterday";
  if (n < 0) return `${Math.abs(n)} days ago`;
  return `in ${n} days`;
}

/** "10:30" slot → সকাল ১০:৩০ (bn) / 10:30 AM (en). */
export function slotLabel(locale: Locale, slot: string): string {
  const [hourRaw, minuteRaw] = slot.split(":").map(Number);
  if (!Number.isFinite(hourRaw)) return slot;
  const minute = minuteRaw || 0;
  const hour12 = hourRaw % 12 === 0 ? 12 : hourRaw % 12;
  const mins = String(minute).padStart(2, "0");
  if (locale === "en") {
    const period = hourRaw < 12 ? "AM" : "PM";
    return minute === 0 ? `${hour12} ${period}` : `${hour12}:${mins} ${period}`;
  }
  const period = hourRaw < 5 ? "রাত" : hourRaw < 12 ? "সকাল" : hourRaw < 16 ? "দুপুর" : hourRaw < 19 ? "বিকেল" : "রাত";
  return minute === 0
    ? `${period} ${digits(locale, hour12)}টা`
    : `${period} ${digits(locale, hour12)}:${digits(locale, mins)}`;
}
