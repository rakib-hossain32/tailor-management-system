import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { requireAdminPage } from "@/lib/page-auth";
import { PageHead, Empty } from "@/components/admin/PageHead";
import { LiveSearchInput } from "@/components/admin/LiveFilters";
import { ProblemNoteCard } from "@/components/admin/ProblemNoteCard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits } from "@/lib/i18n/format";
import { countProblemNotes, listProblemNotes } from "@/server/services/worker-dashboard";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 10;

/**
 * কারিগরের সমস্যা — its own page (owner 2026-12-24), so even 100
 * workers reporting at once stays manageable: unresolved only,
 * latest first, 10 per page, search by worker / order / note text,
 * one tap to mark resolved. The tasks board keeps a compact strip
 * linking here.
 */
export default async function ProblemsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string; ok?: string; error?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const sp = await searchParams;
  const q = (sp.q ?? "")
    .trim()
    .replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d)));
  const page = Math.max(1, Number(sp.page ?? 1) || 1);

  const total = await countProblemNotes(q || undefined);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const notes = await listProblemNotes({
    limit: PAGE_SIZE,
    offset: (safePage - 1) * PAGE_SIZE,
    q: q || undefined,
  });

  const pageHref = (p: number) => {
    const params = new URLSearchParams({
      ...(q ? { q } : {}),
      ...(p > 1 ? { page: String(p) } : {}),
    }).toString();
    return params ? `/admin/problems?${params}` : "/admin/problems";
  };
  const returnPath = pageHref(safePage);

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("কারিগর ও কাজ")}
        title={t("কারিগরের সমস্যা")}
        sub={t(
          "কারিগররা কাজের সমস্যা জানালে এখানে জমা হয় — নতুনগুলো আগে। সমাধান হলে “সমাধান হয়েছে” চাপুন, তালিকা থেকে সরে যাবে। এখন সমাধান বাকি {n}টি।",
          { n: digits(locale, total) },
        )}
      />

      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{t(sp.error ?? sp.ok ?? "")}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardContent className="pt-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="w-full sm:w-[340px]">
              <LiveSearchInput
                param="q"
                value={sp.q ?? ""}
                params={{}}
                placeholder={t("কারিগর, অর্ডার নং বা সমস্যার লেখা খুঁজুন…")}
                className="h-10"
              />
            </div>
            {q && (
              <Button asChild type="button" variant="outline" className="h-10">
                <Link href="/admin/problems">{t("রিসেট")}</Link>
              </Button>
            )}
            <span className="ml-auto inline-flex items-center gap-1.5 text-[13.5px] text-stone">
              <AlertTriangle className="size-3.5 text-chalk" aria-hidden />
              {t("সমাধান বাকি {n}টি", { n: digits(locale, total) })}
            </span>
          </div>
        </CardContent>
      </Card>

      {notes.length === 0 ? (
        <Card>
          <Empty>
            {q
              ? t("এই খোঁজে কোনো সমস্যা পাওয়া যায়নি।")
              : t("এখনো কোনো কারিগর সমস্যা জানাননি — জানালে লেখাটা এখানেই দেখা যাবে।")}
          </Empty>
        </Card>
      ) : (
        <section
          className="rounded-lg border border-chalk/40 bg-chalk-light/40 p-4"
          aria-label={t("কারিগরের জানানো সমস্যা")}
        >
          <ul className="grid gap-2 md:grid-cols-2">
            {notes.map((n) => (
              <ProblemNoteCard key={n.id} note={n} returnPath={returnPath} />
            ))}
          </ul>
        </section>
      )}

      {pageCount > 1 && (
        <nav className="flex items-center justify-between gap-3" aria-label={t("পাতা")}>
          {safePage > 1 ? (
            <Button asChild variant="outline" className="h-11">
              <Link href={pageHref(safePage - 1)}>{t("← আগের পাতা")}</Link>
            </Button>
          ) : (
            <span />
          )}
          <span className="num text-[14px] text-stone">
            {t("পাতা {page} / {total}", {
              page: digits(locale, safePage),
              total: digits(locale, pageCount),
            })}
          </span>
          {safePage < pageCount ? (
            <Button asChild variant="outline" className="h-11">
              <Link href={pageHref(safePage + 1)}>{t("পরের পাতা →")}</Link>
            </Button>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}
