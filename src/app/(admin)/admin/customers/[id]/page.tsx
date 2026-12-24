import { getPinnedMeasurementSchemas } from "@/server/repositories/measurement-schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getCustomerById,
  listCustomerOrders,
  listCustomerPayments,
  listOrderItemsForOrders,
} from "@/server/queries/customers";
import {
  listAllGarmentTypes,
  listMeasurementProfilesForCustomer,
  listMeasurementSetsForProfiles,
} from "@/server/queries/measurements";
import { DueBadge, StatusBadge } from "@/components/StatusBadge";
import { dateShort, formatPhone } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits, money } from "@/lib/i18n/format";
import { formatMeasurement } from "@/lib/units";
import { flattenFields, type MeasurementSchema } from "@/lib/measurements";

export const dynamic = "force-dynamic";

const TABS = [
  { key: "overview", label: "ওভারভিউ" },
  { key: "measurements", label: "মাপ" },
  { key: "orders", label: "অর্ডার" },
  { key: "payments", label: "পেমেন্ট" },
];

export default async function CustomerDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string; ok?: string; error?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const { id } = await params;
  const { tab = "overview", ok, error } = await searchParams;

  const c = await getCustomerById(id);
  if (!c) notFound();

  const [profiles, custOrders, custPayments] = await Promise.all([
    listMeasurementProfilesForCustomer(id),
    listCustomerOrders(id),
    listCustomerPayments(id),
  ]);

  const totalDue = custOrders
    .filter((r) => r.o.status !== "cancelled")
    .reduce((s, r) => s + Number(r.o.dueAmount), 0);
  const totalSpent = custPayments.reduce((s, p) => s + Number(p.amount), 0);

  const profileIds = profiles.map((p) => p.id);
  const sets = profileIds.length ? await listMeasurementSetsForProfiles(profileIds) : [];
  const garments = await listAllGarmentTypes();
  const schemaById = await getPinnedMeasurementSchemas(sets);
  const garmentById = new Map(garments.map((g) => [g.id, g]));

  const orderIds = custOrders.map((r) => r.o.id);
  const items = orderIds.length ? await listOrderItemsForOrders(orderIds) : [];
  const itemsByOrder = new Map<string, string[]>();
  for (const it of items) {
    const arr = itemsByOrder.get(it.oi.orderId) ?? [];
    if (!arr.includes(it.g.nameBn)) arr.push(it.g.nameBn);
    itemsByOrder.set(it.oi.orderId, arr);
  }

  return (
    <div className="space-y-5">
      <Link href="/admin/customers" className="chalk-link inline-block text-[14.5px] text-gold-dark">
        {t("← সব কাস্টমার")}
      </Link>

      <header className="paper-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div>
            <div className="smallcaps text-stone">{t("কাস্টমার প্রোফাইল")}</div>
            <h1 className="mt-1 text-3xl sm:text-[40px] leading-tight">{c.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px] text-ink-3">
              <span className="num">{digits(locale, formatPhone(c.phone))}</span>
              {c.altPhone && <span className="num">{digits(locale, c.altPhone)}</span>}
              {c.email && <span>{c.email}</span>}
              <span>{c.address}</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {c.tags.map((tag) => (
                <span key={tag} className="rounded-full bg-gold-light px-2.5 py-0.5 text-[13px] text-gold-dark">
                  {tag}
                </span>
              ))}
            </div>
            {c.notes && <p className="mt-3 max-w-xl border-l-2 border-gold pl-3 text-[14.5px]">{c.notes}</p>}
          </div>

          <div className="flex flex-wrap gap-2.5">
            <Link
              href={`/admin/customers/${id}/measurements/new`}
              className="rounded-sm bg-ink px-5 py-3 text-[15px] text-paper hover:bg-ink-2"
            >
              {t("+ নতুন মাপ নিন")}
            </Link>
            <Link
              href={`/admin/start/measurement?customer=${id}`}
              className="rounded-sm border border-ink/30 px-5 py-3 text-[15px] hover:bg-ink/5"
            >
              {t("+ অর্ডার")}
            </Link>
          </div>
        </div>

        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-ink/15 pt-4 sm:grid-cols-4">
          {[
            { l: t("মোট অর্ডার"), v: digits(locale, custOrders.length) },
            { l: t("মোট বকেয়া"), v: money(locale, totalDue), alert: totalDue > 0 },
            { l: t("মোট পরিশোধ"), v: money(locale, totalSpent) },
            { l: t("মাপ প্রোফাইল"), v: digits(locale, profiles.length) },
          ].map((s) => (
            <div key={s.l}>
              <dt className="smallcaps text-stone">{s.l}</dt>
              <dd className={`num mt-1 text-[28px] leading-none font-semibold ${s.alert ? "text-chalk" : ""}`}>{s.v}</dd>
            </div>
          ))}
        </dl>
      </header>

      {ok && <p role="status" className="rounded-xl bg-emerald-50 px-4 py-3 text-[15px] text-emerald-900">{t(ok)}</p>}
      {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-[15px] text-red-900">{t(error)}</p>}
      <nav className="flex flex-wrap gap-2">
        {TABS.map((tb) => (
          <Link
            key={tb.key}
            href={`/admin/customers/${id}?tab=${tb.key}`}
            className={`rounded-full border px-4 py-1.5 text-[14.5px] ${
              tab === tb.key ? "border-ink bg-ink text-paper" : "border-ink/25 hover:bg-ink/5"
            }`}
          >
            {t(tb.label)}
          </Link>
        ))}
      </nav>

      {tab === "overview" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <section className="paper-card">
            <div className="border-b border-ink/15 px-5 py-3.5">
              <h2 className="text-xl">{t("সাম্প্রতিক অর্ডার")}</h2>
            </div>
            <ul className="divide-y divide-ink/10">
              {custOrders.slice(0, 5).map(({ o }) => (
                <li key={o.id} className="flex items-center gap-3 px-5 py-3 text-[14.5px]">
                  <Link href={`/admin/orders/${o.id}`} className="chalk-link num">
                    {o.orderNo}
                  </Link>
                  <span className="text-ink-3">{(itemsByOrder.get(o.id) ?? []).join(", ")}</span>
                  <span className="ml-auto">
                    <StatusBadge status={o.status} />
                  </span>
                  <span className="num w-24 text-right">{digits(locale, dateShort(o.deliveryDate))}</span>
                </li>
              ))}
              {custOrders.length === 0 && <li className="px-5 py-6 text-ink-3">{t("কোনো অর্ডার নেই।")}</li>}
            </ul>
          </section>

          <section className="paper-card">
            <div className="border-b border-ink/15 px-5 py-3.5">
              <h2 className="text-xl">{t("মাপ প্রোফাইল")}</h2>
              <p className="text-[13.5px] text-stone">{t("একটি অ্যাকাউন্টের নিচে একাধিক ব্যক্তির মাপ রাখা যায়।")}</p>
            </div>
            <ul className="divide-y divide-ink/10">
              {profiles.map((p) => {
                const own = sets.filter((s) => s.profileId === p.id && s.isCurrent);
                return (
                  <li key={p.id} className="px-5 py-3.5">
                    <div className="flex items-baseline gap-2">
                      <span className="text-[16px] font-medium">{p.displayName}</span>
                      {p.relation && p.relation !== "self" && (
                        <span className="text-[13px] text-stone">({p.relation})</span>
                      )}
                      {p.isDefault && <span className="smallcaps text-[9px] text-gold-dark">{t("ডিফল্ট")}</span>}
                      <Link
                        href={`/admin/customers/${id}/measurements/new?profile=${p.id}`}
                        className="chalk-link ml-auto text-[13.5px] text-gold-dark"
                      >
                        {t("মাপ নিন →")}
                      </Link>
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] text-ink-3">
                      {own.length === 0 && <span>{t("কোনো মাপ নেই")}</span>}
                      {own.map((s) => (
                        <span key={s.id} className="inline-flex items-center gap-2">
                          {garmentById.get(s.garmentTypeId)?.nameBn}{" "}
                          <span className="num text-stone">v{digits(locale, s.version)}</span> ·{" "}
                          <span className="num">{digits(locale, dateShort(s.measuredAt))}</span>
                          <Link
                            href={`/api/v1/admin/measurements/${s.id}/card`}
                            className="chalk-link text-gold-dark"
                          >
                            {t("কার্ড PDF →")}
                          </Link>
                        </span>
                      ))}
                    </div>
                    {p.bodyNotes && <p className="mt-1 text-[13.5px] text-ink-3">{t("নোট: {notes}", { notes: p.bodyNotes })}</p>}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      )}

      {tab === "measurements" && (
        <div className="space-y-5">
          {profiles.map((p) => {
            const own = sets.filter((s) => s.profileId === p.id);
            return (
              <section key={p.id} className="paper-card">
                <div className="flex items-center justify-between border-b border-ink/15 px-5 py-3.5">
                  <h2 className="text-xl">{t("{name} — মাপের ইতিহাস", { name: p.displayName })}</h2>
                  <Link
                    href={`/admin/customers/${id}/measurements/new?profile=${p.id}`}
                    className="rounded-sm bg-ink px-4 py-2 text-[14px] text-paper hover:bg-ink-2"
                  >
                    {t("নতুন মাপ")}
                  </Link>
                </div>
                <div className="divide-y divide-ink/10">
                  {own.length === 0 && <p className="px-5 py-6 text-ink-3">{t("এখনো কোনো মাপ নেওয়া হয়নি।")}</p>}
                  {[...own]
                    .reverse()
                    .filter((s) => s.isCurrent || own.filter((x) => x.garmentTypeId === s.garmentTypeId).length <= 2)
                    .map((s) => {
                      const g = garmentById.get(s.garmentTypeId);
                      const schema = schemaById.get(s.garmentSchemaVersionId)?.measurementSchema as unknown as MeasurementSchema | undefined;
                      const fields = flattenFields(schema).slice(0, 8);
                      const prevForGarment = own.find(
                        (x) => x.garmentTypeId === s.garmentTypeId && x.version === s.version - 1,
                      );
                      return (
                        <article key={s.id} className="px-5 py-4">
                          <div className="flex flex-wrap items-baseline gap-3">
                            <h3 className="text-[18px]">{g?.nameBn ?? t("পোশাক")}</h3>
                            <span
                              className={`smallcaps rounded-sm px-2 py-0.5 ${
                                s.isCurrent ? "bg-ink text-paper" : "border border-ink/25 text-stone"
                              }`}
                            >
                              v{digits(locale, s.version)} {s.isCurrent && t("· সর্বশেষ")}
                            </span>
                            <span className="text-[13.5px] text-stone">
                              {digits(locale, dateShort(s.measuredAt))} ·{" "}
                              {t(
                                s.source === "fit_adjusted"
                                  ? "ফিট-কারেকশন"
                                  : s.source === "reused"
                                    ? "পুরনো মাপ"
                                    : s.source === "from_garment"
                                      ? "পোশাক থেকে"
                                      : s.source === "self_reported"
                                        ? "স্ব-মাপ (অযাচাইকৃত)"
                                        : "দোকানে মাপা",
                              )}
                              {s.verified ? " · ✓" : " ·"}
                            </span>
                            {s.changeNote && <span className="text-[13.5px] text-chalk">{s.changeNote}</span>}
                          </div>
                          <dl className="mt-2.5 grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-3 lg:grid-cols-4">
                            {fields.map((f) => {
                              const val = (s.values as Record<string, number>)?.[f.key];
                              const old = (prevForGarment?.values as Record<string, number>)?.[f.key];
                              const changed = old != null && val != null && Math.abs(old - val) > 0.1;
                              return (
                                <div
                                  key={f.key}
                                  className="flex items-baseline justify-between gap-2 border-b border-dashed border-stone/40 py-0.5"
                                >
                                  <dt className="text-[13.5px] text-ink-3">{locale === "en" ? f.label_en || t(f.label_bn) : f.label_bn}</dt>
                                  <dd className={`num text-[15px] ${changed ? "text-chalk" : ""}`}>
                                    {digits(locale, formatMeasurement(val, "inch"))}
                                    {changed && (
                                      <span className="ml-1 text-[11px] underline">
                                        {val! > old! ? "↑" : "↓"}
                                      </span>
                                    )}
                                  </dd>
                                </div>
                              );
                            })}
                          </dl>
                        </article>
                      );
                    })}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {tab === "orders" && (
        <section className="paper-card overflow-hidden">
          <div className="overflow-x-auto">
            <Table className="w-full min-w-[720px] text-[14.5px]">
              <TableHeader>
                <TableRow className="border-b border-ink/25 text-left">
                  {["অর্ডার নং", "পোশাক", "স্ট্যাটাস", "অর্ডার", "ডেলিভারি", "মোট", "বকেয়া"].map((h) => (
                    <TableHead key={h} className="smallcaps px-4 py-2.5 font-medium text-stone">
                      {t(h)}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {custOrders.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="px-4 py-10 text-center text-ink-3">
                      {t("কোনো অর্ডার নেই।")}
                    </TableCell>
                  </TableRow>
                )}
                {custOrders.map(({ o }) => (
                  <TableRow key={o.id} className="ledger-row">
                    <TableCell className="px-4 py-3">
                      <Link href={`/admin/orders/${o.id}`} className="chalk-link num">
                        {o.orderNo}
                      </Link>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-ink-3">{(itemsByOrder.get(o.id) ?? []).join(", ")}</TableCell>
                    <TableCell className="px-4 py-3">
                      <StatusBadge status={o.status} />
                    </TableCell>
                    <TableCell className="num px-4 py-3 text-ink-3">{digits(locale, dateShort(o.orderDate))}</TableCell>
                    <TableCell className="num px-4 py-3">{digits(locale, dateShort(o.deliveryDate))}</TableCell>
                    <TableCell className="num px-4 py-3">{digits(locale, Number(o.total).toLocaleString("en-US"))}</TableCell>
                    <TableCell className="px-4 py-3">
                      {Number(o.dueAmount) > 0 ? <DueBadge due={o.dueAmount} /> : <span className="text-stone">—</span>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </section>
      )}

      {tab === "payments" && (
        <section className="paper-card">
          <div className="flex items-center justify-between border-b border-ink/15 px-5 py-3.5">
            <h2 className="text-xl">{t("পেমেন্ট ইতিহাস")}</h2>
            <a href="/admin/payments" className="text-[14px] font-medium text-gold-dark underline underline-offset-4">{t("বকেয়া থেকে টাকা নিন →")}</a>
            <span className="num text-[15px]">
              {t("মোট {amount}", { amount: money(locale, totalSpent) })} {totalDue > 0 && <span className="text-chalk">{t("· বকেয়া {amount}", { amount: money(locale, totalDue) })}</span>}
            </span>
          </div>
          <ul className="divide-y divide-ink/10">
            {custPayments.length === 0 && <li className="px-5 py-6 text-ink-3">{t("কোনো পেমেন্ট নেই।")}</li>}
            {custPayments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 px-5 py-3 text-[14.5px]">
                <span className="num font-medium">{money(locale, p.amount)}</span>
                <span className="text-ink-3">
                  {p.method === "cash" ? t("ক্যাশ") : p.method.toUpperCase()}
                  {p.txnId ? ` · ${p.txnId}` : ""}
                </span>
                <span className="code text-[13.5px] text-stone">{p.receiptNo}</span>
                <span className="ml-auto num text-[13.5px] text-stone">
                  {digits(locale, new Date(p.receivedAt).toLocaleString("en-GB", { timeZone: "Asia/Dhaka" }))}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
