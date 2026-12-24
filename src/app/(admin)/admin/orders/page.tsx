import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { listAllOrderItemGarments, listOrdersForAdmin } from "@/server/queries/orders";
import { StatusBadge, DueBadge, UrgentBadge } from "@/components/StatusBadge";
import { Pagination } from "@/components/admin/Pagination";
import { BarcodeScanner } from "@/components/BarcodeScanner";
import { PageHead } from "@/components/admin/PageHead";
import { PageGuide } from "@/components/admin/PageGuide";
import { LiveSearchInput, LiveSelectFilter } from "@/components/admin/LiveFilters";
import { ClickableRow } from "@/components/admin/ClickableRow";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { dateShort, daysUntil } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits, relativeDay } from "@/lib/i18n/format";
import { isOverdue, ORDER_STATUSES } from "@/lib/order-status";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

const TABS = [
  { key: "all", label: "সব" },
  { key: "open", label: "খোলা" },
  { key: "overdue", label: "দেরি হওয়া" },
  { key: "ready", label: "রেডি" },
  { key: "delivered", label: "ডেলিভারড" },
];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; tab?: string; page?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const sp = await searchParams;
  const status = sp.status && sp.status !== "all" ? sp.status : "";
  const q = (sp.q ?? "").trim();
  const tab = sp.tab ?? "all";
  const page = Math.max(1, Number(sp.page ?? 1) || 1);

  const rows = await listOrdersForAdmin({ status, query: q });

  const items = await listAllOrderItemGarments();
  const byOrder = new Map<string, string[]>();
  for (const it of items) {
    const arr = byOrder.get(it.oi.orderId) ?? [];
    if (!arr.includes(it.g.nameBn)) arr.push(it.g.nameBn);
    byOrder.set(it.oi.orderId, arr);
  }

  const filtered = rows.filter(({ o }) => {
    if (tab === "open") return !["delivered", "cancelled"].includes(o.status);
    if (tab === "overdue") return isOverdue(o.status, o.deliveryDate);
    if (tab === "ready") return o.status === "ready";
    if (tab === "delivered") return o.status === "delivered";
    return true;
  });

  const counts = {
    all: rows.length,
    open: rows.filter(({ o }) => !["delivered", "cancelled"].includes(o.status)).length,
    overdue: rows.filter(({ o }) => isOverdue(o.status, o.deliveryDate)).length,
    ready: rows.filter(({ o }) => o.status === "ready").length,
    delivered: rows.filter(({ o }) => o.status === "delivered").length,
  };

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("বিক্রি ও অর্ডার")}
        title={t("সব অর্ডার")}
        sub={t("প্রতি পৃষ্ঠায় {pageSize}টি অর্ডার — মোট {total}টি পাওয়া গেছে।", { pageSize: digits(locale, PAGE_SIZE), total: digits(locale, filtered.length) })}
        actions={
          <>
            <BarcodeScanner />
            <Button asChild size="lg">
              <Link href="/admin/start">{t("+ নতুন অর্ডার নিন")}</Link>
            </Button>
          </>
        }
      />

      <PageGuide
        items={[
          [t("সব অর্ডার এক জায়গায়"), t("স্ট্যাটাস ট্যাব আর খোঁজ দিয়ে যেকোনো অর্ডার বের করুন — অর্ডার নম্বর, কাস্টমারের নাম বা ফোন দিয়ে।")],
          [t("বারকোড স্ক্যানে সরাসরি অর্ডার"), t("কাস্টমারের কার্ডের বারকোড স্ক্যান করলেই তার মাপ ও অর্ডার খুলে যাবে — উপরের স্ক্যান বাটনটি ব্যবহার করুন।")],
          [t("অর্ডারে ক্লিক = বিস্তারিত"), t("স্ট্যাটাস বদল, পেমেন্ট নেওয়া, ইনভয়েস প্রিন্ট — সব কাজ অর্ডারের নিজের পেজে।")],
        ]}
      />

      {counts.overdue > 0 && (
        <Alert variant="destructive">
          <AlertDescription>
            {t("{n}টি অর্ডার ডেডলাইন পেরিয়েছে —", { n: digits(locale, counts.overdue) })}{" "}
            <Link href="/admin/orders/overdue" className="underline">
              {t("দেরি হওয়া অর্ডার দেখুন")}
            </Link>
            ।
          </AlertDescription>
        </Alert>
      )}

      {/* filter card — every control is exactly h-10, so nothing sits crooked */}
      <Card>
        <CardContent className="pt-5">
          <div className="grid grid-cols-1 items-end gap-3 md:grid-cols-[minmax(0,1fr)_220px_auto]">
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="or-q">{t("খোঁজ (অর্ডার নং / নাম / ফোন)")}</Label>
              <LiveSearchInput
                id="or-q"
                value={q}
                params={{ ...(tab !== "all" ? { tab } : {}), ...(status ? { status } : {}) }}
                placeholder={t("TP-2611-0042 বা রহিমউদ্দিন")}
                className="h-10"
              />
            </div>
            <div className="min-w-0 space-y-1.5">
              <Label>{t("স্ট্যাটাস")}</Label>
              <LiveSelectFilter
                param="status"
                value={status || "all"}
                params={{ ...(tab !== "all" ? { tab } : {}), ...(q ? { q } : {}) }}
                options={[
                  { value: "all", label: t("সব স্ট্যাটাস") },
                  ...ORDER_STATUSES.map((s) => ({ value: s.code, label: t(s.labelBn) })),
                ]}
                ariaLabel={t("স্ট্যাটাস")}
                className="h-10"
                placeholder={t("সব স্ট্যাটাস")}
              />
            </div>
            <Button asChild type="button" variant="outline" className="h-10">
              <Link href="/admin/orders">{t("রিসেট")}</Link>
            </Button>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {TABS.map((tb) => (
              <Button
                key={tb.key}
                asChild
                variant={tab === tb.key ? "default" : "outline"}
                size="sm"
                className="h-9"
              >
                <Link
                  href={
                    tb.key === "all"
                      ? "/admin/orders"
                      : `/admin/orders?tab=${tb.key}${q ? `&q=${encodeURIComponent(q)}` : ""}${status ? `&status=${status}` : ""}`
                  }
                >
                  {t(tb.label)}
                  <span className="num ml-1.5 opacity-75">
                    {digits(locale, counts[tb.key as keyof typeof counts])}
                  </span>
                </Link>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("অর্ডার নং")}</TableHead>
                <TableHead>{t("কাস্টমার")}</TableHead>
                <TableHead>{t("পোশাক")}</TableHead>
                <TableHead>{t("স্ট্যাটাস")}</TableHead>
                <TableHead>{t("অর্ডার")}</TableHead>
                <TableHead>{t("ডেলিভারি")}</TableHead>
                <TableHead className="text-right">{t("মোট")}</TableHead>
                <TableHead className="text-right">{t("বকেয়া")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="py-12 text-center text-ink-3">
                    {t("কোনো অর্ডার পাওয়া যায়নি।")}
                  </TableCell>
                </TableRow>
              )}
              {visible.map(({ o, c }) => {
                const late = isOverdue(o.status, o.deliveryDate);
                return (
                  <ClickableRow key={o.id} href={`/admin/orders/${o.id}`}>
                    <TableCell>
                      <Link href={`/admin/orders/${o.id}`} className="chalk-link code font-medium">
                        {o.orderNo}
                      </Link>
                      <div className="mt-1 flex gap-1.5">
                        {o.priority === "urgent" && <UrgentBadge />}
                        {o.type === "alteration" && <Badge variant="secondary">{t("অল্টারেশন")}</Badge>}
                        {o.source === "online" && <Badge variant="gold">{t("অনলাইন")}</Badge>}
                      </div>
                    </TableCell>
                    <TableCell>
                      {c.name}
                      <span className="num block text-[12.5px] text-stone">
                        {digits(locale, c.phone.replace("+88", ""))}
                      </span>
                    </TableCell>
                    <TableCell className="text-ink-3">
                      {(byOrder.get(o.id) ?? []).join(", ") || "—"}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={o.status} />
                    </TableCell>
                    <TableCell className="num text-ink-3">{digits(locale, dateShort(o.orderDate))}</TableCell>
                    <TableCell className={late ? "text-chalk" : ""}>
                      <span className="num">{digits(locale, dateShort(o.deliveryDate))}</span>
                      <span className="block text-[12.5px]">
                        {late
                          ? t("{n} দিন দেরি", { n: digits(locale, Math.abs(daysUntil(o.deliveryDate) ?? 0)) })
                          : relativeDay(locale, o.deliveryDate)}
                      </span>
                    </TableCell>
                    <TableCell className="num text-right">
                      {digits(locale, Number(o.total).toLocaleString("en-US"))}
                    </TableCell>
                    <TableCell className="text-right">
                      {Number(o.dueAmount) > 0 ? (
                        <DueBadge due={o.dueAmount} />
                      ) : (
                        <span className="text-stone">—</span>
                      )}
                    </TableCell>
                  </ClickableRow>
                );
              })}
            </TableBody>
          </Table>

          <div className="-mx-5">
            <Pagination
              page={safePage}
              totalPages={totalPages}
              basePath="/admin/orders"
              params={{ q: q || undefined, status: status || undefined, tab: tab !== "all" ? tab : undefined }}
              total={filtered.length}
              label={t("অর্ডার")}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
