import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import {
  listNotificationStatusCounts,
  listRecentNotifications,
} from "@/server/queries/notifications";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { LiveSearchInput } from "@/components/admin/LiveFilters";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { normalizeDigits } from "@/lib/units";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { dateLong, digits } from "@/lib/i18n/format";
import { getCustomization } from "@/server/services/customization";

export const dynamic = "force-dynamic";


const EVENT_BN: Record<string, string> = {
  order_confirmed: "অর্ডার নিশ্চিত",
  order_ready: "অর্ডার তৈরি",
  order_delivered: "ডেলিভারি সম্পন্ন",
  appointment_confirmed: "বুকিং নিশ্চিত",
  worker_new_task: "কারিগর: নতুন কাজ",
  worker_qc_passed: "কারিগর: QC পাস",
  worker_rework: "কারিগর: রিওয়ার্ক",
  worker_problem: "কারিগর: সমস্যা জানিয়েছেন",
};

const STATUS_BN: Record<string, { label: string; fg: string; bg: string }> = {
  queued: { label: "তালিকায় জমা", fg: "#46546C", bg: "#ECE7DE" },
  sent: { label: "পাঠানো হয়েছে", fg: "#1B4F8F", bg: "#DCE9F8" },
  delivered: { label: "পৌঁছেছে", fg: "#1D6B3F", bg: "#D9F0E1" },
  failed: { label: "পাঠানো যায়নি", fg: "#8E2C22", bg: "#F8DEDA" },
  resolved: { label: "সমাধান হয়েছে", fg: "#1D6B3F", bg: "#D9F0E1" },
};

/** Unicode Bangla SMS: ~70 chars per segment. */
function segments(body: string): number {
  return Math.max(1, Math.ceil(body.length / 70));
}

export default async function NotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();

  const [rows, counts, customization] = await Promise.all([
    listRecentNotifications(),
    listNotificationStatusCounts(),
    getCustomization(),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c.status, c.n]));
  const qNorm = normalizeDigits(q).toLowerCase();
  const visible = q
    ? rows.filter(
        ({ n, orderNo }) =>
          n.body.toLowerCase().includes(qNorm) ||
          normalizeDigits(n.recipient).includes(qNorm) ||
          (orderNo ?? "").toLowerCase().includes(qNorm) ||
          (EVENT_BN[n.templateCode] ?? "").includes(q),
      )
    : rows;

  const templates = [
    { event: "অর্ডার নিশ্চিত হলে", body: customization.smsTemplates.orderConfirmed },
    { event: "অর্ডার তৈরি হলে", body: customization.smsTemplates.orderReady },
    { event: "ডেলিভারি হলে", body: customization.smsTemplates.orderDelivered },
    { event: "বুকিং নিশ্চিত হলে", body: customization.smsTemplates.appointmentConfirmed },
  ];

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("কাস্টমার সেবা")}
        title={t("কাস্টমারকে SMS")}
        sub={t("অর্ডার নিশ্চিত, তৈরি ও ডেলিভারির সময় কাস্টমারের জন্য বার্তা তৈরি হয়। কোন বার্তা কাকে গেছে বা জমা আছে, এখানে দেখুন।")}
        actions={
          <Button asChild size="lg" variant="outline">
            <Link href="/admin/settings#settings-sms">{t("বার্তার লেখা বদলান")}</Link>
          </Button>
        }
      />

      <Alert>
        <AlertDescription>
          {customization.smsEnabled ? (
            <>
              {t("বার্তা তৈরি")} <b>{t("চালু")}</b> {t("আছে। তবে সৎ কথা: এখনো কোনো SMS কোম্পানির সঙ্গে সংযোগ করা হয়নি, তাই বার্তাগুলো এখানে তালিকায় জমা হয় — কাস্টমারের ফোনে এখনো পৌঁছায় না। সংযোগ হলেই এই লেখাতেই পাঠানো শুরু হবে।")}
            </>
          ) : (
            <>
              {t("বার্তা তৈরি")} <b>{t("বন্ধ")}</b> {t("আছে — নতুন কোনো বার্তা তৈরি হচ্ছে না। চালু করতে")}{" "}
              <Link
                href="/admin/settings#settings-sms"
                className="font-medium text-gold-dark underline-offset-4 hover:underline"
              >
                {t("দোকানের সেটিংসে")}
              </Link>{" "}
              {t("যান।")}
            </>
          )}
        </AlertDescription>
      </Alert>

      <div className="flex flex-wrap gap-2 text-[14.5px]">
        {(["queued", "sent", "delivered", "failed"] as const).map((s) => (
          <span
            key={s}
            className="num rounded-full border border-ink/12 bg-white px-3.5 py-1.5"
          >
            {t(STATUS_BN[s].label)} <b>{t("{n}টি", { n: digits(locale, countMap[s] ?? 0) })}</b>
          </span>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
        <section className="paper-card p-4 sm:p-5">
          <h2 className="text-xl">{t("সাম্প্রতিক বার্তা")}</h2>
          <LiveSearchInput
            value={q}
            params={{}}
            placeholder={t("নাম, ফোন নম্বর বা অর্ডার নম্বর দিয়ে খুঁজুন…")}
            className="mt-3"
          />
          {visible.length === 0 ? (
            <Empty>
              {q
                ? t("“{q}” দিয়ে কোনো বার্তা পাওয়া যায়নি।", { q })
                : t("এখনো কোনো বার্তা তৈরি হয়নি। নতুন অর্ডার নিশ্চিত হলেই এখানে বার্তা জমা হবে।")}
            </Empty>
          ) : (
            <ul className="mt-2 divide-y divide-ink/6">
              {visible.map(({ n, orderNo, orderId }) => {
                const st = STATUS_BN[n.status] ?? STATUS_BN.queued;
                return (
                  <li key={n.id} className="py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">
                        {t(EVENT_BN[n.templateCode] ?? n.templateCode)}
                      </span>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[13px]"
                        style={{ color: st.fg, backgroundColor: st.bg }}
                      >
                        {t(st.label)}
                      </span>
                      {orderNo && orderId && (
                        <Link
                          href={`/admin/orders/${orderId}`}
                          className="code text-[13px] text-gold-dark underline-offset-4 hover:underline"
                        >
                          {orderNo}
                        </Link>
                      )}
                      <span className="num ml-auto text-[13px] text-stone">
                        {dateLong(locale, n.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 rounded-xl bg-paper px-3.5 py-2.5 text-[14.5px] leading-relaxed text-ink-2">
                      {n.body}
                    </p>
                    <p className="num mt-1.5 text-[13px] text-stone">
                      {t("প্রাপক {phone} · {chars} অক্ষর · {parts}টি SMS অংশ", { phone: digits(locale, n.recipient.replace("+88", "")), chars: digits(locale, n.body.length), parts: digits(locale, segments(n.body)) })}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="paper-card h-fit p-4 sm:p-5">
          <h2 className="text-xl">{t("বার্তার লেখা")}</h2>
          <p className="mt-1 text-[13.5px] leading-relaxed text-stone">
            {t("এই লেখাতেই বার্তা তৈরি হয়। বদলাতে চাইলে সেটিংসে যান —")}{" "}
            {"{name}"}, {"{order}"}, {"{due}"}, {"{date}"}, {"{shop}"}{" "}
            {t("জায়গায় আসল তথ্য বসে।")}
          </p>
          <ul className="mt-3 divide-y divide-ink/6">
            {templates.map((tpl) => (
              <li key={tpl.event} className="py-3">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{t(tpl.event)}</span>
                  <Badge variant={customization.smsEnabled ? "success" : "secondary"}>
                    {t(customization.smsEnabled ? "চালু" : "বন্ধ")}
                  </Badge>
                </div>
                <p className="mt-1 text-[14px] leading-relaxed text-ink-3">{tpl.body}</p>
                <p className="num mt-1 text-[12.5px] text-stone">
                  {t("{chars} অক্ষর · {parts}টি SMS অংশ", { chars: digits(locale, tpl.body.length), parts: digits(locale, segments(tpl.body)) })}
                </p>
              </li>
            ))}
          </ul>
          <Button asChild variant="outline" className="mt-3 min-h-11 w-full">
            <Link href="/admin/settings#settings-sms">{t("সেটিংসে লেখা বদলান →")}</Link>
          </Button>
        </section>
      </div>
    </div>
  );
}
