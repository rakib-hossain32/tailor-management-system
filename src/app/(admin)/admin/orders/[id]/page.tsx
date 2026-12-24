import { SubmitButton } from "@/components/admin/SubmitButton";
import { getPinnedMeasurementSchemas } from "@/server/repositories/measurement-schema";
import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Sparkles, CheckCircle2, Clock } from "lucide-react";
import {
  getOrderWithCustomer,
  listMeasurementProfilesForCustomer,
  listMeasurementSetsByIds,
  listOrderItemsWithGarment,
  listOrderStatusHistory,
  listTasksForOrderItems,
} from "@/server/queries/orders";
import { listPaymentsForOrder } from "@/server/queries/payments";
import { listActiveWorkers } from "@/server/queries/workers";
import { StatusBadge, DueBadge, UrgentBadge } from "@/components/StatusBadge";
import { FlowSteps, flowStepForStatus } from "@/components/admin/FlowSteps";
import { OrderActions } from "@/components/OrderActions";
import { QuickPayment } from "@/components/QuickPayment";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { dateLong, digits, money, relativeDay } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locale";
import { formatMeasurement } from "@/lib/units";
import { isOverdue, statusMeta } from "@/lib/order-status";
import type { MeasurementSchema, StyleSchema } from "@/lib/measurements";
import { autoDistributeTasks, moveTask } from "../../actions";

export const dynamic = "force-dynamic";

const TASK_STATUS: Record<string, { label: string; variant: "secondary" | "info" | "warning" | "success" | "destructive" | "outline" }> = {
  assigned: { label: "অপেক্ষমাণ", variant: "secondary" },
  in_progress: { label: "কাজ চলছে", variant: "info" },
  done: { label: "শেষ — QC বাকি", variant: "warning" },
  qc_passed: { label: "✓ QC পাস", variant: "success" },
  rework: { label: "রিওয়ার্ক", variant: "destructive" },
  cancelled: { label: "বাতিল", variant: "outline" },
};

/** Locale-aware version of worker-flow's elapsedBn (same wording). */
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

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const { id } = await params;
  const sp = await searchParams;

  const head = await getOrderWithCustomer(id);
  if (head.length === 0) notFound();
  const { o, c } = head[0];

  const [items, history, pays, profiles, activeWorkers] = await Promise.all([
    listOrderItemsWithGarment(id),
    listOrderStatusHistory(id),
    listPaymentsForOrder(id),
    listMeasurementProfilesForCustomer(c.id),
    listActiveWorkers(),
  ]);

  const itemIds = items.map((i) => i.oi.id);
  const itemTasks = await listTasksForOrderItems(itemIds);
  const tasksByItem = new Map<string, typeof itemTasks>();
  for (const task of itemTasks) {
    const list = tasksByItem.get(task.orderItemId) ?? [];
    list.push(task);
    tasksByItem.set(task.orderItemId, list);
  }
  const workerById = new Map(activeWorkers.map((w) => [w.id, w]));

  const setIds = items.map((i) => i.oi.measurementSetId).filter(Boolean) as string[];
  const sets = await listMeasurementSetsByIds(setIds);
  const schemaById = await getPinnedMeasurementSchemas(sets);
  const setById = new Map(sets.map((s) => [s.id, s]));
  const profileById = new Map(profiles.map((p) => [p.id, p]));

  const late = isOverdue(o.status, o.deliveryDate);
  const days = daysUntil(o.deliveryDate);
  const meta = statusMeta(o.status);
  const flowStep = flowStepForStatus(o.status);

  // One plain sentence: what does the owner do next on THIS page?
  const qcWaiting = itemTasks.filter((task) => task.status === "done");
  const unassigned = itemTasks.filter((task) => !task.workerId && ["assigned", "rework"].includes(task.status));
  const nextHint =
    o.status === "delivered"
      ? t("অর্ডার সম্পন্ন — ডেলিভারি হয়ে গেছে। নতুন অর্ডার শুরু করতে সাইডবারের “নতুন অর্ডার নিন” চাপুন।")
      : o.status === "cancelled"
        ? t("অর্ডারটি বাতিল করা হয়েছে।")
        : qcWaiting.length > 0
          ? t("এখন আপনার কাজ: {stages} ধাপের QC করুন — নিচে কাজের তালিকায় “QC পাস” বা “রিওয়ার্ক” বাটন আছে।", { stages: qcWaiting.map((task) => t(STAGE_BN[task.stage] ?? task.stage)).join(", ") })
          : unassigned.length > 0 && ["confirmed", "cutting", "stitching", "finishing"].includes(o.status)
            ? t("এখন আপনার কাজ: বণ্টন ছাড়া কাজগুলোতে কারিগর বেছে দিন (নিচের তালিকা), অথবা “স্বয়ংক্রিয় বণ্টন” চাপুন।")
            : o.status === "trial_ready"
              ? t("ট্রায়ালের জন্য প্রস্তুত — কাস্টমার এলে ট্রায়াল দেখে “রেডি” করুন, বকেয়া থাকলে ডানদিকে পেমেন্ট নিন।")
              : o.status === "ready"
                ? Number(o.dueAmount) > 0
                  ? t("পোশাক প্রস্তুত — বকেয়া টাকা নিয়ে ডেলিভারি দিন (ডানদিকে পেমেন্ট ও ডেলিভারি বাটন)।")
                  : t("পোশাক প্রস্তুত ও পরিশোধিত — ডেলিভারি দিয়ে দিন।")
                : ["confirmed", "cutting", "stitching", "finishing", "alteration"].includes(o.status)
                  ? t("কাজ চলছে — কারিগর ধাপ শেষ করলে এখানেই QC বাটন আসবে, বোর্ডে যেতে হবে না।")
                  : null;

  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="chalk-link inline-block text-[14.5px] text-gold-dark">
        {t("← সব অর্ডার")}
      </Link>

      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{t(sp.error ?? sp.ok ?? "")}</AlertDescription>
        </Alert>
      )}

      <header className="paper-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="code text-[26px] font-semibold sm:text-[30px]">{o.orderNo}</span>
              <StatusBadge status={o.status} size="md" />
              {o.priority === "urgent" && <UrgentBadge />}
              {o.source === "online" && <Badge variant="gold">{t("অনলাইন অনুরোধ")}</Badge>}
            </div>
            <p className="mt-2 text-[15px] text-ink-3">
              {t(meta.hintBn)} · {t("অর্ডার {date}", { date: dateLong(locale, o.orderDate) })} · {t(o.type === "alteration" ? "অল্টারেশন" : "নতুন অর্ডার")}
            </p>
            <div className="mt-4 flex flex-wrap gap-6">
              <div>
                <div className="smallcaps text-stone">{t("ডেলিভারি")}</div>
                <div className={`num text-[19px] ${late ? "text-chalk" : ""}`}>{digits(locale, dateShort(o.deliveryDate))}</div>
                <div className={`text-[13.5px] ${late ? "text-chalk" : "text-stone"}`}>
                  {late ? t("{n} দিন দেরি", { n: digits(locale, Math.abs(days ?? 0)) }) : relativeDay(locale, o.deliveryDate)}
                </div>
              </div>
              {o.trialDate && (
                <div>
                  <div className="smallcaps text-stone">{t("ট্রায়াল")}</div>
                  <div className="num text-[19px]">{digits(locale, dateShort(o.trialDate))}</div>
                  <div className="text-[13.5px] text-stone">{relativeDay(locale, o.trialDate)}</div>
                </div>
              )}
              <div>
                <div className="smallcaps text-stone">{t("মোট")}</div>
                <div className="num text-[19px]">{money(locale, o.total)}</div>
                <div className="text-[13.5px] text-stone">{t("ছাড় {amount}", { amount: money(locale, o.discount) })}</div>
              </div>
              <div>
                <div className="smallcaps text-stone">{t("বকেয়া")}</div>
                <div className={`num text-[19px] ${Number(o.dueAmount) > 0 ? "text-chalk" : "text-[#1D6B3F]"}`}>
                  {money(locale, o.dueAmount)}
                </div>
                <div className="text-[13.5px] text-stone">{t("পরিশোধিত {amount}", { amount: money(locale, o.paidAmount) })}</div>
              </div>
            </div>
          </div>

          <div className="min-w-[240px] flex-1 sm:max-w-sm">
            <div className="smallcaps mb-1.5 text-stone">{t("কাস্টমার")}</div>
            <Link
              href={`/admin/customers/${c.id}`}
              className="chalk-link font-display text-[21px] leading-tight"
            >
              {c.name}
            </Link>
            <div className="num mt-1 text-[15px] text-ink-3">{digits(locale, c.phone.replace("+88", ""))}</div>
            <div className="mt-1 text-[14px] text-ink-3">{c.address}</div>
            {c.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {c.tags.map((tag) => (
                  <Badge key={tag} variant="gold">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>

        {o.notes && (
          <p className="mt-5 border-l-2 border-gold bg-gold-light/40 px-4 py-2.5 text-[14.5px]">{o.notes}</p>
        )}
      </header>

      <FlowSteps current={flowStep} />

      {nextHint && (
        <p className="rounded-md border border-gold/50 bg-gold-light/35 px-4 py-3 text-[15px]">
          {nextHint}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        <div className="space-y-6">
          {/* items + measurement snapshot + worker assignment */}
          <section className="paper-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/15 px-5 py-3.5">
              <div>
                <h2 className="text-xl">{t("পোশাক, মাপ স্ন্যাপশট ও কারিগর বণ্টন")}</h2>
                <p className="text-[13.5px] text-stone">
                  {t("অর্ডার তৈরির সময়ের মাপ — পরে কাস্টমারের মাপ বদলালেও এটি বদলাবে না।")}
                </p>
              </div>
              <form action={autoDistributeTasks}>
                <input type="hidden" name="return_path" value={`/admin/orders/${o.id}`} />
                <SubmitButton variant="gold" size="sm">
                  <Sparkles className="size-3.5" />
                  {t("অবণ্টিত কাজ স্বয়ংক্রিয় বণ্টন করুন")}
                </SubmitButton>
              </form>
            </div>
            <div className="divide-y divide-ink/10">
              {items.map(({ oi, g }) => {
                const set = oi.measurementSetId ? setById.get(oi.measurementSetId) : undefined;
                const profile = oi.profileId ? profileById.get(oi.profileId) : undefined;
                const pinned = set ? schemaById.get(set.garmentSchemaVersionId) : undefined;
                const schema = (pinned?.measurementSchema ?? g.measurementSchema) as unknown as MeasurementSchema;
                const styleSchema = (pinned?.styleSchema ?? g.styleSchema) as unknown as StyleSchema;
                const fields = (schema.groups ?? [])
                  .flatMap((gr) => gr.fields)
                  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
                const styles = (oi.styleOverrides ?? {}) as Record<string, string>;
                const ownTasks = tasksByItem.get(oi.id) ?? [];

                return (
                  <article key={oi.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h3 className="text-[19px]">
                        {t(g.nameBn)}
                        <span className="num ml-2 text-[15px] text-stone">
                          × {digits(locale, oi.quantity)} · {money(locale, oi.unitPrice)}
                        </span>
                      </h3>
                      <div className="text-[13.5px] text-ink-3">
                        {profile && <span className="mr-3">{t("মাপ: {name}", { name: profile.displayName })}</span>}
                        <span>
                          {t("কাপড়:")} {t(oi.fabricSource === "customer" ? "কাস্টমারের নিজের" : "দোকানের স্টক")}
                          {Number(oi.fabricQty) > 0 && (
                            <span className="num"> · {digits(locale, Number(oi.fabricQty))} {t("গজ")}</span>
                          )}
                        </span>
                      </div>
                    </div>

                    {set ? (
                      <>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Badge>{t("মাপ v{n}", { n: digits(locale, set.version) })}</Badge>
                          <span className="text-[13px] text-stone">
                            {t(
                              set.source === "fit_adjusted"
                                ? "ফিট-কারেকশন"
                                : set.source === "reused"
                                  ? "পুরনো মাপ ব্যবহৃত"
                                  : set.source === "from_garment"
                                    ? "রেফারেন্স পোশাক থেকে"
                                    : "দোকানে মাপা",
                            )}
                            {t(set.verified ? " · ✓ যাচাইকৃত" : " · অযাচাইকৃত")}
                          </span>
                        </div>
                        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 sm:grid-cols-3 lg:grid-cols-4">
                          {fields.map((f) => (
                            <div
                              key={f.key}
                              className="flex items-baseline justify-between gap-2 border-b border-dashed border-stone/40 py-1"
                            >
                              <dt className="text-[13.5px] text-ink-3">{t(f.label_bn)}</dt>
                              <dd className="num text-[15px] font-medium">
                                {digits(locale, formatMeasurement((set.values as Record<string, number>)?.[f.key], "inch"))}
                                <span className="ml-0.5 text-[11px] text-stone">″</span>
                              </dd>
                            </div>
                          ))}
                        </dl>
                        {set.changeNote && (
                          <p className="mt-2 text-[13.5px] text-chalk">{t("নোট:")} {set.changeNote}</p>
                        )}
                      </>
                    ) : (
                      <p className="mt-2 text-[14px] text-stone">{t("মাপ সংযুক্ত নেই।")}</p>
                    )}

                    <div className="mt-3 flex flex-wrap gap-2">
                      {Object.entries(styles)
                        .filter(([, v]) => v && v !== "none")
                        .map(([k, v]) => {
                          const opt = styleSchema.options.find((so) => so.key === k);
                          const label = opt?.choices?.find((ch) => ch.value.trim() === v)?.label_bn ?? v;
                          return (
                            <Badge key={k} variant="outline">
                              {opt?.label_bn ? t(opt.label_bn) : ""}: {t(label)}
                            </Badge>
                          );
                        })}
                    </div>
                    {oi.designNotes && <p className="mt-2 text-[14px] text-ink-3">{t("নোট:")} {oi.designNotes}</p>}

                    {/* Worker tasks for this item — assignment, progress
                        and QC all live HERE on the order page (step 4).
                        The tasks board is only an overview. */}
                    <div id="work" className="mt-4 scroll-mt-24 rounded-md border border-ink/12 bg-paper/60 p-3.5">
                      <div className="smallcaps mb-2 text-stone">{t("কাজ ও QC (কাটিং · সেলাই · ফিনিশিং)")}</div>
                      {ownTasks.length === 0 ? (
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[14px] text-ink-3">
                          <span>{t("এই আইটেমে এখনো টাস্ক তৈরি হয়নি।")}</span>
                          <form action={autoDistributeTasks}>
                            <input type="hidden" name="return_path" value={`/admin/orders/${o.id}`} />
                            <SubmitButton size="sm" variant="gold">
                              <Sparkles className="size-3.5" /> {t("টাস্ক তৈরি ও স্বয়ংক্রিয় বণ্টন করুন")}
                            </SubmitButton>
                          </form>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {ownTasks.map((task) => {
                            const w = task.workerId ? workerById.get(task.workerId) : undefined;
                            const roleWorkers = activeWorkers.filter((aw) => aw.role === task.stage);
                            const candidates = roleWorkers.length > 0 ? roleWorkers : activeWorkers;
                            const ts = TASK_STATUS[task.status] ?? TASK_STATUS.assigned;
                            const taskForm = (action: string, label: string, variant: "default" | "gold" | "outline" | "destructive", className = "") => (
                              <form key={action} action={moveTask} className="flex flex-wrap items-center gap-1.5">
                                <input type="hidden" name="id" value={task.id} />
                                <input type="hidden" name="action" value={action} />
                                <input type="hidden" name="return_path" value={`/admin/orders/${o.id}`} />
                                {action === "rework" && (
                                  <input
                                    name="note"
                                    placeholder={t("রিওয়ার্কের কারণ (কারিগর দেখবেন)")}
                                    aria-label={t("রিওয়ার্কের কারণ")}
                                    className="h-11 min-w-44 flex-1 rounded-md border border-ink/20 bg-white px-2.5 text-[13.5px] outline-none focus:border-chalk sm:flex-none"
                                  />
                                )}
                                <SubmitButton size="sm" variant={variant} className={`min-h-11 px-4 text-[14.5px] ${className}`}>
                                  {t(label)}
                                </SubmitButton>
                              </form>
                            );
                            return (
                              <div
                                key={task.id}
                                className="space-y-2 border-b border-dashed border-ink/10 pb-3 last:border-b-0 last:pb-0"
                              >
                                <div className="flex flex-wrap items-center gap-2 text-[14px]">
                                  <Badge variant="outline">{t(STAGE_BN[task.stage] ?? task.stage)}</Badge>
                                  <Badge variant={ts.variant}>{t(ts.label)}</Badge>
                                  {w ? (
                                    <span className="inline-flex flex-wrap items-center gap-1 font-medium text-ink">
                                      <CheckCircle2 className="size-3.5 text-[#1D6B3F]" />
                                      {task.status === "in_progress" ? t("বানাচ্ছেন {name}", { name: w.name }) : w.name}
                                      {task.status === "in_progress" && task.startedAt && (
                                        <span className="num text-[12.5px] font-normal text-[#8A4B08]">
                                          · {elapsedLabel(t, locale, task.startedAt)}
                                        </span>
                                      )}
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 text-stone">
                                      <Clock className="size-3.5" /> {t("বণ্টন ছাড়া")}
                                    </span>
                                  )}
                                  <span className="num ml-auto text-[12.5px] text-gold-dark">
                                    {t("মজুরি {amount}", { amount: money(locale, Number(task.pieceRate ?? 0)) })}
                                  </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                  {["assigned", "rework"].includes(task.status) && (
                                    <form action={moveTask} className="flex min-w-0 flex-1 items-center gap-1.5 sm:max-w-sm">
                                      <input type="hidden" name="id" value={task.id} />
                                      <input type="hidden" name="action" value="assign" />
                                      <input type="hidden" name="return_path" value={`/admin/orders/${o.id}`} />
                                      <Select name="worker_id" defaultValue={task.workerId ?? "unassigned"}>
                                        <SelectTrigger className="h-11 min-w-0 flex-1 text-[14px]" aria-label={t("কারিগর বাছুন")}>
                                          <SelectValue placeholder={t("কারিগর বাছুন")} />
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="unassigned">{t("— বণ্টন ছাড়া রাখুন —")}</SelectItem>
                                          {candidates.map((cw) => (
                                            <SelectItem key={cw.id} value={cw.id}>
                                              {cw.name}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      <SubmitButton size="sm" variant="default" className="min-h-11 shrink-0 px-4">
                                        {t("বণ্টন")}
                                      </SubmitButton>
                                    </form>
                                  )}
                                  {["assigned", "rework"].includes(task.status) && task.workerId &&
                                    taskForm("start", "কাজ শুরু করুন", "outline")}
                                  {task.status === "in_progress" &&
                                    taskForm("done", "কাজ শেষ হয়েছে", "default")}
                                  {task.status === "done" && (
                                    <>
                                      {taskForm("qc", "✓ QC পাস", "default", "bg-[#1D6B3F] text-white hover:bg-[#1D6B3F]/90")}
                                      {taskForm("rework", "রিওয়ার্কে ফেরান", "destructive")}
                                    </>
                                  )}
                                  {task.status === "qc_passed" &&
                                    taskForm("rework", "রিওয়ার্কে ফেরান", "outline")}
                                </div>
                                {task.qcNote && (
                                  <p className="rounded-md bg-chalk-light/60 px-2.5 py-1.5 text-[13px] text-chalk">
                                    {t("রিওয়ার্কের কারণ:")} {task.qcNote}
                                  </p>
                                )}
                                {task.status === "done" && (
                                  <p className="text-[13px] text-stone">
                                    {t("কারিগর কাজ শেষ করেছেন — দেখে QC পাস করুন, সমস্যা থাকলে কারণ লিখে রিওয়ার্কে ফেরান, কারিগর কারণটা দেখতে পাবেন।")}
                                  </p>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* status history */}
          <section className="paper-card">
            <div className="border-b border-ink/15 px-5 py-3.5">
              <h2 className="text-xl">{t("স্ট্যাটাস ইতিহাস")}</h2>
            </div>
            <ol className="px-5 py-4">
              {history.map((h, i) => (
                <li key={h.id} className="relative flex gap-4 pb-4 last:pb-0">
                  <span
                    aria-hidden
                    className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                      i === history.length - 1 ? "bg-gold" : "bg-stone/60"
                    }`}
                  />
                  {i < history.length - 1 && (
                    <span aria-hidden className="absolute top-4 bottom-0 left-[4.5px] w-px bg-stone/40" />
                  )}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline gap-2 text-[14.5px]">
                      <span className="font-medium">
                        {statusMeta(h.toStatus).icon} {t(statusMeta(h.toStatus).labelBn)}
                      </span>
                      {h.fromStatus && (
                        <span className="text-[13px] text-stone">
                          ({t(statusMeta(h.fromStatus).labelBn)} →)
                        </span>
                      )}
                      <span className="num ml-auto text-[13px] text-stone">
                        {digits(locale, new Date(h.changedAt).toLocaleString("en-GB", {
                          timeZone: "Asia/Dhaka",
                          day: "2-digit",
                          month: "2-digit",
                          hour: "2-digit",
                          minute: "2-digit",
                        }))}
                      </span>
                    </div>
                    <div className="text-[13.5px] text-ink-3">
                      {h.changedBy}
                      {h.note ? ` · ${h.note}` : ""}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* side column */}
        <div className="space-y-6">
          <section className="paper-card p-5">
            <div className="mb-4 flex flex-wrap gap-2">
              <Button asChild variant="outline" className="w-full">
                <Link href={`/api/v1/admin/orders/${o.id}/invoice`}>{t("ইনভয়েস / মেমো PDF ডাউনলোড")}</Link>
              </Button>
            </div>
            <OrderActions orderId={o.id} current={o.status} due={Number(o.dueAmount)} />
          </section>

          <section id="payment" className="paper-card scroll-mt-24 p-5">
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="text-xl">{t("পেমেন্ট")}</h2>
              <DueBadge due={o.dueAmount} size="md" />
            </div>
            <QuickPayment orderId={o.id} due={Number(o.dueAmount)} />
            <ul className="mt-4 divide-y divide-ink/10">
              {pays.map((p) => (
                <li key={p.id} className="flex items-baseline justify-between gap-2 py-2 text-[14px]">
                  <span>
                    <span className="num font-medium">{money(locale, p.amount)}</span>
                    <span className="block text-[12.5px] text-stone">
                      {p.method === "cash" ? t("ক্যাশ") : p.method.toUpperCase()} · {p.receiptNo}
                    </span>
                  </span>
                  <span className="num text-[13px] text-stone">
                    {digits(locale, new Date(p.receivedAt).toLocaleString("en-GB", {
                      timeZone: "Asia/Dhaka",
                      day: "2-digit",
                      month: "2-digit",
                      hour: "2-digit",
                      minute: "2-digit",
                    }))}
                  </span>
                </li>
              ))}
              {pays.length === 0 && <li className="py-3 text-[14px] text-stone">{t("কোনো পেমেন্ট নেই।")}</li>}
            </ul>
          </section>

          <section className="paper-card p-5">
            <h2 className="mb-2 text-xl">{t("দ্রুত তথ্য")}</h2>
            <dl className="space-y-2 text-[14.5px]">
              <div className="flex justify-between gap-3 border-b border-dashed border-stone/40 pb-1.5">
                <dt className="text-ink-3">{t("উৎস")}</dt>
                <dd>{o.source === "walk_in" ? t("দোকানে সরাসরি") : o.source === "online" ? t("ওয়েবসাইট") : o.source}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-dashed border-stone/40 pb-1.5">
                <dt className="text-ink-3">{t("ট্র্যাকিং টোকেন")}</dt>
                <dd className="code text-[13px]">{o.trackingToken.slice(0, 8)}…</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-3">{t("সর্বশেষ আপডেট")}</dt>
                <dd className="num text-[13.5px]">
                  {digits(locale, new Date(o.updatedAt).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" }))}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
}
