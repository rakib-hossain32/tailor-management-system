import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { Phone } from "lucide-react";
import { listOpenOrdersByDelivery, listOrderItemGarmentNames } from "@/server/queries/orders";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { StatusBadge, DueBadge, UrgentBadge } from "@/components/StatusBadge";
import { QuickStatus } from "@/components/QuickStatus";
import { Button } from "@/components/ui/button";
import { daysUntil } from "@/lib/format";
import { isOverdue } from "@/lib/order-status";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { dateLong, digits, money, relativeDay } from "@/lib/i18n/format";

export const dynamic = "force-dynamic";


export default async function OverduePage() {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const rows = await listOpenOrdersByDelivery();

  const late = rows.filter(({ o }) => isOverdue(o.status, o.deliveryDate));
  const next3 = rows.filter(({ o }) => {
    const d = daysUntil(o.deliveryDate);
    return !isOverdue(o.status, o.deliveryDate) && d !== null && d <= 3;
  });
  const shown = [...late, ...next3];

  const byOrder = new Map<string, string[]>();
  if (shown.length > 0) {
    const items = await listOrderItemGarmentNames(shown.map(({ o }) => o.id));
    for (const it of items) {
      const arr = byOrder.get(it.orderId) ?? [];
      if (!arr.includes(it.garment)) arr.push(it.garment);
      byOrder.set(it.orderId, arr);
    }
  }

  const totalDueLate = late.reduce((s, r) => s + Number(r.o.dueAmount), 0);

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("বিক্রি ও অর্ডার")}
        title={t("দেরি হওয়া অর্ডার")}
        sub={t("ডেলিভারির তারিখ পেরিয়ে যাওয়া অর্ডার সবার আগে — কাস্টমারকে ফোন করুন, কাজ এগিয়ে নিন। সঙ্গে আগামী ৩ দিনের ডেলিভারিও দেখুন।")}
        actions={
          <>
            <span
              className={`num inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-medium ${
                late.length ? "bg-chalk text-paper" : "border border-ink/15 bg-white"
              }`}
            >
              {t("দেরি {n}টি", { n: digits(locale, late.length) })}
            </span>
            <span className="num inline-flex min-h-11 items-center rounded-full border border-ink/15 bg-white px-4 text-[15px]">
              {t("আসন্ন {n}টি", { n: digits(locale, next3.length) })}
            </span>
            <Button asChild size="lg">
              <Link href="/admin/orders/board">{t("অর্ডার কোন ধাপে")}</Link>
            </Button>
          </>
        }
      />

      {late.length > 0 && (
        <p className="num rounded-2xl border border-chalk/30 bg-chalk-light px-4 py-3.5 text-[15.5px] leading-relaxed text-chalk">
          {t("{n}টি অর্ডার দেরিতে আছে — এগুলোতে মোট বকেয়া {amount}। কাস্টমারদের ফোন করে নতুন তারিখ জানিয়ে দিন।", { n: digits(locale, late.length), amount: money(locale, totalDueLate) })}
        </p>
      )}

      {[
        { key: "late", title: "দেরি হয়ে গেছে", list: late },
        { key: "soon", title: "আগামী ৩ দিনে ডেলিভারি", list: next3 },
      ].map((section) => (
        <section key={section.key} className="paper-card p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-xl">{t(section.title)}</h2>
            <span className="num text-[15px] text-stone">{t("{n}টি", { n: digits(locale, section.list.length) })}</span>
          </div>
          {section.list.length === 0 ? (
            <Empty>
              {t(
                section.key === "late"
                  ? "কোনো অর্ডার দেরিতে নেই — সব সময়মতো চলছে।"
                  : "আগামী ৩ দিনে কোনো ডেলিভারি নেই।",
              )}
            </Empty>
          ) : (
            <ul className="mt-2 divide-y divide-ink/6">
              {section.list.map(({ o, c }) => {
                const d = daysUntil(o.deliveryDate);
                return (
                  <li key={o.id} className="py-3.5">
                    <div className="flex items-start gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-light text-[17px] font-semibold text-gold-dark">
                        {c.name.charAt(0)}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/admin/orders/${o.id}`}
                            className="font-medium underline-offset-4 hover:underline"
                          >
                            {c.name}
                          </Link>
                          <span className="code text-[13px] text-stone">{o.orderNo}</span>
                          <StatusBadge status={o.status} />
                          {o.priority === "urgent" && <UrgentBadge />}
                        </div>
                        <p className="num mt-0.5 text-[13.5px] text-ink-3">
                          {t("{garments} · ডেলিভারি {date}", { garments: (byOrder.get(o.id) ?? []).join(", "), date: dateLong(locale, o.deliveryDate) })}{" "}
                          <span
                            className={
                              section.key === "late" ? "font-medium text-chalk" : ""
                            }
                          >
                            (
                            {section.key === "late"
                              ? t("{n} দিন দেরি", { n: digits(locale, Math.abs(d ?? 0)) })
                              : relativeDay(locale, o.deliveryDate)}
                            )
                          </span>
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        {Number(o.dueAmount) > 0 ? (
                          <DueBadge due={o.dueAmount} />
                        ) : (
                          <span className="text-[13.5px] text-stone">{t("বকেয়া নেই")}</span>
                        )}
                      </div>
                    </div>
                    <div className="mt-2.5 ml-14 flex flex-wrap items-center gap-2">
                      <QuickStatus orderId={o.id} current={o.status} due={Number(o.dueAmount)} />
                      <Button asChild variant="outline" size="sm" className="min-h-10">
                        <a href={`tel:${c.phone}`}>
                          <Phone aria-hidden />
                          <span className="num">{digits(locale, c.phone.replace("+88", ""))}</span>
                        </a>
                      </Button>
                      <Button asChild variant="ghost" size="sm" className="min-h-10">
                        <Link href={`/admin/orders/${o.id}`}>{t("অর্ডার খুলুন →")}</Link>
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
