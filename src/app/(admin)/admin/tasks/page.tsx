import { SubmitButton } from "@/components/admin/SubmitButton";
import { viewFields } from "@/server/repositories/views";
import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { Sparkles, CheckCircle2, Clock, ArrowUpDown, AlertTriangle, Radio } from "lucide-react";
import { db } from "@/db";
import { customers, garmentTypes, orderItems, orders, tasks, workers } from "@/db/schema";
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
import { bnNumber, bnTaka, dateShort, daysUntil } from "@/lib/format";
import { STAGE_BN, deliveryLineBn, elapsedBn } from "@/lib/worker-flow";
import { listLiveWork, listProblemNotes } from "@/server/services/worker-dashboard";
import { isOverdue } from "@/lib/order-status";
import { autoDistributeTasks, moveTask } from "../actions";

export const dynamic = "force-dynamic";

const COLUMNS: { key: string; title: string; statuses: string[] }[] = [
  { key: "assigned", title: "অ্যাসাইন / অপেক্ষমাণ", statuses: ["assigned", "rework"] },
  { key: "progress", title: "কাজ চলছে", statuses: ["in_progress"] },
  { key: "done", title: "শেষ — QC বাকি", statuses: ["done"] },
  { key: "passed", title: "যাচাই পাস", statuses: ["qc_passed"] },
];

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<{ worker?: string; q?: string; page?: string; ok?: string; error?: string }>;
}) {
  await requireAdminPage();
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);

  const [allRows, workerRows, liveWork, problemNotes] = await Promise.all([
    db
      .select({
        t: viewFields(tasks),
        orderId: orders.id,
        orderNo: orders.orderNo,
        delivery: orders.deliveryDate,
        orderStatus: orders.status,
        garment: garmentTypes.nameBn,
        qty: orderItems.quantity,
        customerName: customers.name,
      })
      .from(tasks)
      .innerJoin(orderItems, eq(tasks.orderItemId, orderItems.id))
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .orderBy(asc(orders.deliveryDate), asc(tasks.assignedAt))
      .limit(600),
    db.select().from(workers).where(eq(workers.isActive, true)).orderBy(asc(workers.name)),
    listLiveWork(),
    listProblemNotes(),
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
        eyebrow="কাজ বণ্টন ও QC"
        title="কাজ বণ্টন ও QC"
        sub={`কে কোন পোশাক বানাচ্ছেন, কার QC বাকি — সব এক পাতায়। মোট ${bnNumber(filtered.length)}টি কাজ, ${bnNumber(openCount)}টি চলমান এবং ${bnNumber(unassignedCount)}টি অবণ্টিত।`}
        actions={
          <>
            <form action={autoDistributeTasks}>
              <input type="hidden" name="return_path" value="/admin/tasks" />
              <SubmitButton variant="gold">
                <Sparkles className="size-4" />
                স্বয়ংক্রিয় বণ্টন
              </SubmitButton>
            </form>
            <Button asChild variant="outline">
              <Link href="/admin/workers">সব কারিগর</Link>
            </Button>
            <Button asChild variant="default">
              <Link href="/admin/orders/board">অর্ডার কোন ধাপে</Link>
            </Button>
          </>
        }
      />

      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{sp.error ?? sp.ok}</AlertDescription>
        </Alert>
      )}

      {/* live: who is working on what, right now */}
      <section className="paper-card border-[#8A4B08]/30 p-4" aria-label="এখন কাজ চলছে">
        <h2 className="flex items-center gap-2 text-[17px] font-semibold">
          <Radio className="size-4.5 text-[#8A4B08]" aria-hidden />
          এখন কাজ চলছে{" "}
          <span className="num text-[14px] font-medium text-stone">({bnNumber(liveWork.length)})</span>
        </h2>
        {liveWork.length === 0 ? (
          <p className="mt-1.5 text-[14.5px] text-stone">
            এই মুহূর্তে কেউ কাজ শুরু করে রাখেননি — কারিগর “শুরু করলাম” চাপলেই এখানে দেখা যাবে।
          </p>
        ) : (
          <ul className="mt-2.5 grid gap-2 md:grid-cols-2 xl:grid-cols-3">
            {liveWork.map((w) => (
              <li key={w.taskId} className="rounded-md border border-ink/12 bg-paper/60 px-3.5 py-2.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[15px]">
                  <span className="font-semibold">{w.garment}</span>
                  <span className="num text-[13px] text-stone">×{bnNumber(w.qty)}</span>
                  <span className="rounded-sm bg-[#FCE4CC] px-2 py-0.5 text-[12.5px] font-medium text-[#8A4B08]">
                    {STAGE_BN[w.stage] ?? w.stage} চলছে
                  </span>
                </div>
                <p className="mt-0.5 text-[13.5px] text-ink-3">
                  বানাচ্ছেন <span className="font-semibold text-ink">{w.workerName}</span> ·{" "}
                  <Link href={`/admin/orders/${w.orderId}`} className="code chalk-link">{w.orderNo}</Link>
                  {w.startedAt && <span className="num"> · {elapsedBn(w.startedAt)}</span>}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      {problemNotes.length > 0 && (
        <section className="rounded-lg border border-chalk/40 bg-chalk-light/40 p-4" aria-label="কারিগরের জানানো সমস্যা">
          <h2 className="flex items-center gap-2 text-[17px] font-semibold text-chalk">
            <AlertTriangle className="size-4.5" aria-hidden />
            কারিগরের জানানো সমস্যা
          </h2>
          <ul className="mt-2 space-y-1.5">
            {problemNotes.map((n) => (
              <li key={n.id} className="flex flex-wrap items-baseline gap-x-2 text-[14.5px]">
                <span>{n.body}</span>
                {n.relatedOrderId && (
                  <Link href={`/admin/orders/${n.relatedOrderId}`} className="chalk-link font-medium">
                    অর্ডার খুলুন →
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* filter bar — every control is h-10 so nothing sits crooked */}
      <Card>
        <CardContent className="pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-full sm:w-[300px]">
              <LiveSearchInput
                param="q"
                value={sp.q ?? ""}
                params={sp.worker ? { worker: sp.worker } : {}}
                placeholder="অর্ডার নং, কাস্টমার বা পোশাক খুঁজুন…"
                className="h-10"
              />
            </div>
            <div className="w-full sm:w-[260px]">
              <LiveSelectFilter
                param="worker"
                value={sp.worker ?? "all"}
                params={sp.q ? { q: sp.q } : {}}
                options={[
                  { value: "all", label: `সবার কাজ (${bnNumber(allRows.length)})` },
                  { value: "unassigned", label: `বণ্টন ছাড়া (${bnNumber(allRows.filter((r) => !r.t.workerId).length)})` },
                  ...workerRows.map((w) => ({ value: w.id, label: w.name })),
                ]}
                ariaLabel="কারিগর ফিল্টার"
                className="h-10"
                placeholder="সবার কাজ"
              />
            </div>
            <Button asChild type="button" variant="outline" className="h-10">
              <Link href="/admin/tasks">রিসেট</Link>
            </Button>
            <span className="ml-auto inline-flex items-center gap-1.5 text-[13.5px] text-stone">
              <ArrowUpDown className="size-3.5" />
              ডেডলাইন অনুযায়ী সাজানো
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
                <h2 className="text-[16.5px] font-medium">{col.title}</h2>
                <Badge variant="default" className="num">
                  {list.length}
                </Badge>
              </div>
              <div className="flex-1 space-y-3 p-3">
                {list.length === 0 && <Empty>এই কলামে কিছু নেই।</Empty>}
                {list.map(({ t, orderId, orderNo, delivery, orderStatus, garment, qty, customerName }) => {
                  const late = isOverdue(orderStatus, delivery);
                  const worker = workerRows.find((w) => w.id === t.workerId);
                  return (
                    <article
                      key={t.id}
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
                          {STAGE_BN[t.stage] ?? t.stage}
                        </Badge>
                      </div>
                      <div className="mt-1.5 truncate text-[15px] font-medium">
                        {garment} <span className="num text-stone">×{bnNumber(qty)}</span>
                      </div>
                      <div className="truncate text-[13px] text-ink-3">{customerName}</div>
                      <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[13px]">
                        <span className={late ? "font-medium text-chalk" : "text-stone"}>
                          <span className="num">{bnNumber(dateShort(delivery))}</span> · {deliveryLineBn(daysUntil(delivery)).text}
                        </span>
                        <span className="num font-medium text-gold-dark">
                          {bnTaka(Number(t.pieceRate ?? 0))}
                        </span>
                      </div>

                      <div className="mt-2 text-[13.5px]">
                        {worker ? (
                          <span className="inline-flex items-center gap-1 text-ink">
                            <CheckCircle2 className="size-3.5 text-[#1D6B3F]" />
                            {worker.name}
                            {t.status === "in_progress" && t.startedAt && (
                              <span className="num text-[12.5px] text-[#8A4B08]">· {elapsedBn(t.startedAt)}</span>
                            )}
                          </span>
                        ) : (
                          <Badge variant="warning">
                            <Clock className="size-3" /> বণ্টন ছাড়া
                          </Badge>
                        )}
                      </div>

                      {t.qcNote && (
                        <p className="mt-2 rounded-md bg-chalk-light/60 px-2.5 py-1.5 text-[13px] text-chalk">
                          কারণ: {t.qcNote}
                        </p>
                      )}

                      {/* actions stack vertically — no horizontal overflow */}
                      <div className="mt-3 space-y-2 border-t border-ink/10 pt-2.5">
                        {["assigned", "rework"].includes(t.status) && (
                          <Button asChild variant="outline" className="h-10 w-full">
                            <Link href={`/admin/orders/${orderId}#work`}>
                              অর্ডারের পেজে কারিগর বণ্টন করুন →
                            </Link>
                          </Button>
                        )}

                        <div className="flex flex-col gap-1.5">
                          {(t.status === "assigned" || t.status === "rework") && t.workerId && (
                            <form action={moveTask}>
                              <input type="hidden" name="id" value={t.id} />
                              <input type="hidden" name="action" value="start" />
                              <input
                                type="hidden"
                                name="return_path"
                                value={`/admin/tasks?worker=${sp.worker ?? "all"}&page=${safePage}`}
                              />
                              <SubmitButton className="h-10 w-full">
                                শুরু করলাম
                              </SubmitButton>
                            </form>
                          )}

                          {!t.workerId && (
                            <form action={autoDistributeTasks}>
                              <input type="hidden" name="task_id" value={t.id} />
                              <input
                                type="hidden"
                                name="return_path"
                                value={`/admin/tasks?worker=${sp.worker ?? "all"}&page=${safePage}`}
                              />
                              <SubmitButton variant="gold" className="h-10 w-full">
                                <Sparkles className="size-4" /> অটো বণ্টন
                              </SubmitButton>
                            </form>
                          )}

                          {t.status === "in_progress" && (
                            <form action={moveTask}>
                              <input type="hidden" name="id" value={t.id} />
                              <input type="hidden" name="action" value="done" />
                              <input
                                type="hidden"
                                name="return_path"
                                value={`/admin/tasks?worker=${sp.worker ?? "all"}&page=${safePage}`}
                              />
                              <SubmitButton className="h-10 w-full">
                                শেষ করলাম
                              </SubmitButton>
                            </form>
                          )}

                          {t.status === "done" && (
                            <div className="grid grid-cols-2 gap-1.5">
                              <form action={moveTask}>
                                <input type="hidden" name="id" value={t.id} />
                                <input type="hidden" name="action" value="qc" />
                                <input
                                  type="hidden"
                                  name="return_path"
                                  value={`/admin/tasks?worker=${sp.worker ?? "all"}&page=${safePage}`}
                                />
                                <SubmitButton
                                 
                                  className="h-10 w-full bg-[#1D6B3F] text-white hover:bg-[#1D6B3F]/90"
                                >
                                  ✓ QC পাস
                                </SubmitButton>
                              </form>
                              <form action={moveTask} className="space-y-1.5">
                                <input type="hidden" name="id" value={t.id} />
                                <input type="hidden" name="action" value="rework" />
                                <input
                                  name="note"
                                  placeholder="রিওয়ার্কের কারণ (কারিগর দেখবেন)"
                                  aria-label="রিওয়ার্কের কারণ"
                                  className="h-10 w-full rounded-md border border-ink/20 bg-white px-2.5 text-[13.5px] outline-none focus:border-chalk"
                                />
                                <input
                                  type="hidden"
                                  name="return_path"
                                  value={`/admin/tasks?worker=${sp.worker ?? "all"}&page=${safePage}`}
                                />
                                <SubmitButton variant="destructive" className="h-10 w-full">
                                  রিওয়ার্ক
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
