import { getPinnedMeasurementSchemas } from "@/server/repositories/measurement-schema";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getStaffSession } from "@/lib/access";
import { moveTask } from "@/app/(admin)/admin/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { ProblemNoteForm } from "@/components/worker/ProblemNoteForm";
import { StageStrip } from "@/components/worker/StageStrip";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { dateShort, daysUntil } from "@/lib/format";
import { STAGE_BN, TASK_STATUS_BN, whoUpdatesNext } from "@/lib/worker-flow";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits, money } from "@/lib/i18n/format";
import type { Locale } from "@/lib/i18n/locale";
import { getShopProfile } from "@/server/services/shop-profile";
import {
  getMeasurementProfileById,
  getMeasurementSetById,
  getWorkerTaskDetail,
  listWorkerTaskSiblings,
} from "@/server/queries/worker";
import { formatMeasurement } from "@/lib/units";
import { flattenFields, type MeasurementSchema } from "@/lib/measurements";

export const dynamic = "force-dynamic";

type Dt = ReturnType<typeof makeDt>;

/** Locale-aware twin of elapsedBn (worker-flow) — same Bengali output. */
function elapsedText(t: Dt, locale: Locale, from: Date | string | null | undefined): string {
  if (!from) return "";
  const start = from instanceof Date ? from : new Date(from);
  const mins = Math.max(0, Math.floor((Date.now() - start.getTime()) / 60_000));
  if (mins < 1) return t("এইমাত্র শুরু");
  if (mins < 60)
    return mins === 1 ? t("১ মিনিট ধরে চলছে") : t("{n} মিনিট ধরে চলছে", { n: digits(locale, mins) });
  const hours = Math.floor(mins / 60);
  const rest = mins % 60;
  if (hours < 24) {
    if (rest)
      return t("{h} ঘণ্টা {m} মিনিট ধরে চলছে", { h: digits(locale, hours), m: digits(locale, rest) });
    return hours === 1 ? t("১ ঘণ্টা ধরে চলছে") : t("{h} ঘণ্টা ধরে চলছে", { h: digits(locale, hours) });
  }
  const days = Math.floor(hours / 24);
  return days === 1 ? t("১ দিন ধরে চলছে") : t("{n} দিন ধরে চলছে", { n: digits(locale, days) });
}

/** Locale-aware twin of deliveryLineBn (worker-flow) — same Bengali output. */
function deliveryText(t: Dt, locale: Locale, days: number | null): { text: string; late: boolean } {
  if (days === null) return { text: "—", late: false };
  if (days < 0)
    return {
      text: days === -1 ? t("১ দিন দেরি") : t("{n} দিন দেরি", { n: digits(locale, Math.abs(days)) }),
      late: true,
    };
  if (days === 0) return { text: t("আজ ডেলিভারি"), late: false };
  if (days === 1) return { text: t("কাল ডেলিভারি"), late: false };
  return { text: t("{n} দিন বাকি", { n: digits(locale, days) }), late: false };
}


export default async function WorkerTaskPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const locale = await getLocale();
  const t = makeDt(locale);
  const session = await getStaffSession();
  if (!session || session.role !== "worker" || !session.workerId) redirect("/staff-login?next=/worker");
  const { id } = await params;
  const sp = await searchParams;
  if (!/^[a-f0-9-]{36}$/i.test(id)) notFound();

  const r = await getWorkerTaskDetail(id, session.workerId);

  if (!r) notFound();

  const [siblingRows, shop] = await Promise.all([
    listWorkerTaskSiblings(r.oi.id),
    getShopProfile(),
  ]);
  const stageStatus: Record<string, string> = {};
  for (const s of siblingRows) if (s.status !== "cancelled") stageStatus[s.stage] = s.status;
  const delivery = deliveryText(t, locale, daysUntil(r.delivery));
  const statusMeta = TASK_STATUS_BN[r.t.status] ?? TASK_STATUS_BN.assigned;

  const set = r.oi.measurementSetId
    ? await getMeasurementSetById(r.oi.measurementSetId)
    : undefined;
  const profile = r.oi.profileId
    ? await getMeasurementProfileById(r.oi.profileId)
    : undefined;

  const pinned = set ? (await getPinnedMeasurementSchemas([set])).get(set.garmentSchemaVersionId) : undefined;
  const schema = (pinned?.measurementSchema ?? r.g.measurementSchema) as unknown as MeasurementSchema;
  const fields = flattenFields(schema);
  const styles = (r.oi.styleOverrides ?? {}) as Record<string, string>;
  const styleOptions = ((pinned?.styleSchema ?? r.g.styleSchema ?? { options: [] }) as { options: { key: string; label_bn: string; choices?: { value: string; label_bn: string }[] }[] }).options;

  const back = "/worker";

  return (
    <div className="space-y-5">
      <Link href={back} className="chalk-link text-[16px] font-medium text-gold-dark">
        ← {t("আমার কাজ")}
      </Link>

      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{sp.error ?? sp.ok}</AlertDescription>
        </Alert>
      )}

      <header className="paper-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <span className="rounded-sm bg-ink px-4 py-2.5 text-[20px] text-paper">
            {t(STAGE_BN[r.t.stage] ?? r.t.stage)}
          </span>
          <h1 className="text-[34px] leading-none">{r.g.nameBn}</h1>
          <span className="num text-[20px] text-ink-3">×{digits(locale, r.oi.quantity)}</span>
          <span className="ml-auto text-right">
            <span className="block smallcaps text-stone">{t("ডেডলাইন")}</span>
            <span className={`block text-[17px] font-semibold ${delivery.late ? "text-chalk" : ""}`}>{delivery.text}</span>
            <span className="num text-[15px] text-stone">{digits(locale, dateShort(r.delivery))}</span>
          </span>
        </div>
        <p className="mt-3 text-[17px] text-ink-3">
          {t("অর্ডার")} <span className="code">{r.orderNo}</span>
          {profile && <> · {t("মাপ")}: {profile.displayName}</>} · {r.w?.name ?? t("অনির্ধারিত")}
        </p>
        {r.notes && <p className="mt-2 text-[16px]">{t("নোট")}: {r.notes}</p>}

        <div className="mt-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-3 py-1 text-[14.5px] font-medium ${statusMeta.cls}`}>
              {t(statusMeta.label)}
            </span>
            {r.t.status === "in_progress" && r.t.startedAt && (
              <span className="num text-[14.5px] text-[#8A4B08]">{elapsedText(t, locale, r.t.startedAt)}</span>
            )}
          </div>
          <StageStrip stageStatus={stageStatus} currentStage={r.t.stage} />
          {r.t.status === "rework" && r.t.qcNote && (
            <p className="rounded-md border border-chalk/40 bg-chalk-light px-3.5 py-2.5 text-[16px] text-chalk">
              <span className="font-semibold">{t("ম্যানেজারের কারণ")}:</span> {r.t.qcNote}
            </p>
          )}
          <p className="text-[15.5px] leading-relaxed text-ink-3">{t(whoUpdatesNext(r.t.status))}</p>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          {r.t.status === "assigned" || r.t.status === "rework" ? (
            <form action={moveTask}>
              <input type="hidden" name="id" value={r.t.id} />
              <input type="hidden" name="action" value="start" />
              <input type="hidden" name="return_path" value={`/worker/tasks/${r.t.id}`} />
              <SubmitButton pendingText={t("শুরু হচ্ছে…")} className="h-14 px-8 text-[20px] font-semibold">
                {t("শুরু করলাম")}
              </SubmitButton>
            </form>
          ) : null}
          {r.t.status === "in_progress" ? (
            <form action={moveTask}>
              <input type="hidden" name="id" value={r.t.id} />
              <input type="hidden" name="action" value="done" />
              <input type="hidden" name="return_path" value={`/worker/tasks/${r.t.id}`} />
              <SubmitButton pendingText={t("জমা হচ্ছে…")} className="h-14 bg-[#1D6B3F] px-8 text-[20px] font-semibold text-white hover:bg-[#1D6B3F]/90">
                {t("শেষ করলাম")}
              </SubmitButton>
            </form>
          ) : null}
          {r.t.status === "done" && (
            <span className="rounded-sm border border-ink/30 px-7 py-4 text-[18px]">{t("যাচাইয়ের অপেক্ষায়")}</span>
          )}
          {r.t.status === "qc_passed" && (
            <span className="rounded-sm bg-[#D9F0E1] px-7 py-4 text-[18px] text-[#1D6B3F]">✓ {t("সম্পন্ন")}</span>
          )}
          <span className="num self-center text-[22px] font-semibold text-gold-dark">{t("মজুরি")} {money(locale, Number(r.t.pieceRate ?? 0))}</span>
        </div>
      </header>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
        <section className="paper-card p-5">
          <div className="smallcaps mb-2 text-stone">{t("ডিজাইন ও স্টাইল")}</div>
          <ul className="space-y-2 text-[17px]">
            {Object.entries(styles)
              .filter(([, v]) => v && v !== "none")
              .map(([k, v]) => {
                const opt = styleOptions.find((o) => o.key === k);
                const label = opt?.choices?.find((ch) => ch.value.trim() === v)?.label_bn ?? v;
                return (
                  <li key={k} className="flex justify-between border-b border-dashed border-stone/50 pb-1.5">
                    <span className="text-ink-3">{t(opt?.label_bn ?? k)}</span>
                    <span className="font-medium">{t(label)}</span>
                  </li>
                );
              })}
            {Object.keys(styles).length === 0 && <li className="text-ink-3">{t("বিশেষ স্টাইল নেই।")}</li>}
          </ul>

          {r.oi.designNotes && (
            <div className="mt-4 rounded-sm border border-gold/60 bg-gold-light/50 p-4">
              <div className="smallcaps text-gold-dark">{t("বিশেষ নোট")}</div>
              <p className="mt-1 text-[17px]">{r.oi.designNotes}</p>
            </div>
          )}

          <div className="mt-4 text-[16px] text-ink-3">
            {t("কাপড়")}: {r.oi.fabricSource === "customer" ? t("কাস্টমারের নিজের") : t("দোকানের স্টক")}
            {Number(r.oi.fabricQty) > 0 && <span className="num"> · {digits(locale, Number(r.oi.fabricQty))} {t("গজ")}</span>}
          </div>
        </section>

        <section className="paper-card p-5">
          <div className="mb-3 flex items-center justify-between">
            <div className="smallcaps text-stone">{t("মাপ (বড় হরফে)")}</div>
            {set && (
              <span className="num rounded-sm bg-ink px-2.5 py-1 text-[14px] text-paper">
                {t("সংস্করণ")} {digits(locale, set.version)} · {digits(locale, dateShort(set.measuredAt))}
              </span>
            )}
          </div>

          {set ? (
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
              {fields.map((f) => (
                <div
                  key={f.key}
                  className="flex items-baseline justify-between gap-2 border-b border-dashed border-stone/50 pb-1.5"
                >
                  <dt className="text-[17px] text-ink-3">{locale === "en" ? f.label_en || f.label_bn : f.label_bn}</dt>
                  <dd className="num text-[26px] leading-none font-semibold">
                    {digits(locale, formatMeasurement((set.values as Record<string, number>)?.[f.key], "inch"))}
                    <span className="ml-1 text-[15px] font-normal text-stone">″</span>
                  </dd>
                </div>
              ))}
            </dl>
          ) : (
            <p className="text-[17px] text-stone">{t("এই আইটেমে মাপ সংযুক্ত নেই — ম্যানেজারকে জানান।")}</p>
          )}

          {set?.changeNote && (
            <p className="mt-4 rounded-sm border border-chalk/40 bg-chalk-light p-3 text-[16.5px] text-chalk">
              {t("সংশোধনের নোট")}: {set.changeNote}
            </p>
          )}
          {set?.notes && (
            <p className="mt-3 text-[16.5px] text-ink-3">{t("মাস্টারের নোট")}: {set.notes}</p>
          )}
        </section>
      </div>

      <ProblemNoteForm taskId={r.t.id} shopPhone={shop.phone} />

      {/* sticky one-thumb action — the only tap that matters */}
      {(r.t.status === "assigned" || r.t.status === "rework" || r.t.status === "in_progress") && (
        <div className="no-print sticky bottom-3 z-30">
          <form action={moveTask}>
            <input type="hidden" name="id" value={r.t.id} />
            <input
              type="hidden"
              name="action"
              value={r.t.status === "in_progress" ? "done" : "start"}
            />
            <input type="hidden" name="return_path" value={`/worker/tasks/${r.t.id}`} />
            <SubmitButton
              pendingText={r.t.status === "in_progress" ? t("জমা হচ্ছে…") : t("শুরু হচ্ছে…")}
              className={`h-15 w-full text-[20px] font-semibold shadow-lg ${
                r.t.status === "in_progress"
                  ? "bg-[#1D6B3F] text-white hover:bg-[#1D6B3F]/90"
                  : ""
              }`}
            >
              {r.t.status === "in_progress" ? t("শেষ করলাম") : t("শুরু করলাম")}
            </SubmitButton>
          </form>
        </div>
      )}
    </div>
  );
}
