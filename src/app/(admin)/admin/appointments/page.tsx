import { SubmitButton } from "@/components/admin/SubmitButton";
import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { getAppointmentById, listActiveGarmentNames } from "@/server/queries/appointments";
import { listAppointmentsForDay, listUpcomingAppointments } from "@/server/services/appointment-lists";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { isoDate, startOfToday } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { dateLong, digits } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locale";
import { createAppointment, openCustomerFromAppointment, setAppointmentStatus } from "../actions";
import { garmentsByAppointment } from "@/server/services/appointment-garments";
import { DateField } from "@/components/DateField";

export const dynamic = "force-dynamic";

const PURPOSES = ["নতুন মাপ", "ট্রায়াল", "ডেলিভারি/পিকআপ", "পরামর্শ", "অল্টারেশন"];

const STATUS: Record<string, { label: string; variant: "secondary" | "info" | "success" | "destructive" | "outline" }> = {
  booked: { label: "বুকড", variant: "secondary" },
  confirmed: { label: "নিশ্চিত", variant: "info" },
  done: { label: "সম্পন্ন", variant: "success" },
  no_show: { label: "এসেন", variant: "destructive" },
  cancelled: { label: "বাতিল", variant: "outline" },
};

function timeLabel(d: Date, locale: Locale, t: ReturnType<typeof makeDt>): string {
  const h = d.getHours();
  const m = d.getMinutes();
  const period = h < 12 ? "সকাল" : h < 16 ? "দুপুর" : h < 19 ? "বিকাল" : "রাত";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${t(period)} ${digits(locale, `${h12}:${String(m).padStart(2, "0")}`)}`;
}

const TIME_SLOTS = Array.from({ length: 22 }, (_, i) => {
  const h = 10 + Math.floor(i / 2);
  const m = i % 2 === 0 ? "00" : "30";
  return `${String(h).padStart(2, "0")}:${m}`;
});

export default async function AppointmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ date?: string; ok?: string; error?: string; focus?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const sp = await searchParams;
  // Default view (no ?date=) is UPCOMING — everything from today
  // onward — because customers book for future days; a today-only
  // default made fresh bookings look lost. A specific day is shown
  // only when one is picked in the day navigator.
  const dayMode = Boolean(sp.date && /^\d{4}-\d{2}-\d{2}$/.test(sp.date));
  const date = dayMode ? (sp.date as string) : isoDate(startOfToday());

  // Scan target: /admin/appointments?focus=<id> — that appointment is
  // loaded whatever day it belongs to and pinned, highlighted, at the top.
  const focusRow =
    sp.focus && /^[a-f\d-]{36}$/i.test(sp.focus) ? await getAppointmentById(sp.focus) : null;
  const focusGarments = focusRow ? await garmentsByAppointment([focusRow.id]) : null;

  const garmentRows = await listActiveGarmentNames();

  const rows = dayMode ? await listAppointmentsForDay(date) : await listUpcomingAppointments(60);
  const returnPath = dayMode ? `/admin/appointments?date=${date}` : "/admin/appointments";

  const garmentsMap = await garmentsByAppointment(rows.map((r) => r.id));

  const shift = (n: number) => {
    const d = new Date(`${date}T00:00:00`);
    d.setDate(d.getDate() + n);
    return isoDate(d);
  };

  // Counts must match the row badges exactly — booked and confirmed
  // are different states and are counted separately.
  const counts = {
    total: rows.length,
    booked: rows.filter((r) => r.status === "booked").length,
    confirmed: rows.filter((r) => r.status === "confirmed").length,
    done: rows.filter((r) => r.status === "done").length,
  };

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("কাস্টমার সেবা")}
        title={t("কাস্টমার বুকিং")}
        sub={t("কে কখন মাপ দিতে আসবেন — অনলাইন বুকিং আর ফোনে নেওয়া বুকিং এক জায়গায়। কাস্টমার এলে “কাস্টমার খাতায় নিন” চাপলেই মাপের পেজ খুলবে।")}
        actions={
          <Button asChild variant="outline">
            <Link href="/book">{t("পাবলিক বুকিং পেজ ↗")}</Link>
          </Button>
        }
      />

      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{sp.error ?? sp.ok}</AlertDescription>
        </Alert>
      )}

      {focusRow && (
        <Card className="border-2 border-gold bg-gold-light/30">
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2.5">
              {t("স্ক্যান থেকে পাওয়া অ্যাপয়েন্টমেন্ট")}
              <Badge variant={(STATUS[focusRow.status] ?? STATUS.booked).variant}>
                {t((STATUS[focusRow.status] ?? STATUS.booked).label)}
              </Badge>
            </CardTitle>
            <CardDescription>
              {focusRow.name} · <span className="num">{digits(locale, focusRow.phone.replace("+88", ""))}</span> ·{" "}
              {dateLong(locale, focusRow.startsAt)} · {timeLabel(new Date(focusRow.startsAt), locale, t)} · {t(focusRow.purpose)}
              {(focusGarments?.get(focusRow.id)?.length ?? 0) > 0 &&
                t(" · বানাতে চান: {garments}", { garments: (focusGarments?.get(focusRow.id) ?? []).join(", ") })}
              {focusRow.customerId && (
                <>
                  {" · "}
                  <Link href={`/admin/start/measurement?customer=${focusRow.customerId}`} className="chalk-link font-medium">
                    {t("কাস্টমারের মাপ ও অর্ডার খুলুন →")}
                  </Link>
                </>
              )}
            </CardDescription>
            {!focusRow.customerId && (
              <form action={openCustomerFromAppointment} className="pt-1">
                <input type="hidden" name="id" value={focusRow.id} />
                <input type="hidden" name="return_path" value={returnPath} />
                <SubmitButton size="sm" variant="gold">
                  {t("কাস্টমার খাতায় নিন → (বুকিংয়ের তথ্য দিয়েই তৈরি হবে)")}
                </SubmitButton>
              </form>
            )}
          </CardHeader>
        </Card>
      )}
      {!dayMode && counts.booked > 0 && (
        <Alert variant="success">
          <AlertDescription>
            {t("নতুন বুকিং {n}টি — নিশ্চিত করা বাকি। নিচের তালিকায় “বুকড” লেখা সারিগুলোই নতুন; দেখে “নিশ্চিত” চাপুন।", {
              n: digits(locale, counts.booked),
            })}
          </AlertDescription>
        </Alert>
      )}

      {sp.focus && !focusRow && (
        <Alert variant="destructive">
          <AlertDescription>{t("বারকোডের অ্যাপয়েন্টমেন্টটি পাওয়া যায়নি — মুছে ফেলা হয়ে থাকতে পারে।")}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent className="flex flex-wrap items-center gap-3 pt-5">
          <Button asChild size="sm" variant={dayMode ? "outline" : "default"}>
            <Link href="/admin/appointments">{t("আসন্ন সব")}</Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href={`/admin/appointments?date=${shift(-1)}`}>{t("← আগের দিন")}</Link>
          </Button>
          <div className="text-center">
            <div className="smallcaps text-stone">{t(dayMode ? "নির্বাচিত দিন" : "দেখা হচ্ছে")}</div>
            <div className="text-[19px]">{dayMode ? dateLong(locale, date) : t("আসন্ন অ্যাপয়েন্টমেন্ট")}</div>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href={`/admin/appointments?date=${shift(1)}`}>{t("পরের দিন →")}</Link>
          </Button>
          <Button asChild size="sm" variant={dayMode ? "default" : "outline"}>
            <Link href={`/admin/appointments?date=${isoDate(startOfToday())}`}>{t("আজ")}</Link>
          </Button>
          <div className="ml-auto flex flex-wrap gap-x-5 gap-y-1 text-[14.5px]">
            <span>
              {t("মোট")} <b className="num">{digits(locale, counts.total)}</b>
            </span>
            <span>
              {t("বুকড")} <b className="num">{digits(locale, counts.booked)}</b>
            </span>
            <span>
              {t("নিশ্চিত")} <b className="num">{digits(locale, counts.confirmed)}</b>
            </span>
            <span>
              {t("সম্পন্ন")} <b className="num">{digits(locale, counts.done)}</b>
            </span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>{t(dayMode ? "দিনের তালিকা" : "আসন্ন তালিকা")}</CardTitle>
            <CardDescription>{t(dayMode ? "সময় অনুযায়ী সাজানো" : "আজ থেকে সামনের সব বুকিং, সময় অনুযায়ী সাজানো")}</CardDescription>
          </CardHeader>
          <CardContent>
            {rows.length === 0 ? (
              <Empty>{t(dayMode ? "এই দিনে কোনো অ্যাপয়েন্টমেন্ট নেই।" : "কোনো আসন্ন অ্যাপয়েন্টমেন্ট নেই।")}</Empty>
            ) : (
              <ul className="space-y-3">
                {rows.map((a) => {
                  const st = STATUS[a.status] ?? STATUS.booked;
                  return (
                    <li key={a.id} className="rounded-md border border-ink/12 bg-paper/60 p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[16.5px] font-medium">{a.name}</div>
                          <div className="num text-[13.5px] text-stone">{digits(locale, a.phone.replace("+88", ""))}</div>
                        </div>
                        <Badge variant={st.variant} className="text-[13px]">{t(st.label)}</Badge>
                      </div>
                      <div className="mt-1.5 text-[14px] text-ink-3">
                        <span className="num font-medium text-ink">
                          {!dayMode && `${dateLong(locale, a.startsAt)} · `}
                          {timeLabel(new Date(a.startsAt), locale, t)}
                        </span>
                        {" · "}
                        {t(a.purpose)}
                        {(garmentsMap.get(a.id)?.length ?? 0) > 0 &&
                          t(" · বানাতে চান: {garments}", { garments: (garmentsMap.get(a.id) ?? []).join(", ") })}
                        {a.locationType === "home" && (
                          <Badge variant="gold" className="ml-2">{t("হোম ভিজিট")}</Badge>
                        )}
                      </div>
                      {a.notes && <div className="mt-1 text-[13.5px] text-stone">{a.notes}</div>}

                      <div className="mt-3 space-y-2">
                        {a.customerId ? (
                          <Button asChild variant="gold" className="min-h-12 w-full text-[15.5px]">
                            <Link href={`/admin/start/measurement?customer=${a.customerId}`}>
                              {t("মাপ ও অর্ডার →")}
                            </Link>
                          </Button>
                        ) : (
                          <form action={openCustomerFromAppointment}>
                            <input type="hidden" name="id" value={a.id} />
                            <input type="hidden" name="return_path" value={returnPath} />
                            <SubmitButton
                             
                              variant="gold"
                              className="min-h-12 w-full text-[15.5px]"
                              title={t("বুকিংয়ের নাম-ফোন দিয়েই কাস্টমার খাতা তৈরি হবে — আবার টাইপ করতে হবে না, সোজা মাপের পেজে নিয়ে যাবে")}
                            >
                              {t("কাস্টমার খাতায় নিন →")}
                            </SubmitButton>
                          </form>
                        )}
                        <div className="grid grid-cols-4 gap-1.5">
                          {["confirmed", "done", "no_show", "cancelled"].map((s) => {
                            const label =
                              s === "confirmed" ? "নিশ্চিত" : s === "done" ? "সম্পন্ন" : s === "no_show" ? "এসেন" : "বাতিল";
                            if (s === a.status) {
                              // Current state stays visible and clearly
                              // marked — pressing নিশ্চিত must LOOK done.
                              return (
                                <Button
                                  key={s}
                                  type="button"
                                  disabled
                                  aria-current="true"
                                  className="min-h-11 bg-ink px-1 text-[13.5px] text-paper disabled:opacity-100"
                                >
                                  ✓ {t(label)}
                                </Button>
                              );
                            }
                            return (
                              <form key={s} action={setAppointmentStatus}>
                                <input type="hidden" name="id" value={a.id} />
                                <input type="hidden" name="status" value={s} />
                                <input type="hidden" name="return_path" value={returnPath} />
                                <SubmitButton
                                 
                                  variant={s === "confirmed" ? "default" : "outline"}
                                  className={`min-h-11 w-full px-1 text-[13.5px] ${s === "cancelled" || s === "no_show" ? "text-chalk" : ""}`}
                                >
                                  {t(label)}
                                </SubmitButton>
                              </form>
                            );
                          })}
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>{t("নতুন অ্যাপয়েন্টমেন্ট (রিসেপশন)")}</CardTitle>
            <CardDescription>{t("অনলাইন বুকিংও এখানেই আসে।")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createAppointment} className="space-y-3.5">
              <input type="hidden" name="return_path" value={returnPath} />
              <div className="space-y-1.5">
                <Label htmlFor="ap-name">{t("নাম *")}</Label>
                <Input id="ap-name" name="name" required placeholder={t("কাস্টমারের নাম")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ap-phone">{t("ফোন *")}</Label>
                <Input id="ap-phone" name="phone" required inputMode="tel" placeholder="01XXXXXXXXX" className="num" />
              </div>
              <div className="space-y-1.5">
                <Label>{t("উদ্দেশ্য")}</Label>
                <Select name="purpose" defaultValue="নতুন মাপ">
                  <SelectTrigger aria-label={t("উদ্দেশ্য")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PURPOSES.map((p) => (
                      <SelectItem key={p} value={p}>
                        {t(p)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {garmentRows.length > 0 && (
                <fieldset className="space-y-1.5">
                  <legend className="text-sm font-medium">{t("কী বানাতে চান")}</legend>
                  <p className="text-xs text-stone">{t("একাধিক বেছে নেওয়া যাবে — তালিকাটি “ব্যবস্থাপনা → পোশাক ও মাপ” থেকে আসে।")}</p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {garmentRows.map((g, gi) => (
                      <Label key={g.nameBn} htmlFor={`gm-${gi}`} className="flex cursor-pointer items-center gap-1.5 rounded-full border border-ink/15 px-3 py-1.5 text-sm has-[[data-state=checked]]:border-gold has-[[data-state=checked]]:bg-gold-light/50">
                        <Checkbox id={`gm-${gi}`} name="garments" value={g.nameBn} className="size-3.5" />
                        {g.nameBn}
                      </Label>
                    ))}
                  </div>
                </fieldset>
              )}
              <div className="space-y-1.5">
                <Label>{t("তারিখ")}</Label>
                <DateField name="date" defaultValue={date} />
              </div>
              <div className="space-y-1.5">
                <Label>{t("সময়")}</Label>
                <Select name="time" defaultValue="11:00">
                  <SelectTrigger aria-label={t("সময়")} className="num">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map((slot) => (
                      <SelectItem key={slot} value={slot}>
                        {timeLabel(new Date(`2000-01-01T${slot}:00`), locale, t)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ap-notes">{t("নোট")}</Label>
                <Textarea id="ap-notes" name="notes" rows={2} placeholder={t("ঐচ্ছিক")} />
              </div>
              <SubmitButton className="w-full">
                {t("যোগ করুন")}
              </SubmitButton>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
