import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { listBoardOrders, listOrderItemGarmentQuantities } from "@/server/queries/orders";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { LiveSearchInput } from "@/components/admin/LiveFilters";
import { QuickStatus } from "@/components/QuickStatus";
import { UrgentBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { daysUntil } from "@/lib/format";
import { isOverdue } from "@/lib/order-status";
import { normalizeDigits } from "@/lib/units";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { dateLong, digits, money, relativeDay } from "@/lib/i18n/format";

export const dynamic = "force-dynamic";


const BOARD_COLUMNS = [
  { key: "requested", title: "অনুরোধ এসেছে", statuses: ["requested", "draft"] },
  { key: "confirmed", title: "অর্ডার প্রাপ্ত", statuses: ["confirmed"] },
  { key: "cutting", title: "কাটিং চলছে", statuses: ["cutting", "on_hold"] },
  { key: "stitching", title: "সেলাই চলছে", statuses: ["stitching"] },
  {
    key: "finishing",
    title: "ফিনিশিং ও ট্রায়াল",
    statuses: ["finishing", "alteration", "trial_ready"],
  },
  { key: "ready", title: "তৈরি — ডেলিভারি বাকি", statuses: ["ready"] },
];

export default async function BoardPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();

  const rows = await listBoardOrders(BOARD_COLUMNS.flatMap((c) => c.statuses));

  const byOrder = new Map<string, { name: string; qty: number }[]>();
  if (rows.length > 0) {
    const items = await listOrderItemGarmentQuantities(rows.map(({ o }) => o.id));
    for (const it of items) {
      const arr = byOrder.get(it.orderId) ?? [];
      arr.push({ name: it.garment, qty: it.qty });
      byOrder.set(it.orderId, arr);
    }
  }

  const qNorm = normalizeDigits(q).toLowerCase();
  const visible = q
    ? rows.filter(
        ({ o, c }) =>
          c.name.toLowerCase().includes(qNorm) ||
          normalizeDigits(c.phone).includes(qNorm) ||
          o.orderNo.toLowerCase().includes(qNorm),
      )
    : rows;

  const overdueCount = rows.filter(({ o }) => isOverdue(o.status, o.deliveryDate)).length;

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("বিক্রি ও অর্ডার")}
        title={t("অর্ডার কোন ধাপে")}
        sub={t("সব চলমান অর্ডার ধাপ অনুযায়ী সাজানো — কোনটা কাটিংয়ে, কোনটা সেলাইয়ে, কোনটা তৈরি। কার্ডে চাপ দিলে অর্ডার খুলবে, “ধাপ বদলান” দিয়ে এগিয়ে নিন।")}
        actions={
          <>
            <span className="num inline-flex min-h-11 items-center rounded-full border border-ink/15 bg-white px-4 text-[15px]">
              {t("চলমান {n}টি", { n: digits(locale, rows.length) })}
            </span>
            <span
              className={`num inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-medium ${
                overdueCount ? "bg-chalk text-paper" : "border border-ink/15 bg-white"
              }`}
            >
              {t("দেরি {n}টি", { n: digits(locale, overdueCount) })}
            </span>
            <Button asChild variant="outline" size="lg">
              <Link href="/admin/orders">{t("সব অর্ডার")}</Link>
            </Button>
          </>
        }
      />

      <LiveSearchInput
        value={q}
        params={{}}
        placeholder={t("কাস্টমারের নাম, ফোন বা অর্ডার নম্বর দিয়ে খুঁজুন…")}
        className="max-w-md"
      />

      {visible.length === 0 ? (
        <Empty>
          {q
            ? t("“{q}” দিয়ে কোনো চলমান অর্ডার পাওয়া যায়নি।", { q })
            : t("কোনো চলমান অর্ডার নেই। নতুন অর্ডার নিলে এখানে ধাপ অনুযায়ী দেখা যাবে।")}
        </Empty>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {BOARD_COLUMNS.map((col) => {
            const list = visible.filter(({ o }) => col.statuses.includes(o.status));
            return (
              <section key={col.key} className="paper-card flex flex-col p-3.5">
                <div className="flex items-center justify-between gap-2 border-b border-ink/10 pb-2.5">
                  <h2 className="text-[16px] font-semibold">{t(col.title)}</h2>
                  <span className="num rounded-full bg-ink px-2.5 py-0.5 text-[12.5px] text-paper">
                    {t("{n}টি", { n: digits(locale, list.length) })}
                  </span>
                </div>
                <div className="flex-1 space-y-2.5 pt-3">
                  {list.length === 0 && (
                    <p className="py-5 text-center text-[13.5px] text-stone">
                      {t("এই ধাপে কোনো অর্ডার নেই")}
                    </p>
                  )}
                  {list.map(({ o, c }) => {
                    const late = isOverdue(o.status, o.deliveryDate);
                    const days = daysUntil(o.deliveryDate);
                    const garments = byOrder.get(o.id) ?? [];
                    return (
                      <article
                        key={o.id}
                        className={`rounded-xl border bg-paper p-3 ${
                          late ? "border-chalk/50" : "border-ink/8"
                        }`}
                      >
                        <div className="flex items-baseline justify-between gap-2">
                          <Link
                            href={`/admin/orders/${o.id}`}
                            className="code text-[13.5px] text-gold-dark underline-offset-4 hover:underline"
                          >
                            {o.orderNo}
                          </Link>
                          {o.priority === "urgent" && <UrgentBadge />}
                        </div>
                        <Link
                          href={`/admin/orders/${o.id}`}
                          className="mt-1 block text-[15.5px] leading-tight font-medium underline-offset-4 hover:underline"
                        >
                          {c.name}
                        </Link>
                        <div className="num mt-1 text-[13.5px] text-ink-3">
                          {garments.length
                            ? garments
                                .map((g) => `${g.name} ×${digits(locale, g.qty)}`)
                                .join(", ")
                            : "—"}
                        </div>
                        <div className="num mt-1.5 flex items-center justify-between gap-2 text-[13px]">
                          <span className={late ? "font-semibold text-chalk" : "text-stone"}>
                            {t("ডেলিভারি {date}", { date: dateLong(locale, o.deliveryDate) })}
                          </span>
                          <span className={late ? "font-medium text-chalk" : "text-stone"}>
                            {late
                              ? t("{n} দিন দেরি", { n: digits(locale, Math.abs(days ?? 0)) })
                              : relativeDay(locale, o.deliveryDate)}
                          </span>
                        </div>
                        {Number(o.dueAmount) > 0 && (
                          <div className="num mt-1.5 inline-block rounded-full bg-chalk-light px-2 py-0.5 text-[12.5px] font-medium text-chalk">
                            {t("বকেয়া {amount}", { amount: money(locale, o.dueAmount) })}
                          </div>
                        )}
                        <div className="mt-2.5">
                          <QuickStatus
                            orderId={o.id}
                            current={o.status}
                            due={Number(o.dueAmount)}
                            compact
                          />
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
