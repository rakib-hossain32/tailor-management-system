import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getWorkerById, getWorkerTaskSummary, listWorkerTasks } from "@/server/queries/workers";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { dateShort } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { dateLong, digits, money } from "@/lib/i18n/format";
import { isOverdue } from "@/lib/order-status";

export const dynamic = "force-dynamic";

const STAGE_BN: Record<string, string> = {
  cutting: "কাটিং",
  stitching: "সেলাই",
  finishing: "ফিনিশিং",
  buttoning: "বোতাম",
  alteration: "সংশোধন",
};

const STATUS_BN: Record<string, { label: string; fg: string; bg: string }> = {
  assigned: { label: "অ্যাসাইন", fg: "#46546C", bg: "#ECE7DE" },
  in_progress: { label: "চলছে", fg: "#8A4B08", bg: "#FCE4CC" },
  done: { label: "QC বাকি", fg: "#1B4F8F", bg: "#DCE9F8" },
  qc_passed: { label: "পাস", fg: "#1D6B3F", bg: "#D9F0E1" },
  rework: { label: "রিওয়ার্ক", fg: "#8E2C22", bg: "#F8DEDA" },
};

export default async function WorkerDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage(true);
  const locale = await getLocale();
  const t = makeDt(locale);
  const { id } = await params;

  const wRows = await getWorkerById(id);
  if (wRows.length === 0) notFound();
  const w = wRows[0];

  const [taskRows, summary] = await Promise.all([
    listWorkerTasks(id),
    getWorkerTaskSummary(id),
  ]);

  const s = summary[0];
  const byStage = new Map<string, { n: number; amt: number }>();
  for (const r of taskRows) {
    if (r.t.status !== "qc_passed") continue;
    const rec = byStage.get(r.t.stage) ?? { n: 0, amt: 0 };
    rec.n += 1;
    rec.amt += Number(r.t.pieceRate ?? 0);
    byStage.set(r.t.stage, rec);
  }

  // Rates come from the same full aggregates as the tiles — never from
  // the capped history list below.
  const totalTasks = s.passed + s.open + s.rework;
  const decided = s.passed + s.rework;
  const reworkRate = decided ? Math.round((s.rework / decided) * 100) : 0;

  const statTiles = [
    { l: "মোট কাজ", v: digits(locale, totalTasks) },
    { l: "সম্পন্ন (QC পাস)", v: digits(locale, s.passed) },
    { l: "রিওয়ার্কের হার", v: `${digits(locale, reworkRate)}%`, alert: reworkRate > 10 },
    { l: "রিওয়ার্কে আছে", v: digits(locale, s.rework), alert: s.rework > 0 },
    { l: "জমা মজুরি", v: money(locale, s.earned) },
    { l: "চলমান কাজ", v: digits(locale, s.open), alert: s.open > 3 },
  ];

  return (
    <div className="space-y-5">
      <Link href="/admin/workers" className="chalk-link text-[14.5px] text-gold-dark">
        {t("← সব কারিগর")}
      </Link>

      <PageHead
        eyebrow={t("কারিগর প্রোফাইল")}
        title={w.name}
        sub={`${t(w.role === "cutting" ? "কাটার" : w.role === "stitching" ? "সেলাই কারিগর" : "ফিনিশার")}${
          w.skillTags.length ? ` · ${w.skillTags.join(", ")}` : ""
        }${w.joinedOn ? t(" · যোগদান {date}", { date: dateLong(locale, w.joinedOn) }) : ""}`}
        actions={
          <>
            <span className="rounded-sm border border-ink/25 px-4 py-2.5 text-[15px]">
              {t("খোলা কাজ")} <b className="num">{digits(locale, s.open)}</b>
            </span>
            <span className="rounded-sm bg-ink px-4 py-2.5 text-[15px] text-paper">
              {t("জমা মজুরি")} <b className="num">{money(locale, s.earned)}</b>
            </span>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {statTiles.map((k) => (
          <div key={k.l} className="stat-tile !p-3.5">
            <div className="smallcaps text-stone">{t(k.l)}</div>
            <div
              className={`num mt-1.5 text-[22px] leading-none font-semibold ${
                k.alert ? "text-chalk" : "text-ink"
              }`}
            >
              {k.v}
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <section className="paper-card overflow-hidden">
          <div className="border-b border-ink/15 px-5 py-3.5">
            <h2 className="text-xl">{t("কাজের ইতিহাস")} <span className="num text-stone">({t("{n}টি", { n: digits(locale, taskRows.length) })}{taskRows.length >= 300 ? t(", সাম্প্রতিক") : ""})</span></h2>
          </div>
          <div className="overflow-x-auto">
            <Table className="w-full min-w-[720px] text-[14.5px]">
              <TableHeader>
                <TableRow className="border-b border-ink/25 text-left">
                  {["অর্ডার", "পোশাক", "ধাপ", "শেষ হয়েছে", "ডেলিভারি", "স্ট্যাটাস", "রেট"].map((h) => (
                    <TableHead key={h} className="smallcaps px-4 py-2.5 font-medium text-stone">
                      {t(h)}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {taskRows.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7}>
                      <Empty>{t("এখনো কোনো কাজ পাওয়া যায়নি।")}</Empty>
                    </TableCell>
                  </TableRow>
                )}
                {taskRows.map(({ t: task, orderId, orderNo, delivery, orderStatus, garment, qty }) => {
                  const st = STATUS_BN[task.status] ?? STATUS_BN.assigned;
                  const late = isOverdue(orderStatus, delivery);
                  return (
                    <TableRow key={task.id} className="ledger-row">
                      <TableCell className="code px-4 py-3">
                        <Link href={`/admin/orders/${orderId}`} className="chalk-link">
                          {orderNo}
                        </Link>
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        {t(garment)} <span className="num text-stone">×{digits(locale, qty)}</span>
                      </TableCell>
                      <TableCell className="px-4 py-3 text-ink-3">{t(STAGE_BN[task.stage] ?? task.stage)}</TableCell>
                      <TableCell className="px-4 py-3 text-ink-3">
                        {task.completedAt ? digits(locale, dateShort(task.completedAt)) : "—"}
                      </TableCell>
                      <TableCell className={`num px-4 py-3 ${late ? "text-chalk" : "text-ink-3"}`}>
                        {digits(locale, dateShort(delivery))}
                      </TableCell>
                      <TableCell className="px-4 py-3">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-[13px]"
                          style={{ color: st.fg, backgroundColor: st.bg }}
                        >
                          {t(st.label)}
                        </span>
                      </TableCell>
                      <TableCell className="num px-4 py-3">{money(locale, task.pieceRate ?? 0)}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </section>

        <div className="space-y-5">
          <section className="paper-card p-5">
            <h2 className="text-xl">{t("সারসংক্ষেপ")}</h2>
            <dl className="mt-3 space-y-2 text-[15.5px]">
              {[
                ["মোট কাজ", digits(locale, totalTasks)],
                ["যাচাই পাস", digits(locale, s.passed)],
                ["রিওয়ার্ক", digits(locale, s.rework)],
                ["চলমান", digits(locale, s.open)],
                ["সব কাজের রেট যোগ", money(locale, s.total)],
                ["জমা মজুরি", money(locale, s.earned)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-dashed border-stone/50 pb-1.5">
                  <dt className="text-ink-3">{t(k)}</dt>
                  <dd className="num font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[13.5px] text-stone">
              {t("মজুরি = শুধু “QC পাস” হওয়া কাজের পিস-রেট। যাচাই বাকি ও রিওয়ার্কের মজুরি পাসের পরে জমা হয়। অ্যাডভান্স দিলে তা দোকানের খরচের খাতায় “মজুরি” খাতে লিখে রাখুন।")}
            </p>
          </section>

          <section className="paper-card p-5">
            <h2 className="text-xl">{t("ধাপ অনুযায়ী জমা মজুরি (QC পাস)")}</h2>
            <ul className="mt-3 space-y-2 text-[15px]">
              {[...byStage.entries()].map(([stage, rec]) => (
                <li key={stage} className="flex justify-between border-b border-dashed border-stone/50 pb-1.5">
                  <span>
                    {t(STAGE_BN[stage] ?? stage)} <span className="num text-stone">×{digits(locale, rec.n)}</span>
                  </span>
                  <span className="num">{money(locale, rec.amt)}</span>
                </li>
              ))}
              {byStage.size === 0 && <li className="text-stone">{t("কোনো ডেটা নেই।")}</li>}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
