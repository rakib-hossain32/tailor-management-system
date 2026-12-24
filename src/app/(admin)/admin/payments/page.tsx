import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import {
  getExpenseTotalOnDate,
  getExpenseTotalSinceDate,
  listRecentExpenses,
} from "@/server/queries/expenses";
import {
  getIncomeTotalSince,
  listDueOrdersWithCustomer,
  listRecentPayments,
} from "@/server/queries/payments";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { LiveSearchInput } from "@/components/admin/LiveFilters";
import { QuickPayment } from "@/components/QuickPayment";
import { StatusBadge } from "@/components/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { dateShort, startOfToday, PAYMENT_METHOD_BN } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { dateLong, digits, money } from "@/lib/i18n/format";
import { isOverdue } from "@/lib/order-status";
import { normalizeDigits } from "@/lib/units";
import { localIso } from "@/server/services/financial-report";

export const dynamic = "force-dynamic";


export default async function PaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const today = startOfToday();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const todayIso = localIso(today);
  const monthStartIso = localIso(monthStart);

  const [dueRows, payRows, expRows, todayIncome, monthIncome, todayExp, monthExp] =
    await Promise.all([
      listDueOrdersWithCustomer(),
      listRecentPayments(),
      listRecentExpenses(12),
      getIncomeTotalSince(today),
      getIncomeTotalSince(monthStart),
      getExpenseTotalOnDate(todayIso),
      getExpenseTotalSinceDate(monthStartIso),
    ]);

  const qNorm = normalizeDigits(q).toLowerCase();
  const dues = q
    ? dueRows.filter(
        ({ o, c }) =>
          c.name.toLowerCase().includes(qNorm) ||
          normalizeDigits(c.phone).includes(qNorm) ||
          o.orderNo.toLowerCase().includes(qNorm),
      )
    : dueRows;

  const totalDue = dueRows.reduce((s, r) => s + Number(r.o.dueAmount), 0);
  const income = Number(todayIncome[0]?.total ?? 0);
  const monthIncomeTotal = Number(monthIncome[0]?.total ?? 0);
  const todayExpenses = Number(todayExp[0]?.total ?? 0);
  const monthExpenses = Number(monthExp[0]?.total ?? 0);

  const kpis = [
    { l: "আজকের আয়", v: money(locale, income), sub: t("আজকের খরচ {amount}", { amount: money(locale, todayExpenses) }) },
    { l: "এ মাসের আয়", v: money(locale, monthIncomeTotal), sub: t("এ মাসের খরচ {amount}", { amount: money(locale, monthExpenses) }) },
    {
      l: "মোট বকেয়া",
      v: money(locale, totalDue),
      sub: t("{n}টি অর্ডারে বাকি", { n: digits(locale, dueRows.length) }),
      alert: totalDue > 0,
    },
    {
      l: "এ মাসের নিট",
      v: money(locale, monthIncomeTotal - monthExpenses),
      sub: "আয় − খরচ",
      alert: monthIncomeTotal - monthExpenses < 0,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("হিসাব-নিকাশ")}
        title={t("টাকা ও বকেয়া")}
        sub={t("কার কাছে কত বকেয়া আছে দেখুন, এখান থেকেই টাকা নিন — অর্ডারের পেজে যাওয়ার দরকার নেই। আজ ও এ মাসের আয়-খরচও এখানে।")}
        actions={
          <Badge variant="secondary" className="num h-10 px-4 text-[15px]">
            {t("আজকের আয় {amount}", { amount: money(locale, income) })}
          </Badge>
        }
      />

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label={t("সারসংক্ষেপ")}>
        {kpis.map((k) => (
          <div key={k.l} className="stat-tile">
            <div className="smallcaps text-stone">{t(k.l)}</div>
            <div
              className={`num mt-1.5 text-[24px] leading-none font-semibold sm:text-[27px] ${
                k.alert ? "text-chalk" : ""
              }`}
            >
              {k.v}
            </div>
            <div className="num mt-2 text-[13px] text-ink-3">{t(k.sub)}</div>
          </div>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle>{t("বকেয়া তালিকা")}</CardTitle>
            <CardDescription>
              {t("ডেলিভারির তারিখ অনুযায়ী সাজানো। “টাকা নিন” চাপলেই এখান থেকে পেমেন্ট নেওয়া যাবে।")}
            </CardDescription>
            <LiveSearchInput
              value={q}
              params={{}}
              placeholder={t("কাস্টমারের নাম, ফোন বা অর্ডার নম্বর দিয়ে খুঁজুন…")}
              className="mt-3"
            />
          </CardHeader>
          <CardContent>
            {dues.length === 0 ? (
              <Empty>
                {q
                  ? t("“{q}” দিয়ে কোনো বকেয়া পাওয়া যায়নি।", { q })
                  : t("কোনো বকেয়া নেই — সব টাকা উঠে এসেছে।")}
              </Empty>
            ) : (
              <ul className="divide-y divide-ink/6">
                {dues.map(({ o, c }) => {
                  const late = isOverdue(o.status, o.deliveryDate);
                  const delivered = o.status === "delivered";
                  return (
                    <li key={o.id} className="py-3">
                      <div className="flex items-start gap-3">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-light text-[17px] font-semibold text-gold-dark">
                          {c.name.charAt(0)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={`/admin/customers/${c.id}`}
                              className="font-medium underline-offset-4 hover:underline"
                            >
                              {c.name}
                            </Link>
                            <StatusBadge status={o.status} />
                            {delivered && (
                              <Badge variant="destructive">{t("ডেলিভারি হয়ে গেছে, বকেয়া বাকি")}</Badge>
                            )}
                          </div>
                          <p className="num mt-0.5 text-[13.5px] text-ink-3">
                            <Link
                              href={`/admin/orders/${o.id}`}
                              className="code underline-offset-4 hover:underline"
                            >
                              {o.orderNo}
                            </Link>{" "}
                            · {digits(locale, c.phone.replace("+88", ""))} · {t("ডেলিভারি")}{" "}
                            <span className={late ? "font-medium text-chalk" : ""}>
                              {dateLong(locale, o.deliveryDate)}
                              {late ? t(" (দেরি)") : ""}
                            </span>
                          </p>
                          <p className="num mt-0.5 text-[13.5px] text-ink-3">
                            {t("মোট {total} · পরিশোধিত {paid}", { total: money(locale, o.total), paid: money(locale, o.paidAmount) })}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <div className="smallcaps text-stone">{t("বকেয়া")}</div>
                          <div className="num text-[19px] font-semibold text-chalk">
                            {money(locale, o.dueAmount)}
                          </div>
                        </div>
                      </div>
                      <details className="group mt-2 ml-14">
                        <summary className="inline-flex min-h-11 cursor-pointer list-none items-center rounded-lg bg-ink px-4 text-[14.5px] font-medium text-paper transition-colors hover:bg-ink/85 [&::-webkit-details-marker]:hidden">
                          {t("টাকা নিন")}
                        </summary>
                        <div className="mt-3 max-w-md rounded-xl border border-ink/8 bg-paper/70 p-3.5">
                          <QuickPayment orderId={o.id} due={Number(o.dueAmount)} />
                        </div>
                      </details>
                    </li>
                  );
                })}
              </ul>
            )}
            {dues.length > 0 && (
              <div className="mt-2 flex items-baseline justify-between border-t-2 border-ink pt-3">
                <span className="font-medium">{t("মোট বকেয়া")}</span>
                <span className="num text-[19px] font-semibold">{money(locale, totalDue)}</span>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>{t("সাম্প্রতিক পেমেন্ট")}</CardTitle>
              <CardDescription>{t("সর্বশেষ ৩০টি পরিশোধ")}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-ink/6">
                {payRows.length === 0 && <Empty>{t("কোনো পেমেন্ট নেই।")}</Empty>}
                {payRows.map(({ p, customer, orderNo }) => (
                  <li key={p.id} className="px-1 py-3 text-[14.5px]">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="num font-medium">{money(locale, p.amount)}</span>
                      <span className="num text-[12.5px] text-stone">
                        {dateLong(locale, p.receivedAt)}
                      </span>
                    </div>
                    <div className="mt-0.5 flex flex-wrap gap-x-2 text-[13px] text-ink-3">
                      <span>{customer}</span>
                      {orderNo && <span className="code">{orderNo}</span>}
                      <span>{t(PAYMENT_METHOD_BN[p.method] ?? p.method)}</span>
                      {p.receiptNo && <span className="code">{p.receiptNo}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("সাম্প্রতিক খরচ")}</CardTitle>
            </CardHeader>
            <CardContent>
              {expRows.length === 0 ? (
                <Empty>{t("কোনো খরচ লেখা হয়নি।")}</Empty>
              ) : (
                <ul className="divide-y divide-ink/6">
                  {expRows.map((e) => (
                    <li key={e.id} className="flex items-baseline gap-3 py-2.5 text-[14.5px]">
                      <span className="num w-24 shrink-0 text-[13px] text-stone">
                        {digits(locale, dateShort(e.date))}
                      </span>
                      <span className="min-w-0 flex-1">
                        {t(e.category)}
                        {e.note && (
                          <span className="block truncate text-[12.5px] text-stone">{e.note}</span>
                        )}
                      </span>
                      <span className="num shrink-0 text-chalk">− {money(locale, e.amount)}</span>
                    </li>
                  ))}
                </ul>
              )}
              <Link
                href="/admin/expenses"
                className="mt-3 inline-block text-[14.5px] font-medium text-gold-dark underline-offset-4 hover:underline"
              >
                {t("দোকানের সব খরচ দেখুন →")}
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
