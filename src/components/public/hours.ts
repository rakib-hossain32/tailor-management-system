import { bnNumber } from "@/lib/format";
import type { PublicShop } from "@/server/cms/types";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/lib/i18n/locale";

/**
 * Shop-hours presentation for the public site. The hours themselves are
 * owner-edited in admin settings (they also drive booking slots); this
 * module only formats them — grouped by identical days, Bengali digits,
 * সকাল/দুপুর/বিকেল/রাত instead of 24-hour figures.
 */

export const WEEKDAY_BN = [
  "রবিবার",
  "সোমবার",
  "মঙ্গলবার",
  "বুধবার",
  "বৃহস্পতিবার",
  "শুক্রবার",
  "শনিবার",
] as const;

type HourRow = PublicShop["hours"][number];

function minuteBn(minute: number): string {
  const normalized = minute % 1440;
  const hour24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period =
    hour24 < 5
      ? "রাত"
      : hour24 < 12
        ? "সকাল"
        : hour24 < 16
          ? "দুপুর"
          : hour24 < 19
            ? "বিকেল"
            : "রাত";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const time =
    mins === 0
      ? bnNumber(hour12)
      : `${bnNumber(hour12)}:${bnNumber(String(mins).padStart(2, "0"))}`;
  return `${period} ${time}`;
}

export type HourGroup = { days: string; time: string; closed: boolean };

function minuteEn(minute: number): string {
  const normalized = minute % 1440;
  const hour24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${hour12}:${String(mins).padStart(2, "0")} ${hour24 < 12 ? "AM" : "PM"}`;
}

/** Consecutive days with identical hours collapse into one line. */
export function groupedHours(hours: HourRow[], locale: Locale = "bn"): HourGroup[] {
  const t = getDictionary(locale).hours;
  const weekdays = t.weekdays;
  const minute = locale === "en" ? minuteEn : minuteBn;
  if (!hours.length) return [];
  const byWeekday = new Map(hours.map((row) => [row.weekday, row]));
  // Bangladeshi week starts Saturday.
  const order = [6, 0, 1, 2, 3, 4, 5];
  const rows = order
    .map((weekday) => byWeekday.get(weekday))
    .filter((row): row is HourRow => Boolean(row));

  const groups: HourGroup[] = [];
  for (const row of rows) {
    const time = row.closed
      ? t.closed
      : `${minute(row.opensAtMinute)} – ${minute(row.closesAtMinute)}`;
    const last = groups[groups.length - 1];
    if (last && last.time === time) {
      const [first] = last.days.split(" – ");
      last.days = `${first} – ${weekdays[row.weekday]}`;
    } else {
      groups.push({
        days: weekdays[row.weekday],
        time,
        closed: row.closed,
      });
    }
  }
  return groups;
}

/** "আজ খোলা · রাত ৯টা পর্যন্ত" / "আজ বন্ধ" for the header strip. */
export function todayHoursLabel(hours: HourRow[], locale: Locale = "bn", now = new Date()): string {
  const t = getDictionary(locale).hours;
  const row = hours.find((entry) => entry.weekday === now.getDay());
  if (!row) return "";
  if (row.closed) return t.closedToday;
  if (locale === "en") return `${t.openTodayUntil} · ${t.until} ${minuteEn(row.closesAtMinute)}`;
  const closes = minuteBn(row.closesAtMinute);
  return `আজ খোলা · ${closes}${closes.includes(":") ? " মিনিট" : "টা"} পর্যন্ত`;
}
