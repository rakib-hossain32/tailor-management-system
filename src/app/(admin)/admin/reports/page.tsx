import Link from "next/link";
import { Download } from "lucide-react";
import { requireAdminPage } from "@/lib/page-auth";
import { dateBn, taka, bnNumber as bn, bnTaka as money } from "@/lib/format";
import { statusMeta } from "@/lib/order-status";
import { toBnDigits } from "@/lib/units";
import {
  getFinancialReport,
  resolveReportRange,
} from "@/server/services/financial-report";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { DateField } from "@/components/DateField";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export const dynamic = "force-dynamic";


function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.max(3, (value / max) * 100) : 0;
  return (
    <li className="py-2">
      <div className="flex items-baseline justify-between gap-3 text-[14.5px]">
        <span className="min-w-0 truncate">{label}</span>
        <span className="num shrink-0 font-medium">{money(value)}</span>
      </div>
      <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-ink/8">
        <div
          className="h-full rounded-full bg-gold transition-[width] duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </li>
  );
}

const PRESETS = [
  { key: "today", label: "আজ" },
  { key: "week", label: "এই সপ্তাহ" },
  { key: "month", label: "এই মাস" },
] as const;

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ preset?: string; from?: string; to?: string }>;
}) {
  await requireAdminPage(true);
  const sp = await searchParams;
  const { range, preset } = resolveReportRange(sp);
  const report = await getFinancialReport(range);

  const periodLabel =
    range.from === range.to
      ? bn(dateBn(range.from))
      : `${bn(dateBn(range.from))} — ${bn(dateBn(range.to))}`;
  const pdfHref = `/api/v1/admin/reports/pdf?from=${range.from}&to=${range.to}`;

  const kpis = [
    {
      label: "অর্ডারের মোট মূল্য",
      value: money(report.orderValue),
      sub: `${bn(report.orderCount)}টি অর্ডার (বাতিল বাদে)`,
    },
    { label: "আসা টাকা (আয়)", value: money(report.income), sub: "কাস্টমারের পরিশোধ" },
    {
      label: "খরচ + মজুরি",
      value: money(report.expenseTotal + report.wagesTotal),
      sub: `খরচ ${money(report.expenseTotal)} · মজুরি ${money(report.wagesTotal)}`,
    },
    {
      label: report.net >= 0 ? "নিট লাভ (আনুমানিক)" : "নিট ক্ষতি (আনুমানিক)",
      value: money(report.net),
      sub: "আয় − খরচ − মজুরি",
      alert: report.net < 0,
    },
  ];

  const maxGarment = Math.max(1, ...report.garments.map((g) => g.total));
  const maxWage = Math.max(1, ...report.wagesByWorker.map((w) => w.earned));
  const maxExpense = Math.max(1, ...report.expenseByCategory.map((e) => e.total));
  const maxCust = Math.max(1, ...report.topCustomers.map((c) => c.spent));

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="হিসাব-নিকাশ"
        title="আয়-খরচের রিপোর্ট"
        sub="যেকোনো দিন বা সময় বেছে নিন — সেই সময়ের আয়, খরচ, মজুরি আর লাভ এক পেজে দেখুন, চাইলে সুন্দর PDF নামিয়ে রাখুন বা ছাপান।"
        actions={
          <Button asChild size="lg">
            <a href={pdfHref} download>
              <Download aria-hidden />
              PDF রিপোর্ট নামান
            </a>
          </Button>
        }
      />

      <section className="paper-card space-y-4 p-4 sm:p-5" aria-label="সময় বাছুন">
        <div className="flex flex-wrap items-center gap-2">
          {PRESETS.map((p) => (
            <Button
              key={p.key}
              asChild
              variant={preset === p.key ? "default" : "outline"}
              className="min-h-11 px-5"
            >
              <Link href={`/admin/reports?preset=${p.key}`}>{p.label}</Link>
            </Button>
          ))}
          <span className="num ml-auto text-[15px] font-medium text-ink">
            {periodLabel}
          </span>
        </div>
        <form
          method="get"
          action="/admin/reports"
          className="grid grid-cols-2 items-end gap-3 sm:max-w-lg"
        >
          <div className="space-y-1.5">
            <Label>কোন দিন থেকে</Label>
            <DateField name="from" defaultValue={range.from} />
          </div>
          <div className="space-y-1.5">
            <Label>কোন দিন পর্যন্ত</Label>
            <DateField name="to" defaultValue={range.to} />
          </div>
          <Button
            type="submit"
            variant={preset === "custom" ? "default" : "secondary"}
            className="col-span-2 min-h-11"
          >
            এই সময়ের রিপোর্ট দেখুন
          </Button>
        </form>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="সারসংক্ষেপ">
        {kpis.map((k) => (
          <div key={k.label} className="stat-tile">
            <div className="smallcaps text-stone">{k.label}</div>
            <div
              className={`num mt-1.5 text-[24px] leading-none font-semibold sm:text-[27px] ${
                k.alert ? "text-chalk" : ""
              }`}
            >
              {k.value}
            </div>
            <div className="num mt-2 text-[13px] text-ink-3">{k.sub}</div>
          </div>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="paper-card p-5">
          <h2 className="text-xl">পোশাক অনুযায়ী বিক্রয়</h2>
          <ul className="mt-2 divide-y divide-ink/5">
            {report.garments.map((g) => (
              <Bar
                key={g.name}
                label={`${g.name} · ${bn(g.count)}টি`}
                value={g.total}
                max={maxGarment}
              />
            ))}
          </ul>
          {report.garments.length === 0 && <Empty>এই সময়ে কোনো অর্ডার হয়নি।</Empty>}
        </section>

        <section className="paper-card p-5">
          <h2 className="text-xl">খরচ (খাত অনুযায়ী)</h2>
          <ul className="mt-2 divide-y divide-ink/5">
            {report.expenseByCategory.map((e) => (
              <Bar key={e.category} label={e.category} value={e.total} max={maxExpense} />
            ))}
          </ul>
          {report.expenseByCategory.length === 0 && (
            <Empty>এই সময়ে কোনো খরচ নেই।</Empty>
          )}
          <Link
            href="/admin/expenses"
            className="mt-3 inline-block text-[14.5px] font-medium text-gold-dark underline-offset-4 hover:underline"
          >
            দোকানের খরচ দেখুন →
          </Link>
        </section>

        <section className="paper-card p-5">
          <h2 className="text-xl">কারিগরের মজুরি (শুধু QC পাস)</h2>
          <ul className="mt-2 divide-y divide-ink/5">
            {report.wagesByWorker.map((w) => (
              <Bar
                key={w.name}
                label={`${w.name} · ${bn(w.done)}টি কাজ`}
                value={w.earned}
                max={maxWage}
              />
            ))}
          </ul>
          {report.wagesByWorker.length === 0 && <Empty>এই সময়ে মজুরি জমা হয়নি।</Empty>}
          <Link
            href="/admin/workers/payroll"
            className="mt-3 inline-block text-[14.5px] font-medium text-gold-dark underline-offset-4 hover:underline"
          >
            কারিগরের মজুরি দেখুন →
          </Link>
        </section>

        <section className="paper-card p-5">
          <h2 className="text-xl">শীর্ষ কাস্টমার</h2>
          <ul className="mt-2 divide-y divide-ink/5">
            {report.topCustomers.map((c) => (
              <Bar
                key={c.name}
                label={`${c.name} · ${bn(c.orders)}টি অর্ডার`}
                value={c.spent}
                max={maxCust}
              />
            ))}
          </ul>
          {report.topCustomers.length === 0 && <Empty>এই সময়ে কোনো অর্ডার হয়নি।</Empty>}
          <Link
            href="/admin/customers"
            className="mt-3 inline-block text-[14.5px] font-medium text-gold-dark underline-offset-4 hover:underline"
          >
            সব কাস্টমার দেখুন →
          </Link>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="paper-card p-5">
          <h2 className="text-xl">এই সময়ে নেওয়া অর্ডারের অবস্থা</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {report.statusCounts.map((s) => (
              <span
                key={s.status}
                className="rounded-full border border-ink/12 bg-paper px-3.5 py-1.5 text-[14.5px]"
              >
                {statusMeta(s.status).labelBn} <b className="num">{bn(s.count)}টি</b>
              </span>
            ))}
            {report.statusCounts.length === 0 && (
              <span className="text-stone">এই সময়ে কোনো অর্ডার নেওয়া হয়নি।</span>
            )}
          </div>
          <Link
            href="/admin/orders/board"
            className="mt-4 inline-block text-[14.5px] font-medium text-gold-dark underline-offset-4 hover:underline"
          >
            অর্ডার কোন ধাপে আছে দেখুন →
          </Link>
        </section>

        <section className="paper-card p-5">
          <h2 className="text-xl">আজকের অবস্থা</h2>
          <dl className="mt-3 space-y-2.5 text-[15.5px]">
            <div className="flex justify-between gap-3 border-b border-dashed border-stone/40 pb-2">
              <dt className="text-ink-3">কাপড়ের মজুতের মূল্য</dt>
              <dd className="num font-medium">{money(report.stockValue)}</dd>
            </div>
            <div className="flex justify-between gap-3 border-b border-dashed border-stone/40 pb-2">
              <dt className="text-ink-3">কমে যাওয়া কাপড়</dt>
              <dd className={`num font-medium ${report.lowStock > 0 ? "text-chalk" : ""}`}>
                {bn(report.lowStock)}টি
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-3">চলমান অর্ডার</dt>
              <dd className="num font-medium">{bn(report.activeOrders)}টি</dd>
            </div>
          </dl>
          <Link
            href="/admin/inventory"
            className="mt-4 inline-block text-[14.5px] font-medium text-gold-dark underline-offset-4 hover:underline"
          >
            কাপড়ের মজুত দেখুন →
          </Link>
        </section>
      </div>

      <p className="text-[14px] leading-relaxed text-stone">
        নোট: লাভ-ক্ষতির হিসাব “আসা টাকা − খরচ − মজুরি” ভিত্তিক (নগদ হিসাব)।
        বাতিল অর্ডার হিসাবে ধরা হয়নি। মজুরি QC পাস হলেই জমা ধরা হয় — মজুরি
        আবার খরচের খাতায় লিখলে দুইবার কাটা যাবে, তাই এক জায়গাতেই লিখুন।
      </p>
    </div>
  );
}
