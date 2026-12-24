import { viewFields } from "@/server/repositories/views";
import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { Download } from "lucide-react";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { tasks, workers } from "@/db/schema";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { dateBn, taka, bnNumber as bn, bnTaka as money } from "@/lib/format";
import { toBnDigits } from "@/lib/units";
import { getShopProfile } from "@/server/services/shop-profile";
import { localIso } from "@/server/services/financial-report";

export const dynamic = "force-dynamic";


type PeriodKey = "month" | "last-month" | "all";

function resolvePeriod(key: string | undefined): {
  key: PeriodKey;
  range: { from: string; to: string } | null;
  label: string;
} {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (key === "all") return { key: "all", range: null, label: "সব সময়ের হিসাব" };
  if (key === "last-month") {
    const from = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const to = new Date(today.getFullYear(), today.getMonth(), 0);
    return {
      key: "last-month",
      range: { from: localIso(from), to: localIso(to) },
      label: `${bn(dateBn(localIso(from)))} — ${bn(dateBn(localIso(to)))}`,
    };
  }
  const from = new Date(today.getFullYear(), today.getMonth(), 1);
  return {
    key: "month",
    range: { from: localIso(from), to: localIso(today) },
    label: `${bn(dateBn(localIso(from)))} — ${bn(dateBn(localIso(today)))}`,
  };
}

export default async function PayrollPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  await requireAdminPage(true);
  const sp = await searchParams;
  const period = resolvePeriod(sp.period);
  const range = period.range;
  const fromDate = range ? new Date(`${range.from}T00:00:00`) : null;
  const toExclusive = range
    ? new Date(new Date(`${range.to}T00:00:00`).getTime() + 86_400_000)
    : null;

  const totals = db
    .select({
      workerId: tasks.workerId,
      earned:
        fromDate && toExclusive
          ? sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} = 'qc_passed' and ${tasks.completedAt} >= ${fromDate} and ${tasks.completedAt} < ${toExclusive}),0)`.as("earned")
          : sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} = 'qc_passed'),0)`.as("earned"),
      pending: sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} in ('assigned','in_progress','rework','done')),0)`.as("pending"),
      passed:
        fromDate && toExclusive
          ? sql<number>`count(*) filter (where ${tasks.status} = 'qc_passed' and ${tasks.completedAt} >= ${fromDate} and ${tasks.completedAt} < ${toExclusive})::int`.as("passed")
          : sql<number>`count(*) filter (where ${tasks.status} = 'qc_passed')::int`.as("passed"),
      rework: sql<number>`count(*) filter (where ${tasks.status} = 'rework')::int`.as("rework"),
      open: sql<number>`count(*) filter (where ${tasks.status} in ('assigned','in_progress','rework','done'))::int`.as("open"),
    })
    .from(tasks)
    .groupBy(tasks.workerId)
    .as("task_totals");

  const [rawRows, shop] = await Promise.all([
    db
      .select({
        w: viewFields(workers),
        earned: totals.earned,
        pending: totals.pending,
        passed: totals.passed,
        rework: totals.rework,
        open: totals.open,
      })
      .from(workers)
      .leftJoin(totals, eq(totals.workerId, workers.id))
      .where(eq(workers.isActive, true))
      .orderBy(asc(workers.name)),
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
        eyebrow="কারিগর ও কাজ"
        title="কারিগরের মজুরি"
        sub="কার কত মজুরি পাবেন — QC পাস হলেই জমা মজুরিতে যোগ হয়। সময় বেছে নিন, PDF নামিয়ে স্বাক্ষরসহ সংরক্ষণ করুন।"
        actions={
          <>
            <Button asChild size="lg">
              <a href={pdfHref} download>
                <Download aria-hidden />
                মজুরির শিট PDF
              </a>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/admin/workers">সব কারিগর</Link>
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2" aria-label="সময় বাছুন">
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
            className="min-h-11 px-5"
          >
            <Link href={`/admin/workers/payroll?period=${key}`}>{label}</Link>
          </Button>
        ))}
        <span className="num ml-auto text-[14.5px] text-ink-3">
          {shop.nameBn} · {period.label}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["জমা মজুরি (QC পাস)", money(grandEarned)],
          ["চলমান কাজের সম্ভাব্য", money(grandPending)],
          ["মাসিক বেতন মোট", money(salaryTotal)],
          ["মোট দায় (জমা + চলমান)", money(grandEarned + grandPending)],
        ].map(([label, value]) => (
          <div key={label} className="stat-tile">
            <div className="smallcaps text-stone">{label}</div>
            <div className="num mt-1.5 text-[24px] leading-none font-semibold">{value}</div>
          </div>
        ))}
      </div>

      <section className="paper-card p-4 sm:p-5">
        <h2 className="text-xl">পিস-রেট কারিগর</h2>
        {pieceRows.length === 0 ? (
          <Empty>কোনো পিস-রেট কারিগর নেই।</Empty>
        ) : (
          <ul className="mt-2 divide-y divide-ink/6">
            {pieceRows.map((r) => (
              <li key={r.w.id}>
                <Link href={`/admin/workers/${r.w.id}`} className="tap-row">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-light text-[17px] font-semibold text-gold-dark">
                    {r.w.name.charAt(0)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{r.w.name}</span>
                    <span className="num mt-0.5 block text-[13.5px] text-ink-3">
                      {r.w.role === "cutting"
                        ? "কাটার"
                        : r.w.role === "stitching"
                          ? "সেলাই কারিগর"
                          : "ফিনিশার"}{" "}
                      · পাস {bn(r.passed)}টি · চলমান {bn(r.open)}টি
                      {r.rework > 0 ? ` · রিওয়ার্ক ${bn(r.rework)}টি` : ""}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="num block text-[17px] font-semibold">
                      {money(r.earned)}
                    </span>
                    <span className="num block text-[12.5px] text-stone">
                      চলমান {money(r.pending)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-3 flex items-baseline justify-between border-t-2 border-ink pt-3">
          <span className="font-medium">সর্বমোট জমা মজুরি</span>
          <span className="num text-[19px] font-semibold">{money(grandEarned)}</span>
        </div>
      </section>

      {salaryRows.length > 0 && (
        <section className="paper-card p-4 sm:p-5">
          <h2 className="text-xl">মাসিক বেতনের কারিগর</h2>
          <ul className="mt-2 divide-y divide-ink/6">
            {salaryRows.map((r) => (
              <li key={r.w.id}>
                <Link href={`/admin/workers/${r.w.id}`} className="tap-row">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-light text-[17px] font-semibold text-gold-dark">
                    {r.w.name.charAt(0)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 font-medium">
                      {r.w.name}
                      <Badge variant="outline">মাসিক বেতন</Badge>
                    </span>
                    <span className="num mt-0.5 block text-[13.5px] text-ink-3">
                      চলমান কাজ {bn(r.open)}টি · পাস {bn(r.passed)}টি
                    </span>
                  </span>
                  <span className="num shrink-0 text-[17px] font-semibold">
                    {money(r.w.monthlySalary ?? 0)}
                    <span className="block text-right text-[12.5px] font-normal text-stone">
                      প্রতি মাসে
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-[14px] leading-relaxed text-stone">
        মজুরি পরিশোধ করলে তা{" "}
        <Link
          href="/admin/expenses"
          className="font-medium text-gold-dark underline-offset-4 hover:underline"
        >
          দোকানের খরচ
        </Link>{" "}
        পেজে “মজুরি” খাতে লিখে রাখুন — তাহলে আয়-খরচের রিপোর্টে হিসাব মিলবে।
        তবে একই মজুরি দুই জায়গায় লিখবেন না।
      </p>
    </div>
  );
}
