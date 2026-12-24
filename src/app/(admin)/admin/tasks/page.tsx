import { SubmitButton } from "@/components/admin/SubmitButton";
import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { Sparkles, CheckCircle2, Clock, ArrowUpDown, AlertTriangle, Radio } from "lucide-react";
import { listTasksForAdminBoard } from "@/server/queries/tasks";
import { listActiveWorkers } from "@/server/queries/workers";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { LiveSearchInput, LiveSelectFilter } from "@/components/admin/LiveFilters";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { dateShort, daysUntil } from "@/lib/format";
import { STAGE_BN } from "@/lib/worker-flow";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits, money } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locale";
import { countProblemNotes, listLiveWork, listProblemNotes } from "@/server/services/worker-dashboard";
import { ProblemNoteCard } from "@/components/admin/ProblemNoteCard";
import { isOverdue } from "@/lib/order-status";
import { autoDistributeTasks, moveTask } from "../actions";

export const dynamic = "force-dynamic";

const COLUMNS: { key: string; title: string; statuses: string[] }[] = [
  { key: "assigned", title: "অ্যাসাইন / অপেক্ষমাণ", statuses: ["assigned", "rework"] },
  { key: "progress", title: "কাজ চলছে", statuses: ["in_progress"] },
  { key: "done", title: "শেষ — QC বাকি", statuses: ["done"] },
  { key: "passed", title: "যাচাই পাস", statuses: ["qc_passed"] },
];

/** Locale-aware versions of worker-flow's elapsedBn / deliveryLineBn. */
function elapsedLabel(t: ReturnType<typeof makeDt>, locale: Locale, from: Date | string): string {
  const start = from instanceof Date ? from : new Date(from);
  const mins = Math.max(0, Math.floor((Date.now() - start.getTime()) / 60_000));
  if (mins < 1) return t("এইমাত্র শুরু");
  if (mins < 60) return t("{n} মিনিট ধরে চলছে", { n: digits(locale, mins) });
  const hours = Math.floor(mins / 60);
  const rest = mins % 60;
  if (hours < 24)
    return rest
      ? t("{h} ঘণ্টা {m} মিনিট ধরে চলছে", { h: digits(locale, hours), m: digits(locale, rest) })
      : t("{h} ঘণ্টা ধরে চলছে", { h: digits(locale, hours) });
  return t("{n} দিন ধরে চলছে", { n: digits(locale, Math.floor(hours / 24)) });
}
function deliveryLabel(t: ReturnType<typeof makeDt>, locale: Locale, days: number | null): string {
  if (days === null) return "—";
  if (days < 0) return t("{n} দিন দেরি", { n: digits(locale, Math.abs(days)) });
  if (days === 0) return t("আজ ডেলিভারি");
  if (days === 1) return t("কাল ডেলিভারি");
  return t("{n} দিন বাকি", { n: digits(locale, days) });
}

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ worker?: string; q?: string; page?: string; ok?: string; error?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);

  const [allRows, workerRows, liveWork, problemNotes, problemTotal] = await Promise.all([
    listTasksForAdminBoard(),
    listActiveWorkers(),
    listLiveWork(),
    listProblemNotes({ limit: 3 }),
    countProblemNotes(),
  ]);

  const byWorker = sp.worker
    ? sp.worker === "unassigned"
      ? allRows.filter((r) => !r.t.workerId)
      : allRows.filter((r) => r.t.workerId === sp.worker)
    : allRows;
  const q = (sp.q ?? "").trim().toLowerCase().replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
  const filtered = q
    ? byWorker.filter((r) =>
        [r.orderNo, r.customerName, r.garment].some((v) => v.toLowerCase().includes(q)),
      )
    : byWorker;

  const safePage = 1;
  void page;
  const byStatus = (statuses: string[]) => filtered.filter((r) => statuses.includes(r.t.status));
  const openCount = filtered.filter((r) =>
    ["assigned", "in_progress", "done", "rework"].includes(r.t.status),
  ).length;
  const unassignedCount = filtered.filter((r) => !r.t.workerId).length;

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("কাজ বণ্টন ও QC")}
        title={t("কাজ বণ্টন ও QC")}
        sub={t("কে কোন পোশাক বানাচ্ছেন, কার QC বাকি — সব এক পাতায়। মোট {total}টি কাজ, {open}টি চলমান এবং {unassigned}টি অবণ্টিত।", { total: digits(locale, filtered.length), open: digits(locale, openCount), unassigned: digits(locale, unassignedCount) })}
        actions={
          <>
            <form action={autoDistributeTasks}>
              <input type="hidden" name="return_path" value="/admin/tasks" />
              <SubmitButton variant="gold">
                <Sparkles className="size-4" />
                {t("স্বয়ংক্রিয় বণ্টন")}
              </SubmitButton>
            </form>
            <Button asChild variant="outline">
              <Link href="/admin/workers">{t("সব কারিগর")}</Link>
            </Button>
            <Button asChild variant="default">
              <Link href="/admin/orders/board">{t("অর্ডার কোন ধাপে")}</Link>
            </Button>
          </>
        }
      />

      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{t(sp.error ?? sp.ok ?? "")}</AlertDescription>
        </Alert>
      )}

      {/* live: who is working on what, right now */}
      <section className="paper-card border-[#8A4B08]/30 p-4" aria-label={t("এখন কাজ চলছে")}>
        <h2 className="flex items-center gap-2 text-[17px] font-semibold">
          <Radio className="size-4.5 text-[#8A4B08]" aria-hidden />
          {t("এখন কাজ চলছে")}{" "}
          <span className="num text-[14px] font-medium text-stone">({digits(locale, liveWork.length)})</span>
        </h2>
        {liveWork.length === 0 ? (
          <p className="mt-1.5 text-[14.5px] text-stone">
            {t("এই মুহূর্তে কেউ কাজ শুরু করে রাখেননি — কারিগর “শুরু করলাম” চাপলেই এখানে দেখা যাবে।")}
          </p>
        ) : (
          <ul className="mt-2.5 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {liveWork.map((w) => (
              <li key={w.taskId} className="rounded-md border border-ink/12 bg-paper/60 px-3.5 py-2.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[15px]">
                  <span className="font-semibold">{t(w.garment)}</span>
                  <span className="num text-[13px] text-stone">×{digits(locale, w.qty)}</span>
                  <span className="rounded-sm bg-[#FCE4CC] px-2 py-0.5 text-[12.5px] font-medium text-[#8A4B08]">
                    {t("{stage} চলছে", { stage: t(STAGE_BN[w.stage] ?? w.stage) })}
                  </span>
                </div>
                <p className="mt-0.5 text-[13.5px] text-ink-3">
                  {t("বানাচ্ছেন")} <span className="font-semibold text-ink">{w.workerName}</span> ·{" "}
                  <Link href={`/admin/orders/${w.orderId}`} className="code chalk-link">{w.orderNo}</Link>
                  {w.startedAt && <span className="num"> · {elapsedLabel(t, locale, w.startedAt)}</span>}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="rounded-lg border border-chalk/40 bg-chalk-light/40 p-4" aria-label={t("কারিগরের জানানো সমস্যা")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-[17px] font-semibold text-chalk">
            <AlertTriangle className="size-4.5" aria-hidden />
            {t("কারিগরের জানানো সমস্যা")}{" "}
            <span className="num text-[14px] font-medium">({digits(locale, problemTotal)})</span>
          </h2>
          <Link href="/admin/problems" className="chalk-link text-[14.5px] font-semibold">
            {t("সব সমস্যা দেখুন →")}
          </Link>
        </div>
        {problemNotes.length === 0 ? (
          <p className="mt-1.5 text-[14.5px] text-stone">
            {t("এখনো কোনো কারিগর সমস্যা জানাননি — জানালে লেখাটা এখানেই দেখা যাবে।")}
          </p>
        ) : (
          <ul className="mt-2.5 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {problemNotes.map((n) => (
              <ProblemNoteCard key={n.id} note={n} returnPath="/admin/tasks" />
            ))}
          </ul>
        )}
      </section>

      {/* filter bar — every control is h-10 so nothing sits crooked */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-full sm:w-[300px]">
              <LiveSearchInput
                param="q"
                value={sp.q ?? ""}
                params={sp.worker ? { worker: sp.worker } : {}}
                placeholder={t("অর্ডার নং, কাস্টমার বা পোশাক খুঁজুন…")}
                className="h-10"
              />
            </div>
            <div className="w-full sm:w-[260px]">
              <LiveSelectFilter
                param="worker"
                value={sp.worker ?? "all"}
                params={sp.q ? { q: sp.q } : {}}
                options={[
                  { value: "all", label: t("সবার কাজ ({n})", { n: digits(locale, allRows.length) }) },
                  { value: "unassigned", label: t("বণ্টন ছাড়া ({n})", { n: digits(locale, allRows.filter((r) => !r.t.workerId).length) }) },
                  ...workerRows.map((w) => ({ value: w.id, label: w.name })),
                ]}
                ariaLabel={t("কারিগর ফিল্টার")}
                className="h-10"
                placeholder={t("সবার কাজ")}
              />
            </div>
            <Button asChild type="button" variant="outline" className="h-10">
              <Link href="/admin/tasks">{t("রিসেট")}</Link>
            </Button>
            <span className="ml-auto inline-flex items-center gap-1.5 text-[13.5px] text-stone">
              <ArrowUpDown className="size-3.5" />
              {t("ডেডলাইন অনুযায়ী সাজানো")}
            </span>
          </div>
        </CardContent>
      </Card>

      {/* 4 columns — only the current page's rows are rendered */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => {
          const list = byStatus(col.statuses);
          return (
            <section
              key={col.key}
              className="paper-card flex min-h-[240px] flex-col"
            >
              <div className="flex items-center justify-between border-b border-ink/12 px-4 py-3">
                <h2 className="text-[16.5px] font-medium">{t(col.title)}</h2>
                <Badge variant="default" className="num">
                  {digits(locale, list.length)}
                </Badge>
              </div>
              <div className="flex-1 space-y-3 p-3">
                {list.length === 0 && <Empty>{t("এই কলামে কিছু নেই।")}</Empty>}
                {list.map(({ t: task, orderId, orderNo, delivery, orderStatus, garment, qty, customerName }) => {
                  const late = isOverdue(orderStatus, delivery);
                  const worker = workerRows.find((w) => w.id === task.workerId);
                  return (
                    <article
                      key={task.id}
                      className="min-w-0 rounded-md border border-ink/12 bg-paper/60 p-3 shadow-2xs"
                    >
                      <div className="flex min-w-0 items-baseline justify-between gap-2">
                        <Link
                          href={`/admin/orders/${orderId}`}
                          className="chalk-link code truncate text-[14px] font-medium"
                        >
                          {orderNo}
                        </Link>
                        <Badge variant="outline" className="shrink-0">
                          {t(STAGE_BN[task.stage] ?? task.stage)}
                        </Badge>
                      </div>
                      <div className="mt-1.5 truncate text-[15px] font-medium">
                        {t(garment)} <span className="num text-stone">×{digits(locale, qty)}</span>
                      </div>
                      <div className="truncate text-[13px] text-ink-3">{customerName}</div>
                      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[13px]">
                        <span className={late ? "font-medium text-chalk" : "text-stone"}>
                          <span className="num">{digits(locale, dateShort(delivery))}</span> · {deliveryLabel(t, locale, daysUntil(delivery))}
                        </span>
                        <span className="num font-medium text-gold-dark">
                          {money(locale, Number(task.pieceRate ?? 0))}
                        </span>
                      </div>

                      <div className="mt-2 text-[13.5px]">
                        {worker ? (
                          <span className="inline-flex items-center gap-1 text-ink">
                            <CheckCircle2 className="size-3.5 text-[#1D6B3F]" />
                            {worker.name}
                            {task.status === "in_progress" && task.startedAt && (
                              <span className="num text-[12.5px] text-[#8A4B08]">· {elapsedLabel(t, locale, task.startedAt)}</span>
                            )}
                          </span>
                        ) : (
                          <Badge variant="warning">
                            <Clock className="size-3" /> {t("বণ্টন ছাড়া")}
                          </Badge>
                        )}
                      </div>

                      {task.qcNote && (
                        <p className="mt-2 rounded-md bg-chalk-light/60 px-2.5 py-1.5 text-[13px] text-chalk">
                          {t("কারণ:")} {task.qcNote}
                        </p>
                      )}

                      {/* actions stack vertically — no horizontal overflow */}
                      <div className="mt-3 space-y-2 border-t border-ink/10 pt-2.5">
                        {["assigned", "rework"].includes(task.status) && (
                          <Button asChild variant="outline" className="h-10 w-full">
                            <Link href={`/admin/orders/${orderId}#work`}>
                              {t("অর্ডারের পেজে কারিগর বণ্টন করুন →")}
                            </Link>
                          </Button>
                        )}

                        <div className="flex flex-col gap-1.5">
                          {(task.status === "assigned" || task.status === "rework") && task.workerId && (
                            <form action={moveTask}>
                              <input type="hidden" name="id" value={task.id} />
                              <input type="hidden" name="action" value="start" />
                              <input
                                type="hidden"
                                name="return_path"
                                value={`/admin/tasks?worker=${sp.worker ?? "all"}&page=${safePage}`}
                              />
                              <SubmitButton className="h-10 w-full">
                                {t("শুরু করলাম")}
                              </SubmitButton>
                            </form>
                          )}

                          {!task.workerId && (
                            <form action={autoDistributeTasks}>
                              <input type="hidden" name="task_id" value={task.id} />
                              <input
                                type="hidden"
                                name="return_path"
                                value={`/admin/tasks?worker=${sp.worker ?? "all"}&page=${safePage}`}
                              />
                              <SubmitButton variant="gold" className="h-10 w-full">
                                <Sparkles className="size-4" /> {t("অটো বণ্টন")}
                              </SubmitButton>
                            </form>
                          )}

                          {task.status === "in_progress" && (
                            <form action={moveTask}>
                              <input type="hidden" name="id" value={task.id} />
                              <input type="hidden" name="action" value="done" />
                              <input
                                type="hidden"
                                name="return_path"
                                value={`/admin/tasks?worker=${sp.worker ?? "all"}&page=${safePage}`}
                              />
                              <SubmitButton className="h-10 w-full">
                                {t("শেষ করলাম")}
                              </SubmitButton>
                            </form>
                          )}

                          {task.status === "done" && (
                            <div className="grid grid-cols-2 gap-1.5">
                              <form action={moveTask}>
                                <input type="hidden" name="id" value={task.id} />
                                <input type="hidden" name="action" value="qc" />
                                <input
                                  type="hidden"
                                  name="return_path"
                                  value={`/admin/tasks?worker=${sp.worker ?? "all"}&page=${safePage}`}
                                />
                                <SubmitButton
                                 
                                  className="h-10 w-full bg-[#1D6B3F] text-white hover:bg-[#1D6B3F]/90"
                                >
                                  {t("✓ QC পাস")}
                                </SubmitButton>
                              </form>
                              <form action={moveTask} className="space-y-1.5">
                                <input type="hidden" name="id" value={task.id} />
                                <input type="hidden" name="action" value="rework" />
                                <input
                                  name="note"
                                  placeholder={t("রিওয়ার্কের কারণ (কারিগর দেখবেন)")}
                                  aria-label={t("রিওয়ার্কের কারণ")}
                                  className="h-10 w-full rounded-md border border-ink/20 bg-white px-2.5 text-[13.5px] outline-none focus:border-chalk"
                                />
                                <input
                                  type="hidden"
                                  name="return_path"
                                  value={`/admin/tasks?worker=${sp.worker ?? "all"}&page=${safePage}`}
                                />
                                <SubmitButton variant="destructive" className="h-10 w-full">
                                  {t("রিওয়ার্ক")}
                                </SubmitButton>
                              </form>
                            </div>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

    </div>
  );
}
