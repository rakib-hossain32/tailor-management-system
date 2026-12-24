import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { listCustomerDueTotals, listCustomersWithOrderCounts } from "@/server/queries/customers";
import { DueBadge } from "@/components/StatusBadge";
import { LiveSearchInput } from "@/components/admin/LiveFilters";
import { ClickableRow } from "@/components/admin/ClickableRow";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatPhone } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits } from "@/lib/i18n/format";

export const dynamic = "force-dynamic";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const { q = "" } = await searchParams;

  const rows = await listCustomersWithOrderCounts(q);

  const dueRows = await listCustomerDueTotals();
  const dueByCustomer = new Map(dueRows.map((d) => [d.customerId, Number(d.due)]));

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="smallcaps text-stone">{t("কাস্টমার সেবা")}</div>
          <h1 className="mt-1 text-3xl sm:text-4xl">{t("সব কাস্টমার")}</h1>
          <p className="mt-1 text-[15px] text-ink-3">{t("মোট {n} জন — নাম বা ফোন নম্বর দিয়ে খুঁজুন, কার্ডে চাপ দিলে মাপ, অর্ডার আর বকেয়া দেখা যাবে।", { n: digits(locale, rows.length) })}</p>
        </div>
        <Button asChild size="lg">
          <Link href="/admin/customers/new">{t("+ নতুন কাস্টমার যোগ")}</Link>
        </Button>
      </header>

      <Card>
        <CardContent className="pt-5">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-[240px] flex-1 space-y-1.5">
              <Label htmlFor="cu-q">{t("খোঁজ")}</Label>
              <LiveSearchInput id="cu-q" value={q} params={{}} placeholder={t("নাম, ফোন বা ঠিকানা…")} />
            </div>
            <Button asChild type="button" variant="outline">
              <Link href="/admin/customers">{t("রিসেট")}</Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-5">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("নাম")}</TableHead>
                <TableHead>{t("ফোন")}</TableHead>
                <TableHead>{t("ঠিকানা")}</TableHead>
                <TableHead>{t("ট্যাগ")}</TableHead>
                <TableHead className="text-right">{t("অর্ডার")}</TableHead>
                <TableHead className="text-right">{t("বকেয়া")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="py-12 text-center text-ink-3">
                    {t("কোনো কাস্টমার পাওয়া যায়নি।")}
                  </TableCell>
                </TableRow>
              )}
              {rows.map(({ c, orderCount }) => {
                const due = dueByCustomer.get(c.id) ?? 0;
                return (
                  <ClickableRow key={c.id} href={`/admin/customers/${c.id}`}>
                    <TableCell>
                      <Link href={`/admin/customers/${c.id}`} className="chalk-link font-medium">
                        {c.name}
                      </Link>
                      {c.gender === "female" && (
                        <Badge variant="gold" className="ml-2">
                          {t("লেডিস")}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="num text-ink-3">{digits(locale, formatPhone(c.phone))}</TableCell>
                    <TableCell className="text-ink-3">{c.address ?? "—"}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        {c.tags.map((tag) => (
                          <Badge key={tag} variant="gold">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="num text-right">{digits(locale, orderCount)}</TableCell>
                    <TableCell className="text-right">
                      {due > 0 ? <DueBadge due={due} /> : <span className="text-stone">—</span>}
                    </TableCell>
                  </ClickableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
