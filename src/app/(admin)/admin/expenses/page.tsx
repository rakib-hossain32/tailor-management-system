import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import {
  getExpenseRangeSummary,
  getExpenseTotalSinceDate,
  listExpenseCategoryTotals,
  listExpensesInRange,
} from "@/server/queries/expenses";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { LiveDateFilter, LiveSearchInput } from "@/components/admin/LiveFilters";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { startOfToday, PAYMENT_METHOD_BN } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { dateLong, digits, money } from "@/lib/i18n/format";
import { normalizeDigits } from "@/lib/units";
import { localIso } from "@/server/services/financial-report";
import { addExpense } from "../actions";
import { DateField } from "@/components/DateField";

export const dynamic = "force-dynamic";


const CATEGORIES = ["ভাড়া", "বিদ্যুৎ", "কাপড় ক্রয়", "সুতা-বোতাম", "মজুরি", "যাতায়াত", "ইন্টারনেট/ফোন", "বিবিধ"];

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

export default async function ExpensesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; from?: string; to?: string; q?: string }>;
}) {
  await requireAdminPage(true);
  const locale = await getLocale();
  const t = makeDt(locale);
  const sp = await searchParams;
  const today = startOfToday();
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  const from = sp.from && ISO_RE.test(sp.from) ? sp.from : localIso(monthStart);
  const to = sp.to && ISO_RE.test(sp.to) ? sp.to : localIso(today);
  const q = (sp.q ?? "").trim();

  const [rows, catRows, totalRows, monthRows] = await Promise.all([
    listExpensesInRange({ from, to }),
    listExpenseCategoryTotals({ from, to }),
    getExpenseRangeSummary({ from, to }),
    getExpenseTotalSinceDate(localIso(monthStart)),
  ]);

  const qNorm = normalizeDigits(q).toLowerCase();
  const visible = q
    ? rows.filter(
        (e) =>
          e.category.toLowerCase().includes(qNorm) ||
          (e.note ?? "").toLowerCase().includes(qNorm) ||
          normalizeDigits(String(e.amount)).includes(qNorm),
      )
    : rows;

  const total = Number(totalRows[0]?.total ?? 0);
  const entryCount = totalRows[0]?.n ?? 0;
  const monthTotal = Number(monthRows[0]?.total ?? 0);
  const maxCat = Math.max(1, ...catRows.map((r) => Number(r.total)));
  const params: Record<string, string> = { from, to, ...(q ? { q } : {}) };

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("হিসাব-নিকাশ")}
        title={t("দোকানের খরচ")}
        sub={t("ভাড়া, বিদ্যুৎ, কাপড় কেনা — প্রতিটি খরচ খাত ও তারিখসহ লিখে রাখুন। দিনশেষে ক্যাশ মেলানো আর মাসের রিপোর্ট দুটোই সহজ হবে।")}
        actions={
          <Badge
            variant={monthTotal > 0 ? "destructive" : "secondary"}
            className="num h-10 px-4 text-[15px]"
          >
            {t("এ মাসে {amount}", { amount: money(locale, monthTotal) })}
          </Badge>
        }
      />

      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{t(sp.error ?? sp.ok ?? "")}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <div className="order-2 space-y-5 lg:order-1">
          <Card>
            <CardHeader>
              <CardTitle>{t("খরচের তালিকা")}</CardTitle>
              <CardDescription>
                <span className="num">
                  {dateLong(locale, from)} — {dateLong(locale, to)}
                </span>{" "}
                · {t("মোট")} <span className="num">{money(locale, total)}</span> (
                <span className="num">{t("{n}টি", { n: digits(locale, entryCount) })}</span> {t("এন্ট্রি")})
              </CardDescription>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-[1fr_auto_auto]">
                <LiveSearchInput
                  value={q}
                  params={params}
                  placeholder={t("খাত বা নোট দিয়ে খুঁজুন…")}
                />
                <LiveDateFilter param="from" value={from} params={params} placeholder={t("থেকে")} />
                <LiveDateFilter param="to" value={to} params={params} placeholder={t("পর্যন্ত")} />
              </div>
            </CardHeader>
            <CardContent>
              {visible.length === 0 ? (
                <Empty>
                  {q
                    ? t("“{q}” দিয়ে এই সময়ে কোনো খরচ পাওয়া যায়নি।", { q })
                    : t("এই সময়ে কোনো খরচ লেখা হয়নি। ওপরের ফর্ম থেকে প্রথম খরচটি লিখুন।")}
                </Empty>
              ) : (
                <ul className="divide-y divide-ink/6">
                  {visible.map((e) => (
                    <li key={e.id} className="flex items-baseline gap-3 py-3">
                      <span className="num w-28 shrink-0 text-[13.5px] text-stone">
                        {dateLong(locale, e.date)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="font-medium">{t(e.category)}</span>
                        <span className="block truncate text-[13px] text-ink-3">
                          {t(PAYMENT_METHOD_BN[e.method] ?? e.method)}
                          {e.note ? ` · ${e.note}` : ""}
                        </span>
                      </span>
                      <span className="num shrink-0 font-medium text-chalk">
                        − {money(locale, e.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              {entryCount > rows.length && (
                <p className="num mt-3 text-[13.5px] text-stone">
                  {t("সাম্প্রতিক {n}টি দেখানো হচ্ছে — মোট হিসাব ওপরে সব এন্ট্রি মিলিয়েই দেওয়া।", { n: digits(locale, rows.length) })}
                </p>
              )}
              <Button asChild variant="outline" className="mt-4 min-h-11">
                <Link href="/admin/manage?resource=expenses">
                  {t("খরচ সংশোধন বা মুছুন →")}
                </Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("খাত অনুযায়ী খরচ")}</CardTitle>
              <CardDescription>{t("বাছাই করা সময়ের হিসাব")}</CardDescription>
            </CardHeader>
            <CardContent>
              {catRows.length === 0 ? (
                <Empty>{t("এই সময়ে কোনো খরচ নেই।")}</Empty>
              ) : (
                <ul className="space-y-3">
                  {[...catRows]
                    .sort((a, b) => Number(b.total) - Number(a.total))
                    .map((r) => (
                      <li key={r.category}>
                        <div className="flex justify-between gap-3 text-[14.5px]">
                          <span>{t(r.category)}</span>
                          <span className="num font-medium">{money(locale, r.total)}</span>
                        </div>
                        <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-ink/8">
                          <div
                            className="h-full rounded-full bg-gold"
                            style={{
                              width: `${Math.max(6, (Number(r.total) / maxCat) * 100)}%`,
                            }}
                          />
                        </div>
                      </li>
                    ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="order-1 h-fit lg:order-2">
          <CardHeader>
            <CardTitle>{t("নতুন খরচ লিখুন")}</CardTitle>
            <CardDescription>{t("টাকার পরিমাণ বাংলায় লিখলেও চলবে — যেমন ২,৫০০")}</CardDescription>
          </CardHeader>
          <CardContent>
            <form action={addExpense} className="space-y-3.5">
              <input type="hidden" name="return_path" value="/admin/expenses" />
              <div className="space-y-1.5">
                <Label>{t("খাত")}</Label>
                <Select name="category" defaultValue="কাপড় ক্রয়">
                  <SelectTrigger aria-label={t("খাত")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {t(c)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ex-amount">{t("টাকার পরিমাণ *")}</Label>
                <Input
                  id="ex-amount"
                  name="amount"
                  required
                  inputMode="decimal"
                  placeholder={t("যেমন ২,৫০০")}
                  className="num"
                />
              </div>
              <div className="space-y-1.5">
                <Label>{t("তারিখ")}</Label>
                <DateField name="date" defaultValue={localIso(today)} />
              </div>
              <div className="space-y-1.5">
                <Label>{t("মাধ্যম")}</Label>
                <Select name="method" defaultValue="cash">
                  <SelectTrigger aria-label={t("মাধ্যম")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cash">{t("ক্যাশ")}</SelectItem>
                    <SelectItem value="bkash">bKash</SelectItem>
                    <SelectItem value="nagad">Nagad</SelectItem>
                    <SelectItem value="rocket">Rocket</SelectItem>
                    <SelectItem value="bank">{t("ব্যাংক")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ex-note">{t("নোট / রসিদ নম্বর")}</Label>
                <Textarea
                  id="ex-note"
                  name="note"
                  rows={2}
                  placeholder={t("যেমন: বিদ্যুৎ বিল, ডিসেম্বর")}
                />
              </div>
              <SubmitButton className="w-full" size="lg" pendingText={t("সেভ হচ্ছে…")}>
                {t("খরচ সেভ করুন")}
              </SubmitButton>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
