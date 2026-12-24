import { SubmitButton } from "@/components/admin/SubmitButton";
import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { CalendarClock } from "lucide-react";
import { listUpcomingAppointments } from "@/server/services/appointment-lists";
import { garmentsByAppointment } from "@/server/services/appointment-garments";
import { FlowSteps } from "@/components/admin/FlowSteps";
import { CustomerStep } from "@/components/admin/CustomerStep";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { isoDate, startOfToday } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { dateLong, digits } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locale";
import { openCustomerFromAppointment } from "../actions";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = makeDt(await getLocale());
  return { title: t("নতুন অর্ডার — ধাপ ১: কাস্টমার") };
}

const STATUS_BN: Record<string, string> = {
  booked: "বুকড",
  confirmed: "নিশ্চিত",
  done: "সম্পন্ন",
  no_show: "এসেন",
  cancelled: "বাতিল",
};

function timeLabel(d: Date, locale: Locale, t: ReturnType<typeof makeDt>): string {
  const h = d.getHours();
  const m = d.getMinutes();
  const period = h < 12 ? "সকাল" : h < 16 ? "দুপুর" : h < 19 ? "বিকাল" : "রাত";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${t(period)} ${digits(locale, `${h12}:${String(m).padStart(2, "0")}`)}`;
}

/**
 * Step 1 of the guided order chain — কাস্টমার. Every entry case in
 * one place: today's/upcoming bookings, search the book, barcode
 * scan, walk-in quick-add. Choosing a customer automatically
 * carries the owner to step 2 (মাপ). Separate pages, automatic
 * progression — the owner never hunts for the next page.
 */
export default async function StartOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const sp = await searchParams;
  const todayISO = isoDate(startOfToday());
  const upcoming = (await listUpcomingAppointments(30)).filter(
    (a) => !["done", "cancelled", "no_show"].includes(a.status),
  );
  const todays = upcoming.filter((a) => isoDate(new Date(a.startsAt)) === todayISO);
  const later = upcoming.filter((a) => isoDate(new Date(a.startsAt)) !== todayISO).slice(0, 6);
  const garmentsMap = await garmentsByAppointment(upcoming.map((a) => a.id));

  const bookingCard = (a: (typeof upcoming)[number]) => (
    <li
      key={a.id}
      className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md border border-ink/12 bg-paper/60 px-4 py-3"
    >
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[16px] font-medium">{a.name}</span>
          <Badge variant={a.status === "confirmed" ? "info" : "secondary"}>
            {t(STATUS_BN[a.status] ?? a.status)}
          </Badge>
        </div>
        <div className="mt-0.5 text-[13.5px] text-ink-3">
          <span className="num">
            {dateLong(locale, a.startsAt)} · {timeLabel(new Date(a.startsAt), locale, t)}
          </span>
          {" · "}
          {t(a.purpose)}
          {(garmentsMap.get(a.id)?.length ?? 0) > 0 &&
            t(" · বানাতে চান: {garments}", { garments: (garmentsMap.get(a.id) ?? []).join(", ") })}
        </div>
        <div className="num text-[13px] text-stone">{digits(locale, a.phone.replace("+88", ""))}</div>
      </div>
      {a.customerId ? (
        <Button asChild size="lg" variant="gold" className="min-h-12">
          <Link href={`/admin/start/measurement?customer=${a.customerId}`}>{t("মাপ ও অর্ডার →")}</Link>
        </Button>
      ) : (
        <form action={openCustomerFromAppointment}>
          <input type="hidden" name="id" value={a.id} />
          <input type="hidden" name="return_path" value="/admin/start" />
          <SubmitButton
           
            size="lg"
            variant="gold"
            className="min-h-12"
            title={t("বুকিংয়ের নাম-ফোন দিয়েই কাস্টমার খাতা তৈরি হবে — আবার টাইপ করতে হবে না, সোজা মাপের পেজে নিয়ে যাবে")}
          >
            {t("কাস্টমার খাতায় নিন →")}
          </SubmitButton>
        </form>
      )}
    </li>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <header>
        <div className="smallcaps text-stone">{t("নতুন অর্ডার")}</div>
        <h1 className="mt-1 text-3xl sm:text-4xl">{t("কার অর্ডার নিচ্ছেন?")}</h1>
        <p className="mt-1 text-[15px] text-ink-3">
          {t("বুকিং থেকে বাছুন, খাতায় খুঁজুন, বারকোড স্ক্যান করুন, অথবা সরাসরি আসা কাস্টমারকে যোগ করুন — বাছাই হলেই নিজে নিজে মাপের পেজে চলে যাবেন।")}
        </p>
      </header>

      <FlowSteps current={1} />

      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{t(sp.error ?? sp.ok ?? "")}</AlertDescription>
        </Alert>
      )}

      {(todays.length > 0 || later.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarClock className="size-5 text-gold-dark" />
              {t(todays.length > 0 ? "আজকের বুকিং" : "আসন্ন বুকিং")}
            </CardTitle>
            <CardDescription>
              {t("কাস্টমার এলে বাটনে চাপ দিন — খাতা তৈরি হয়ে সোজা মাপের পেজে যাবেন, আবার টাইপ করতে হবে না।")}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {todays.length > 0 && <ul className="space-y-2.5">{todays.map(bookingCard)}</ul>}
            {later.length > 0 && (
              <div>
                {todays.length > 0 && (
                  <div className="smallcaps mb-2 text-stone">{t("এরপরের বুকিং")}</div>
                )}
                <ul className="space-y-2.5">{later.map(bookingCard)}</ul>
              </div>
            )}
            <Link href="/admin/appointments" className="chalk-link inline-block text-[14px] text-gold-dark">
              {t("সব অ্যাপয়েন্টমেন্ট দেখুন →")}
            </Link>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("কাস্টমার খুঁজুন বা যোগ করুন")}</CardTitle>
          <CardDescription>
            {t("পুরনো কাস্টমার হলে নাম/ফোনে খুঁজুন বা মাপ কার্ডের বারকোড স্ক্যান করুন। নতুন হলে শুধু নাম-ফোন।")}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CustomerStep />
        </CardContent>
      </Card>
    </div>
  );
}
