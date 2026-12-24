import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { HardHat, PlusCircle, UserCheck, UserX } from "lucide-react";
import { listAllWorkers, listWorkerTaskStatRows } from "@/server/queries/workers";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { LiveSearchInput } from "@/components/admin/LiveFilters";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { DateField } from "@/components/DateField";
import { normalizeDigits } from "@/lib/units";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits, money } from "@/lib/i18n/format";
import { Pagination } from "@/components/admin/Pagination";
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
import { createWorker, toggleWorker } from "./actions";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

const ROLE_BN: Record<string, string> = {
  cutting: "কাটার",
  stitching: "সেলাই কারিগর",
  finishing: "ফিনিশার",
};

export default async function WorkersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; ok?: string; error?: string }>;
}) {
  const session = await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const canManage = ["owner", "manager"].includes(session.role);
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? 1) || 1);

  const [allWorkers, openTasks] = await Promise.all([
    listAllWorkers(),
    listWorkerTaskStatRows(),
  ]);

  const stats = new Map<
    string,
    { open: number; done: number; earned: number }
  >();
  for (const w of allWorkers) stats.set(w.id, { open: 0, done: 0, earned: 0 });
  for (const t of openTasks) {
    if (!t.workerId) continue;
    const s = stats.get(t.workerId);
    if (!s) continue;
    if (["assigned", "in_progress", "rework"].includes(t.status)) s.open += 1;
    if (["done", "qc_passed"].includes(t.status)) {
      s.done += 1;
    }
    if (t.status === "qc_passed") s.earned += Number(t.pieceRate ?? 0);
  }

  const q = (sp.q ?? "").trim();
  const qNorm = normalizeDigits(q).toLowerCase();
  const filtered = q
    ? allWorkers.filter((w) =>
        [w.name, w.phone ?? "", ROLE_BN[w.role] ?? w.role, ...w.skillTags]
          .join(" ")
          .toLowerCase()
          .includes(qNorm) ||
        normalizeDigits(w.phone ?? "").includes(qNorm),
      )
    : allWorkers;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const isOwner = session.role === "owner";

  const activeCount = allWorkers.filter((w) => w.isActive).length;

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("কারিগর ও কাজ")}
        title={t("সব কারিগর")}
        sub={t("মোট {total} জন কারিগর ({active} জন সক্রিয়)। নতুন কারিগর যোগ করুন, কার হাতে কত কাজ আছে দেখুন, মজুরির হিসাব খুলুন।", { total: digits(locale, allWorkers.length), active: digits(locale, activeCount) })}
        actions={
          <>
            {canManage && <Button asChild variant="outline">
              <Link href="/admin/workers/payroll">{t("কারিগরের মজুরি")}</Link>
            </Button>}
            <Button asChild variant="default">
              <Link href="/admin/tasks">{t("কাজ বণ্টন ও QC")}</Link>
            </Button>
          </>
        }
      />

      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{t(sp.error ?? sp.ok ?? "")}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        {/* worker table */}
        <Card>
          <CardHeader>
            <CardTitle>{t("কারিগর তালিকা")}</CardTitle>
            <CardDescription>
              {t(
                canManage
                  ? "নামে চাপ দিলে তাঁর কাজের ইতিহাস ও মজুরি দেখা যাবে।"
                  : "কার হাতে কত কাজ চলছে, এখানে দেখা যাবে।",
              )}
            </CardDescription>
            <LiveSearchInput
              value={q}
              params={{}}
              placeholder={t("নাম, ফোন নম্বর বা দক্ষতা দিয়ে খুঁজুন…")}
              className="mt-3"
            />
          </CardHeader>
          <CardContent>
            {rows.length === 0 ? (
              <Empty>
                {q
                  ? t("“{q}” দিয়ে কোনো কারিগর পাওয়া যায়নি। নাম বা ফোন নম্বর মিলিয়ে আবার খুঁজুন।", { q })
                  : t("এখনো কোনো কারিগর যোগ করা হয়নি। পাশের ফর্ম থেকে প্রথম কারিগর যোগ করুন।")}
              </Empty>
            ) : (
              <ul className="divide-y divide-ink/6">
                {rows.map((w) => {
                  const st = stats.get(w.id) ?? { open: 0, done: 0, earned: 0 };
                  const inner = (
                    <>
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-gold-light text-[17px] font-semibold text-gold-dark">
                        {w.name.charAt(0)}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2">
                          <span className="font-medium">{w.name}</span>
                          <Badge variant="outline">{t(ROLE_BN[w.role] ?? w.role)}</Badge>
                          {!w.isActive && <Badge variant="secondary">{t("নিষ্ক্রিয়")}</Badge>}
                        </span>
                        <span className="num mt-0.5 block text-[13.5px] text-stone">
                          {w.phone ? digits(locale, w.phone.replace("+88", "")) : t("ফোন নেই")}
                          {w.skillTags.length ? ` · ${w.skillTags.join(", ")}` : ""}
                        </span>
                        <span className="num mt-0.5 block text-[13.5px] text-ink-3">
                          {t("চলমান কাজ {open}টি · সম্পন্ন {done}টি", { open: digits(locale, st.open), done: digits(locale, st.done) })}
                          {canManage ? t(" · জমা মজুরি {amount}", { amount: money(locale, st.earned) }) : ""}
                        </span>
                      </span>
                    </>
                  );
                  return (
                    <li key={w.id} className="flex items-center gap-2">
                      {canManage ? (
                        <Link
                          href={`/admin/workers/${w.id}`}
                          className="tap-row min-w-0 flex-1 !border-b-0"
                        >
                          {inner}
                        </Link>
                      ) : (
                        <span className="tap-row min-w-0 flex-1 !border-b-0">{inner}</span>
                      )}
                      {canManage && (
                        <form action={toggleWorker} className="shrink-0">
                          <input type="hidden" name="id" value={w.id} />
                          <SubmitButton
                            size="sm"
                            variant={w.isActive ? "outline" : "secondary"}
                            pendingText="…"
                            aria-label={w.isActive ? t("{name}কে নিষ্ক্রিয় করুন", { name: w.name }) : t("{name}কে সক্রিয় করুন", { name: w.name })}
                          >
                            {w.isActive ? (
                              <>
                                <UserCheck className="size-3.5" /> {t("সক্রিয়")}
                              </>
                            ) : (
                              <>
                                <UserX className="size-3.5" /> {t("নিষ্ক্রিয়")}
                              </>
                            )}
                          </SubmitButton>
                        </form>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}

            <div className="-mx-5 mt-2">
              <Pagination
                page={safePage}
                totalPages={totalPages}
                basePath="/admin/workers"
                total={filtered.length}
                label={t("কারিগর")}
              />
            </div>
          </CardContent>
        </Card>

        {/* add new worker */}
        {canManage && <Card className="h-fit">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PlusCircle className="size-4 text-gold-dark" />
              {t("নতুন কারিগর যোগ করুন")}
            </CardTitle>
            <CardDescription>
              {t("নতুন কারিগর যোগ করলেই কাজ বণ্টন ও QC পেজে তাঁকে বেছে নেওয়া যাবে।")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form action={createWorker} className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="w-name">{t("কারিগরের নাম *")}</Label>
                <Input id="w-name" name="name" required placeholder={t("যেমন: সোহেল রানা")} />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="w-phone">{t("মোবাইল নম্বর")}</Label>
                <Input
                  id="w-phone"
                  name="phone"
                  inputMode="tel"
                  placeholder="01XXXXXXXXX"
                  className="num"
                />
              </div>

              {isOwner ? (
                <>
                  <div className="space-y-1.5">
                    <Label htmlFor="w-login-email">{t("লগইন ইমেইল (ঐচ্ছিক)")}</Label>
                    <Input id="w-login-email" name="login_email" type="email" autoComplete="off" className="num" />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="w-login-password">{t("লগইন পাসওয়ার্ড (ঐচ্ছিক)")}</Label>
                    <Input id="w-login-password" name="login_password" type="password" minLength={10} autoComplete="new-password" />
                    <p className="text-[13px] text-stone">{t("ফোন নম্বর ও অন্তত ১০ অক্ষরের পাসওয়ার্ড দিলে কারিগর নিজের কাজ দেখার লগইন পাবেন।")}</p>
                  </div>
                </>
              ) : (
                <p className="rounded-lg bg-paper px-3.5 py-2.5 text-[13.5px] text-ink-3">
                  {t("কারিগরের লগইন শুধু মালিক তৈরি করতে পারেন। আপনি প্রোফাইল যোগ করে দিন, মালিক পরে লগইন চালু করে দেবেন।")}
                </p>
              )}

              <div className="space-y-1.5">
                <Label>{t("কারিগরের ধরন *")}</Label>
                <Select name="role" defaultValue="stitching">
                  <SelectTrigger aria-label={t("কারিগরের ধরন")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cutting">{t("কাটার (কাটিং)")}</SelectItem>
                    <SelectItem value="stitching">{t("সেলাই কারিগর")}</SelectItem>
                    <SelectItem value="finishing">{t("ফিনিশার")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label>{t("মজুরির ধরন *")}</Label>
                <Select name="pay_type" defaultValue="piece_rate">
                  <SelectTrigger aria-label={t("মজুরির ধরন")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="piece_rate">{t("পিস-রেট (প্রতি কাজে)")}</SelectItem>
                    <SelectItem value="salary">{t("মাসিক বেতন")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="w-salary">{t("মাসিক বেতন (শুধু মাসিক বেতনের কারিগরের জন্য)")}</Label>
                <Input
                  id="w-salary"
                  name="monthly_salary"
                  inputMode="decimal"
                  placeholder={t("যেমন ১৮,০০০")}
                  className="num"
                />
              </div>

              <div className="space-y-1.5">
                <Label>{t("যোগদানের তারিখ (ঐচ্ছিক)")}</Label>
                <DateField name="joined_on" />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="w-skills">{t("দক্ষতা (কমা দিয়ে)")}</Label>
                <Input id="w-skills" name="skill_tags" placeholder={t("পাঞ্জাবি, শার্ট, কুর্তা")} />
              </div>

              <SubmitButton className="w-full" pendingText={t("যোগ হচ্ছে…")}>
                <HardHat className="size-4" />
                {t("কারিগর যোগ করুন")}
              </SubmitButton>
            </form>
          </CardContent>
        </Card>}
      </div>

      <p className="text-[13.5px] text-stone">
        {t("কারিগর কখনো কাস্টমারের ফোন নম্বর, ঠিকানা বা টাকার হিসাব দেখতে পারেন না — তাঁরা শুধু নিজের কাজ, মাপ ও ডিজাইন নোট দেখেন।")}
      </p>
    </div>
  );
}
