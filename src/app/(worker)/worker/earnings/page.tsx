import Link from "next/link";
import { redirect } from "next/navigation";
import { Banknote, CheckCircle2, Clock } from "lucide-react";
import { getStaffSession } from "@/lib/access";
import { dateShort } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits, money } from "@/lib/i18n/format";
import { STAGE_BN, TASK_STATUS_BN } from "@/lib/worker-flow";
import { getWorkerIncome, listWorkerTasks } from "@/server/services/worker-dashboard";
import { getWorkerById } from "@/server/queries/worker";

export const dynamic = "force-dynamic";

/**
 * আমার আয় — today / week / month / total deposited (QC-passed),
 * what is still pending QC, and the per-task wage list. There is
 * no wage-payment ledger in the system yet, so "জমা" honestly means
 * QC-passed earnings; cash payout stays with the owner (payroll page).
 */
export default async function WorkerEarnings() {
  const locale = await getLocale();
  const t = makeDt(locale);
  const session = await getStaffSession();
  if (!session || session.role !== "worker" || !session.workerId)
    redirect("/staff-login?next=/worker");

  const [me, income, { rows }] = await Promise.all([
    getWorkerById(session.workerId),
    getWorkerIncome(session.workerId),
    listWorkerTasks(session.workerId),
  ]);

  const byRecent = [...rows].sort((a, b) => {
    const at = (a.completedAt ?? a.assignedAt).getTime();
    const bt = (b.completedAt ?? b.assignedAt).getTime();
    return bt - at;
  });
  const passed = rows.filter((r) => r.status === "qc_passed").length;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold sm:text-[32px]">{t("আমার আয়")}</h1>
          <p className="mt-0.5 text-[15px] text-ink-3">
            {me?.name ?? session.name} · {t("QC পাস হলেই মজুরি জমা হয়")}
          </p>
        </div>
        <Link
          href="/worker"
          className="rounded-full border border-ink/25 bg-white px-4 py-2.5 text-[15px] font-medium hover:bg-ink/5"
        >
          ← {t("আমার কাজ")}
        </Link>
      </header>

      <dl className="kpi-grid grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {[
          { l: "আজ জমা", v: income.today },
          { l: "এ সপ্তাহে জমা", v: income.week },
          { l: "এ মাসে জমা", v: income.month },
          { l: "মোট জমা মজুরি", v: income.total },
        ].map((k) => (
          <div key={k.l} className="paper-card p-4">
            <dt className="flex items-center gap-1.5 text-[13.5px] font-medium text-stone">
              <Banknote className="size-4 text-gold-dark" aria-hidden />
              {t(k.l)}
            </dt>
            <dd className="num mt-1 text-[28px] leading-none font-semibold">{money(locale, k.v)}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-2.5 sm:grid-cols-2">
        <div className="flex items-start gap-3 rounded-lg border border-[#1D6B3F]/30 bg-[#D9F0E1]/50 p-4">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#1D6B3F]" aria-hidden />
          <p className="text-[15px] leading-relaxed">
            <span className="font-semibold">{t("জমা হয়েছে:")}</span>{" "}
            <span className="num font-semibold">{money(locale, income.total)}</span> —{" "}
            <span className="num">{digits(locale, passed)}</span>{t("টি কাজ QC পাস। টাকা নেওয়ার হিসাব মালিকের মজুরি খাতায় থাকে।")}
          </p>
        </div>
        <div className="flex items-start gap-3 rounded-lg border border-gold/40 bg-gold-light/30 p-4">
          <Clock className="mt-0.5 size-5 shrink-0 text-gold-dark" aria-hidden />
          <p className="text-[15px] leading-relaxed">
            <span className="font-semibold">{t("যোগ হওয়ার অপেক্ষায়:")}</span>{" "}
            <span className="num font-semibold">{money(locale, income.pending)}</span> — {t("চলমান ও QC বাকি কাজের মজুরি, QC পাস হলেই জমায় যোগ হবে।")}
          </p>
        </div>
      </div>

      <section className="paper-card overflow-hidden">
        <div className="border-b border-ink/15 px-5 py-3.5">
          <h2 className="text-[19px] font-semibold">{t("কাজ অনুযায়ী মজুরি")}</h2>
          <p className="text-[13.5px] text-stone">
            {t("সাম্প্রতিক কাজ আগে। হিসাব ভুল মনে হলে ম্যানেজারকে জানান।")}
          </p>
        </div>
        <ul className="divide-y divide-ink/10">
          {byRecent.length === 0 && (
            <li className="px-5 py-8 text-center text-ink-3">{t("কোনো কাজ নেই।")}</li>
          )}
          {byRecent.slice(0, 60).map((row) => {
            const status = TASK_STATUS_BN[row.status] ?? TASK_STATUS_BN.assigned;
            return (
              <li key={row.id} className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-5 py-3">
                <span className="rounded-sm border border-ink/25 px-2.5 py-1 text-[14px] font-medium">
                  {t(STAGE_BN[row.stage] ?? row.stage)}
                </span>
                <span className="text-[16px] font-medium">
                  {row.garment}{" "}
                  <span className="num text-[14px] text-stone">×{digits(locale, row.qty)}</span>
                </span>
                <span className="code text-[13.5px] text-stone">{row.orderNo}</span>
                <span className="num text-[13.5px] text-stone">
                  {t("ডেলিভারি")} {digits(locale, dateShort(row.delivery))}
                </span>
                <span className={`ml-auto rounded-full px-3 py-1 text-[13.5px] font-medium ${status.cls}`}>
                  {t(status.label)}
                </span>
                <span className="num w-24 text-right text-[16px] font-semibold">
                  {money(locale, row.pieceRate)}
                </span>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
