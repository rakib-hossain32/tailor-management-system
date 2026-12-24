import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { listActiveFabrics, listRecentStockMovements } from "@/server/queries/inventory";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { LiveSearchInput } from "@/components/admin/LiveFilters";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { dateLong, digits, money } from "@/lib/i18n/format";
import { normalizeDigits } from "@/lib/units";
import { addFabric, addStockMovement } from "../actions";

export const dynamic = "force-dynamic";


const TYPE_BN: Record<string, string> = {
  cotton: "সুতি",
  khaddar: "খাদি",
  silk: "সিল্ক",
  linen: "লিনেন",
  georgette: "জর্জেট",
  wool: "উল",
};

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string; q?: string }>;
}) {
  const session = await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const canManage = ["owner", "manager"].includes(session.role);
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();

  const [allRows, movements] = await Promise.all([
    listActiveFabrics(),
    listRecentStockMovements(),
  ]);

  const qNorm = normalizeDigits(q).toLowerCase();
  const rows = q
    ? allRows.filter((f) =>
        [f.name, f.code, TYPE_BN[f.type] ?? f.type, f.color ?? "", f.supplier ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(qNorm),
      )
    : allRows;

  const totalValue = allRows.reduce(
    (s, f) => s + Number(f.stockQty) * Number(f.costPrice),
    0,
  );
  const low = allRows.filter((f) => Number(f.stockQty) <= Number(f.reorderLevel));

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("দোকান ব্যবস্থাপনা")}
        title={t("কাপড়ের মজুত")}
        sub={t("কোন কাপড় কতটুকু আছে, কোনটা কমে গেছে — সব এখানে। কাপড় কিনলে মজুতে যোগ করুন, ব্যবহার হলে বাদ দিন।")}
        actions={
          <Badge variant="secondary" className="num h-10 px-4 text-[15px]">
            {t("মজুতের মূল্য {amount}", { amount: money(locale, totalValue) })}
          </Badge>
        }
      />

      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{t(sp.error ?? sp.ok ?? "")}</AlertDescription>
        </Alert>
      )}

      {low.length > 0 && (
        <Alert variant="destructive">
          <AlertDescription>
            {t("{n}টি কাপড় কমে গেছে: {names} — কেনার ব্যবস্থা করুন।", { n: digits(locale, low.length), names: low.map((f) => f.name).join(", ") })}
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>{t("কাপড়ের তালিকা")}</CardTitle>
              <CardDescription>
                {t("মোট")} <span className="num">{t("{n} ধরন", { n: digits(locale, allRows.length) })}</span>
                {low.length > 0 && (
                  <>
                    {" "}· <span className="num">{t("{n}টি", { n: digits(locale, low.length) })}</span> {t("কমে গেছে")}
                  </>
                )}
              </CardDescription>
              <LiveSearchInput
                value={q}
                params={{}}
                placeholder={t("কাপড়ের নাম, কোড, রং বা সরবরাহকারী দিয়ে খুঁজুন…")}
                className="mt-3"
              />
            </CardHeader>
            <CardContent>
              {rows.length === 0 ? (
                <Empty>
                  {q
                    ? t("“{q}” দিয়ে কোনো কাপড় পাওয়া যায়নি।", { q })
                    : t(
                        canManage
                          ? "এখনো কোনো কাপড় যোগ করা হয়নি। পাশের ফর্ম থেকে প্রথম কাপড়টি যোগ করুন।"
                          : "এখনো কোনো কাপড় যোগ করা হয়নি।",
                      )}
                </Empty>
              ) : (
                <ul className="divide-y divide-ink/6">
                  {rows.map((f) => {
                    const qty = Number(f.stockQty);
                    const isLow = qty <= Number(f.reorderLevel);
                    const unitBn = f.unit === "yard" ? "গজ" : "মিটার";
                    return (
                      <li key={f.id} className="flex items-baseline gap-3 py-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium">{f.name}</span>
                            <span className="code text-[12.5px] text-stone">{f.code}</span>
                            {isLow && <Badge variant="destructive">{t("কমে গেছে")}</Badge>}
                          </div>
                          <p className="num mt-0.5 text-[13.5px] text-ink-3">
                            {t(TYPE_BN[f.type] ?? f.type)}
                            {f.color ? ` · ${f.color}` : ""} · {t("ক্রয় {amount}", { amount: money(locale, f.costPrice) })}/
                            {t(unitBn)} · {t("বিক্রয় {amount}", { amount: money(locale, f.sellPrice) })}/{t(unitBn)}
                            {f.supplier ? ` · ${f.supplier}` : ""}
                          </p>
                        </div>
                        <div className="shrink-0 text-right">
                          <div
                            className={`num text-[18px] font-semibold ${isLow ? "text-chalk" : ""}`}
                          >
                            {digits(locale, qty)} {t(unitBn)}
                          </div>
                          <div className="num text-[12.5px] text-stone">
                            {t("সীমা {n} · মূল্য", { n: digits(locale, Number(f.reorderLevel)) })}{" "}
                            {money(locale, qty * Number(f.costPrice))}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
              {canManage && (
                <Button asChild variant="outline" className="mt-4 min-h-11">
                  <Link href="/admin/manage?resource=fabrics">
                    {t("কাপড়ের দাম বদলান বা বন্ধ করুন →")}
                  </Link>
                </Button>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("সাম্প্রতিক মজুত পরিবর্তন")}</CardTitle>
              <CardDescription>{t("শেষ ১৫টি যোগ-বিয়োগ, কারণসহ")}</CardDescription>
            </CardHeader>
            <CardContent>
              {movements.length === 0 ? (
                <Empty>{t("এখনো কোনো মজুত পরিবর্তন হয়নি।")}</Empty>
              ) : (
                <ul className="divide-y divide-ink/6">
                  {movements.map((m) => {
                    const delta = Number(m.qtyDelta);
                    return (
                      <li key={m.id} className="flex items-baseline gap-3 py-2.5 text-[14.5px]">
                        <span className="num w-28 shrink-0 text-[13px] text-stone">
                          {dateLong(locale, m.createdAt)}
                        </span>
                        <span className="min-w-0 flex-1">
                          {m.fabricName}
                          <span className="block truncate text-[13px] text-ink-3">{m.reason}</span>
                        </span>
                        <span
                          className={`num shrink-0 font-medium ${delta >= 0 ? "text-emerald-700" : "text-chalk"}`}
                        >
                          {delta >= 0 ? "+" : "−"} {digits(locale, Math.abs(delta))}{" "}
                          {t(m.unit === "yard" ? "গজ" : "মিটার")}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>{t("মজুত যোগ-বিয়োগ")}</CardTitle>
              <CardDescription>
                {t("কাপড় কিনলে যোগ (+) লিখুন, ব্যবহার বা নষ্ট হলে বিয়োগ (−)। মজুতের চেয়ে বেশি বাদ দেওয়া যাবে না।")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {allRows.length === 0 ? (
                <Empty>{t("আগে একটি কাপড় যোগ করুন, তারপর মজুত বদলানো যাবে।")}</Empty>
              ) : (
                <form action={addStockMovement} className="space-y-3.5">
                  <input type="hidden" name="return_path" value="/admin/inventory" />
                  <div className="space-y-1.5">
                    <Label>{t("কাপড়")}</Label>
                    <Select name="fabric_id" required>
                      <SelectTrigger aria-label={t("কাপড়")}>
                        <SelectValue placeholder={t("কাপড় বাছুন…")} />
                      </SelectTrigger>
                      <SelectContent>
                        {allRows.map((f) => (
                          <SelectItem key={f.id} value={f.id}>
                            {f.name} ({t("মজুত {n}", { n: digits(locale, Number(f.stockQty)) })}{" "}
                            {t(f.unit === "yard" ? "গজ" : "মিটার")})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="inv-qty">{t("পরিমাণ *")}</Label>
                    <Input
                      id="inv-qty"
                      name="qty"
                      required
                      inputMode="decimal"
                      placeholder={t("যেমন ২০ বা −৩.৫")}
                      className="num"
                    />
                    <p className="text-[13px] text-stone">
                      {t("বাংলায় লিখলেও চলবে। বাদ দিতে হলে সামনে মাইনাস (−) দিন।")}
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="inv-note">{t("কারণ *")}</Label>
                    <Textarea
                      id="inv-note"
                      name="note"
                      rows={2}
                      required
                      placeholder={t("যেমন: নতুন কেনা, সরবরাহকারী করিম ট্রেডার্স")}
                    />
                  </div>
                  <SubmitButton className="w-full" size="lg" pendingText={t("সেভ হচ্ছে…")}>
                    {t("মজুত আপডেট করুন")}
                  </SubmitButton>
                </form>
              )}
            </CardContent>
          </Card>

          {canManage && (
            <Card>
              <CardHeader>
                <CardTitle>{t("নতুন কাপড় যোগ করুন")}</CardTitle>
                <CardDescription>
                  {t("নতুন ধরনের কাপড় এলে এখান থেকে মজুতে তুলুন।")}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form action={addFabric} className="space-y-3.5">
                  <input type="hidden" name="return_path" value="/admin/inventory" />
                  <div className="space-y-1.5">
                    <Label htmlFor="fab-name">{t("কাপড়ের নাম *")}</Label>
                    <Input id="fab-name" name="name" required placeholder={t("যেমন: সাদা সুতি পপলিন")} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="fab-code">{t("কোড (ইংরেজিতে) *")}</Label>
                      <Input
                        id="fab-code"
                        name="code"
                        required
                        placeholder="cotton-white"
                        className="code"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="fab-color">{t("রং")}</Label>
                      <Input id="fab-color" name="color" placeholder={t("যেমন: সাদা")} />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label>{t("ধরন")}</Label>
                      <Select name="type" defaultValue="cotton">
                        <SelectTrigger aria-label={t("কাপড়ের ধরন")}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(TYPE_BN).map(([value, label]) => (
                            <SelectItem key={value} value={value}>
                              {t(label)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label>{t("একক")}</Label>
                      <Select name="unit" defaultValue="yard">
                        <SelectTrigger aria-label={t("একক")}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="yard">{t("গজ")}</SelectItem>
                          <SelectItem value="meter">{t("মিটার")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="fab-cost">{t("ক্রয়মূল্য (প্রতি একক)")}</Label>
                      <Input id="fab-cost" name="cost_price" inputMode="decimal" placeholder={t("যেমন ১৮০")} className="num" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="fab-sell">{t("বিক্রয়মূল্য (প্রতি একক)")}</Label>
                      <Input id="fab-sell" name="sell_price" inputMode="decimal" placeholder={t("যেমন ২৫০")} className="num" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="fab-opening">{t("শুরুর মজুত")}</Label>
                      <Input id="fab-opening" name="opening_stock" inputMode="decimal" placeholder={t("যেমন ৫০")} className="num" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="fab-reorder">{t("কমের সীমা")}</Label>
                      <Input id="fab-reorder" name="reorder_level" inputMode="decimal" placeholder={t("যেমন ১০")} className="num" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="fab-supplier">{t("সরবরাহকারী")}</Label>
                    <Input id="fab-supplier" name="supplier" placeholder={t("যেমন: করিম ট্রেডার্স")} />
                  </div>
                  <SubmitButton className="w-full" size="lg" pendingText={t("যোগ হচ্ছে…")}>
                    {t("কাপড় যোগ করুন")}
                  </SubmitButton>
                </form>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>{t("মজুতের নিয়ম")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 text-[14.5px] leading-relaxed text-ink-3">
              <p>{t("• মজুতের চেয়ে বেশি কাপড় বাদ দেওয়া যায় না — হিসাব সবসময় মিলবে।")}</p>
              <p>{t("• প্রতিটি যোগ-বিয়োগ তারিখ ও কারণসহ লেখা থাকে।")}</p>
              <p>{t("• কাস্টমারের নিজের কাপড় দোকানের মজুত থেকে কাটা হয় না।")}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
