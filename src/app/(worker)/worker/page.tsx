import Link from "next/link";
import { redirect } from "next/navigation";
import { Bell, CheckCircle2, ClipboardList, RotateCcw, Sparkles } from "lucide-react";
import { getStaffSession } from "@/lib/access";
import { BarcodeScanner } from "@/components/BarcodeScanner";
import { TaskCard } from "@/components/worker/TaskCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent } from "@/components/ui/card";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits } from "@/lib/i18n/format";
import { TASK_GROUPS, groupOf } from "@/lib/worker-flow";
import {
  listWorkerNotices,
  listWorkerTasks,
  type WorkerTaskRow,
} from "@/server/services/worker-dashboard";
import { getWorkerById } from "@/server/queries/worker";

export const dynamic = "force-dynamic";

const NOTICE_ICON: Record<string, typeof Bell> = {
  worker_new_task: Sparkles,
  worker_qc_passed: CheckCircle2,
  worker_rework: RotateCcw,
};

/**
 * Worker home — one managed flow, readable at a glance on a phone:
 *   ১. এখন আপনার কাজ (সবচেয়ে জরুরিটা বড় করে)
 *   ২. চার দল — করার বাকি / চলছে / QC বাকি / সম্পন্ন — সংখ্যা মিলে যায়
 *   ৩. প্রতিটি কার্ডে কার পালা, আর মাত্র একটা বড় বোতাম
 */
export default async function WorkerHome({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const locale = await getLocale();
  const t = makeDt(locale);
  const sp = await searchParams;
  const session = await getStaffSession();
  if (!session || session.role !== "worker" || !session.workerId)
    redirect("/staff-login?next=/worker");

  const [me, { rows, cancelledCount }, notices] = await Promise.all([
    getWorkerById(session.workerId),
    listWorkerTasks(session.workerId),
    listWorkerNotices(session.workerId),
  ]);

  if (!me) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-ink-3">
          {t("কোনো সক্রিয় কারিগর পাওয়া যায়নি — ম্যানেজারকে জানান।")}
        </CardContent>
      </Card>
    );
  }

  const grouped = new Map<string, WorkerTaskRow[]>();
  for (const g of TASK_GROUPS) grouped.set(g.key, []);
  for (const row of rows) {
    const key = groupOf(row.status);
    if (key) grouped.get(key)!.push(row);
  }
  const counts = TASK_GROUPS.map((g) => grouped.get(g.key)!.length);
  const total = counts.reduce((a, b) => a + b, 0);

  // Most urgent = already in progress first, then rework, then the
  // soonest delivery among the waiting ones (rows are delivery-sorted).
  const nowTask =
    grouped.get("progress")![0] ??
    rows.find((r) => r.status === "rework") ??
    grouped.get("todo")![0] ??
    null;

  return (
    <div className="space-y-6">
      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{sp.error ?? sp.ok}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] leading-tight font-semibold sm:text-[32px]">{t("আমার কাজ")}</h1>
          <p className="mt-0.5 text-[15px] text-ink-3">
            {t("মোট")} <span className="num font-semibold text-ink">{digits(locale, total)}</span>{t("টি কাজ")}
            {cancelledCount > 0 && (
              <>
                {" "}· {t("বাতিল")} <span className="num">{digits(locale, cancelledCount)}</span>{t("টি বাদে")}
              </>
            )}
            {" "}— {t("ডেলিভারির তারিখ অনুযায়ী সাজানো, জরুরিটা আগে।")}
          </p>
        </div>
        <BarcodeScanner />
      </div>

      {/* counts that add up */}
      <dl className="kpi-grid grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        {TASK_GROUPS.map((g, i) => (
          <a
            key={g.key}
            href={`#group-${g.key}`}
            className="rounded-lg border border-ink/12 bg-white p-3.5 shadow-2xs transition-colors hover:border-gold/60"
          >
            <dt className="text-[13.5px] font-medium text-stone">{t(g.title)}</dt>
            <dd className="num mt-0.5 text-[28px] leading-none font-semibold text-ink">
              {digits(locale, counts[i])}
            </dd>
          </a>
        ))}
      </dl>
      <p className="-mt-3 text-[13.5px] text-stone">
        {t("করার বাকি")} + {t("চলছে")} + {t("QC বাকি")} + {t("সম্পন্ন")} = {t("মোট")}{" "}
        <span className="num">{digits(locale, total)}</span>{t("টি — প্রতিটি কাজ ঠিক এক দলেই আছে।")}
      </p>

      {notices.length > 0 && (
        <section aria-label={t("নতুন খবর")} className="rounded-lg border border-gold/40 bg-gold-light/30 p-4">
          <h2 className="flex items-center gap-2 text-[16px] font-semibold">
            <Bell className="size-4.5 text-gold-dark" />
            {t("নতুন খবর")}
          </h2>
          <ul className="mt-2 space-y-1.5">
            {notices.map((n) => {
              const Icon = NOTICE_ICON[n.templateCode] ?? Bell;
              return (
                <li key={n.id} className="flex items-start gap-2 text-[15px] text-ink-2">
                  <Icon className="mt-0.5 size-4 shrink-0 text-gold-dark" aria-hidden />
                  <span>{n.body}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {nowTask ? (
        <section aria-label={t("এখন আপনার কাজ")}>
          <h2 className="mb-2.5 flex items-center gap-2 text-[20px] font-semibold">
            <ClipboardList className="size-5 text-gold-dark" />
            {t("এখন আপনার কাজ")}
          </h2>
          <TaskCard task={nowTask} returnPath="/worker" hero />
        </section>
      ) : (
        <Card>
          <CardContent className="py-10 text-center">
            <CheckCircle2 className="mx-auto size-10 text-[#1D6B3F]" aria-hidden />
            <p className="mt-2 text-[18px] font-medium">{t("করার মতো কোনো কাজ বাকি নেই।")}</p>
            <p className="mt-1 text-[15px] text-ink-3">
              {t("নতুন কাজ বণ্টন হলে এখানেই দেখা যাবে। আয় দেখতে উপরে “আয়” চাপুন।")}
            </p>
          </CardContent>
        </Card>
      )}

      {TASK_GROUPS.map((g) => {
        const list = grouped.get(g.key)!;
        const rest = nowTask ? list.filter((r) => r.id !== nowTask.id) : list;
        return (
          <section key={g.key} id={`group-${g.key}`} className="scroll-mt-36">
            <div className="mb-2.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h2 className="text-[20px] font-semibold">
                {t(g.title)}{" "}
                <span className="num text-[16px] font-medium text-stone">
                  ({digits(locale, list.length)})
                </span>
              </h2>
              <p className="text-[13.5px] text-stone">{t(g.explain)}</p>
            </div>
            {rest.length === 0 ? (
              <p className="rounded-lg border border-dashed border-ink/15 bg-white/60 px-4 py-5 text-center text-[15px] text-stone">
                {list.length === 0
                  ? t("এই দলে কোনো কাজ নেই।")
                  : t("উপরে “এখন আপনার কাজ”-এ দেখানো হয়েছে।")}
              </p>
            ) : (
              <div className="grid gap-3 lg:grid-cols-2">
                {rest.map((task) => (
                  <TaskCard key={task.id} task={task} returnPath="/worker" />
                ))}
              </div>
            )}
          </section>
        );
      })}

      <p className="text-center text-[14px] text-stone">
        {t("মজুরির হিসাব দেখুন")}{" "}
        <Link href="/worker/earnings" className="font-medium text-gold-dark underline-offset-4 hover:underline">
          {t("আমার আয়")}
        </Link>
        {t("পাতায়।")}
      </p>
    </div>
  );
}
