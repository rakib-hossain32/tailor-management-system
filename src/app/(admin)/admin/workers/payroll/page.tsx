import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { Download } from "lucide-react";
import { listPayrollRows } from "@/server/queries/workers";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { dateLong, digits, money } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locale";
import { getShopProfile } from "@/server/services/shop-profile";
import { localIso } from "@/server/services/financial-report";

export const dynamic = "force-dynamic";


type PeriodKey = "month" | "last-month" | "all";

function resolvePeriod(locale: Locale, key: string | undefined): {
  key: PeriodKey;
  range: { from: string; to: string } | null;
  label: string;
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (key === "all") return { key: "all", range: null, label: makeDt(locale)("সব সময়ের হিসাব") };
  if (key === "last-month") {
    const from = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const to = new Date(today.getFullYear(), today.getMonth(), 0);
    return {
      key: "last-month",
      range: { from: localIso(from), to: localIso(to) },
      label: `${dateLong(locale, localIso(from))} — ${dateLong(locale, localIso(to))}`,
    };
  }
  const from = new Date(today.getFullYear(), today.getMonth(), 1);
  return {
    key: "month",
    range: { from: localIso(from), to: localIso(today) },
    label: `${dateLong(locale, localIso(from))} — ${dateLong(locale, localIso(today))}`,
  };
}

export default async function PayrollPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  await requireAdminPage(true);
  const locale = await getLocale();
  const t = makeDt(locale);
  const sp = await searchParams;
  const period = resolvePeriod(locale, sp.period);
  const range = period.range;
  const fromDate = range ? new Date(`${range.from}T00:00:00`) : null;
  const toExclusive = range
    ? new Date(new Date(`${range.to}T00:00:00`).getTime() + 86_400_000)
    : null;

  const [rawRows, shop] = await Promise.all([
    listPayrollRows({ fromDate, toExclusive }),
    getShopProfile(),
  ]);

  const rows = rawRows.map((r) => ({
    ...r,
    earned: Number(r.earned ?? 0),
    pending: Number(r.pending ?? 0),
    passed: r.passed ?? 0,
    rework: r.rework ?? 0,
    open: r.open ?? 0,
  }));
  const pieceRows = rows.filter((r) => r.w.payType !== "salary");
  const salaryRows = rows.filter((r) => r.w.payType === "salary");
  const grandEarned = pieceRows.reduce((s, r) => s + r.earned, 0);
  const grandPending = pieceRows.reduce((s, r) => s + r.pending, 0);
  const salaryTotal = salaryRows.reduce((s, r) => s + Number(r.w.monthlySalary ?? 0), 0);

  const pdfHref = range
    ? `/api/v1/admin/payroll?from=${range.from}&to=${range.to}`
    : "/api/v1/admin/payroll";

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("কারিগর ও কাজ")}
        title={t("কারিগরের মজুরি")}
        sub={t("কার কত মজুরি পাবেন — QC পাস হলেই জমা মজুরিতে যোগ হয়। সময় বেছে নিন, PDF নামিয়ে স্বাক্ষরসহ সংরক্ষণ করুন।")}
        actions={
          <>
            <Button asChild size="lg">
              <a href={pdfHref} download>
                <Download aria-hidden />
                {t("মজুরির শিট PDF")}
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/admin/workers">{t("সব কারিগর")}</Link>
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2" aria-label={t("সময় বাছুন")}>
        {(
          [
            ["month", "এই মাস"],
            ["last-month", "গত মাস"],
            ["all", "সব সময়"],
          ] as [PeriodKey, string][]
        ).map(([key, label]) => (
          <Button
            key={key}
            asChild
            variant={period.key === key ? "default" : "outline"}
            className="min-h-11 flex-1 px-3 sm:flex-none sm:px-5"
          >
            <Link href={`/admin/workers/payroll?period=${key}`}>{t(label)}</Link>
          </Button>
        ))}
        <span className="num w-full text-[13.5px] text-ink-3 sm:ml-auto sm:w-auto sm:text-[14.5px]">
          {shop.nameBn} · {period.label}
        </span>
      </div>

      <div className="grid auto-rows-fr grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {[
          {
            label: "জমা মজুরি",
            sub: t("QC পাস হলেই যোগ হয়"),
            value: money(locale, grandEarned),
            total: false,
          },
          {
            label: "চলমান সম্ভাব্য মজুরি",
            sub: t("কাজ শেষ ও QC পাস হলে"),
            value: money(locale, grandPending),
            total: false,
          },
          {
            label: "মাসিক বেতন মোট",
            sub: t("{n} জন বেতনভুক্ত কারিগর", { n: digits(locale, salaryRows.length) }),
            value: money(locale, salaryTotal),
            total: false,
          },
          {
            label: "মোট জমা+চলমান",
            sub: t("সব মিলিয়ে দায়"),
            value: money(locale, grandEarned + grandPending),
            total: true,
          },
        ].map((card) => (
          <div
            key={card.label}
            className={`payroll-kpi${card.total ? " payroll-kpi-total" : ""}`}
          >
            <div className="payroll-kpi-label">{t(card.label)}</div>
            <div className="payroll-kpi-sub">{card.sub}</div>
            <div className="payroll-kpi-value num">{card.value}</div>
          </div>
        ))}
      </div>

      <section className="paper-card p-4 sm:p-5">
        <h2 className="text-xl">{t("পিস-রেট কারিগর")}</h2>
        {pieceRows.length === 0 ? (
          <Empty>{t("কোনো পিস-রেট কারিগর নেই।")}</Empty>
        ) : (
          <ul className="mt-2 divide-y divide-ink/6">
            {pieceRows.map((r) => (
              <li key={r.w.id}>
                <Link href={`/admin/workers/${r.w.id}`} className="tap-row">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-light text-[17px] font-semibold text-gold-dark">
                    {r.w.name.charAt(0)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{r.w.name}</span>
                    <span className="num mt-0.5 block text-[13.5px] text-ink-3">
                      {t(
                        r.w.role === "cutting"
                          ? "কাটার"
                          : r.w.role === "stitching"
                            ? "সেলাই কারিগর"
                            : "ফিনিশার",
                      )}{" "}
                      {t("· পাস {passed}টি · চলমান {open}টি", { passed: digits(locale, r.passed), open: digits(locale, r.open) })}
                      {r.rework > 0 ? t(" · রিওয়ার্ক {n}টি", { n: digits(locale, r.rework) }) : ""}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="num block text-[17px] font-semibold whitespace-nowrap">
                      {money(locale, r.earned)}
                    </span>
                    <span className="num block text-[12.5px] text-stone">
                      {t("চলমান {amount}", { amount: money(locale, r.pending) })}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 flex items-baseline justify-between border-t-2 border-ink pt-3">
          <span className="font-medium">{t("সর্বমোট জমা মজুরি")}</span>
          <span className="num text-[19px] font-semibold">{money(locale, grandEarned)}</span>
        </div>
      </section>

      {salaryRows.length > 0 && (
        <section className="paper-card p-4 sm:p-5">
          <h2 className="text-xl">{t("মাসিক বেতনের কারিগর")}</h2>
          <ul className="mt-2 divide-y divide-ink/6">
            {salaryRows.map((r) => (
              <li key={r.w.id}>
                <Link href={`/admin/workers/${r.w.id}`} className="tap-row">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-light text-[17px] font-semibold text-gold-dark">
                    {r.w.name.charAt(0)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex min-w-0 items-center gap-2 font-medium">
                      {r.w.name}
                      <Badge variant="outline">{t("মাসিক বেতন")}</Badge>
                    </span>
                    <span className="num mt-0.5 block text-[13.5px] text-ink-3">
                      {t("চলমান কাজ {open}টি · পাস {passed}টি", { open: digits(locale, r.open), passed: digits(locale, r.passed) })}
                    </span>
                  </span>
                  <span className="num shrink-0 text-[17px] font-semibold whitespace-nowrap">
                    {money(locale, r.w.monthlySalary ?? 0)}
                    <span className="block text-right text-[12.5px] font-normal text-stone">
                      {t("প্রতি মাসে")}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-[14px] leading-relaxed text-stone">
        {t("মজুরি পরিশোধ করলে তা")}{" "}
        <Link
          href="/admin/expenses"
          className="font-medium text-gold-dark underline-offset-4 hover:underline"
        >
          {t("দোকানের খরচ")}
        </Link>{" "}
        {t("পেজে “মজুরি” খাতে লিখে রাখুন — তাহলে আয়-খরচের রিপোর্টে হিসাব মিলবে। তবে একই মজুরি দুই জায়গায় লিখবেন না।")}
      </p>
    </div>
  );
}
