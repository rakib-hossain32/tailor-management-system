import { Clock3 } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import type { getAdminSiteContent } from "@/server/cms/admin";
import { updateShopHours } from "@/app/(admin)/admin/actions";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";

type ShopHour = Awaited<ReturnType<typeof getAdminSiteContent>>["hours"][number];

const WEEKDAY_BN = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];

const minuteToTime = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;

/** খোলার সময় ও ছুটির দিন — booking slots follow these hours. */
export async function ShopHoursSection({ hours }: { hours: ShopHour[] }) {
  const t = makeDt(await getLocale());
  const hoursByWeekday = new Map(hours.map((h) => [h.weekday, h]));
  return (
    <Card id="settings-hours" className="scroll-mt-24">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock3 className="size-5 text-gold-dark" aria-hidden />
          {t("খোলার সময় ও ছুটির দিন")}
        </CardTitle>
        <CardDescription>
          {t("অনলাইন বুকিংয়ের স্লট এই সময় অনুযায়ী তৈরি হয়। যেদিন বন্ধ রাখবেন, সেদিন কেউ বুকিং করতে পারবে না।")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={updateShopHours} className="space-y-3">
          <input type="hidden" name="return_path" value="/admin/settings#settings-hours" />
          {WEEKDAY_BN.map((label, weekday) => {
            const row = hoursByWeekday.get(weekday);
            const closed = row?.closed ?? weekday === 5;
            return (
              <div
                key={weekday}
                className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-ink/8 bg-paper/60 px-3.5 py-3"
              >
                <span className="w-24 shrink-0 font-medium">{t(label)}</span>
                <label className="inline-flex cursor-pointer items-center gap-2 text-[14px]">
                  <input
                    type="checkbox"
                    name={`closed_${weekday}`}
                    defaultChecked={closed}
                    className="size-5 accent-[#b23a2e]"
                  />
                  {t("বন্ধ")}
                </label>
                <label className="inline-flex items-center gap-1.5 text-[13.5px] text-ink-3">
                  {t("খোলে")}
                  <Input
                    type="time"
                    name={`opens_${weekday}`}
                    defaultValue={minuteToTime(row?.opensAtMinute ?? 600)}
                    className="num h-10 w-32"
                    aria-label={t("{day} খোলার সময়", { day: t(label) })}
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 text-[13.5px] text-ink-3">
                  {t("বন্ধ হয়")}
                  <Input
                    type="time"
                    name={`closes_${weekday}`}
                    defaultValue={minuteToTime(row?.closesAtMinute ?? 1260)}
                    className="num h-10 w-32"
                    aria-label={t("{day} বন্ধের সময়", { day: t(label) })}
                  />
                </label>
                <label className="inline-flex items-center gap-1.5 text-[13.5px] text-ink-3">
                  {t("প্রতি স্লট (মিনিট)")}
                  <Input
                    name={`slot_${weekday}`}
                    inputMode="numeric"
                    defaultValue={row?.slotMinutes ?? 30}
                    className="num h-10 w-20"
                    aria-label={t("{day} স্লটের মিনিট", { day: t(label) })}
                  />
                </label>
              </div>
            );
          })}
          <SubmitButton size="lg">{t("সময় ও ছুটি সেভ করুন")}</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
