import { Skeleton } from "@/components/ui/skeleton";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { Card, CardContent } from "@/components/ui/card";

/**
 * Shared loading skeletons for the admin panel. Every admin route has
 * a loading.tsx that renders one of these, shaped like the page it
 * precedes, so navigation never shows a blank or jumping page —
 * especially on the shop phone/tablet where data can take a moment.
 * The sidebar (layout) stays interactive while these show.
 */

function HeadSkeleton({ action = true }: { action?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4" aria-hidden>
      <div className="space-y-2">
        <Skeleton className="h-3 w-28" />
        <Skeleton className="h-9 w-60 max-w-[70vw]" />
        <Skeleton className="h-4 w-80 max-w-[85vw]" />
      </div>
      {action && <Skeleton className="h-11 w-40" />}
    </div>
  );
}

function StatCardsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i}>
          <CardContent className="space-y-2 pt-5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-3.5 w-32 max-w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function RowsSkeleton({ rows = 8 }: { rows?: number }) {
  return (
    <Card aria-hidden>
      <CardContent className="pt-5">
        <div className="space-y-1">
          {Array.from({ length: rows }).map((_, i) => (
            <div
              key={i}
              className="flex items-center gap-3 border-b border-ink/6 py-3 last:border-0"
            >
              <Skeleton className="size-10 shrink-0 rounded-full" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <Skeleton className="h-4 w-44 max-w-[60%]" />
                <Skeleton className="h-3.5 w-28 max-w-[45%]" />
              </div>
              <Skeleton className="hidden h-6 w-20 shrink-0 rounded-full sm:block" />
              <Skeleton className="h-5 w-16 shrink-0" />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function FilterBarSkeleton() {
  return (
    <Card aria-hidden>
      <CardContent className="flex flex-wrap gap-3 pt-5">
        <Skeleton className="h-11 min-w-52 flex-1" />
        <Skeleton className="h-11 w-40" />
        <Skeleton className="h-11 w-32" />
      </CardContent>
    </Card>
  );
}

/** List pages: heading + search/filter bar + rows (orders, customers…). */
export async function ListPageSkeleton({ stats = false }: { stats?: boolean }) {
  const t = makeDt(await getLocale());
  return (
    <div className="space-y-5" role="status" aria-label={t("লোড হচ্ছে")}>
      <HeadSkeleton />
      {stats && <StatCardsSkeleton />}
      <FilterBarSkeleton />
      <RowsSkeleton />
    </div>
  );
}

/** Dashboard / reports: heading + stat cards + two panels. */
export async function DashboardSkeleton() {
  const t = makeDt(await getLocale());
  return (
    <div className="space-y-5" role="status" aria-label={t("লোড হচ্ছে")}>
      <HeadSkeleton />
      <StatCardsSkeleton />
      <div className="grid gap-5 lg:grid-cols-2">
        <RowsSkeleton rows={5} />
        <RowsSkeleton rows={5} />
      </div>
    </div>
  );
}

/** Form pages: heading + grouped fields card. */
export async function FormPageSkeleton() {
  const t = makeDt(await getLocale());
  return (
    <div className="space-y-5" role="status" aria-label={t("লোড হচ্ছে")}>
      <HeadSkeleton action={false} />
      <Card aria-hidden>
        <CardContent className="space-y-4 pt-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-11 w-full" />
            </div>
          ))}
          <Skeleton className="h-11 w-44" />
        </CardContent>
      </Card>
    </div>
  );
}

/** Detail pages (order/customer/worker profile): heading + summary + panels. */
export async function DetailPageSkeleton() {
  const t = makeDt(await getLocale());
  return (
    <div className="space-y-5" role="status" aria-label={t("লোড হচ্ছে")}>
      <HeadSkeleton />
      <StatCardsSkeleton />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <RowsSkeleton rows={6} />
        <RowsSkeleton rows={4} />
      </div>
    </div>
  );
}

/** Board pages (kanban / tasks): heading + columns of cards.
    On phone the columns stack, exactly like the real board. */
export async function BoardPageSkeleton() {
  const t = makeDt(await getLocale());
  return (
    <div className="space-y-5" role="status" aria-label={t("লোড হচ্ছে")}>
      <HeadSkeleton />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" aria-hidden>
        {Array.from({ length: 4 }).map((_, col) => (
          <div key={col} className="space-y-3">
            <Skeleton className="h-5 w-32" />
            {Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="space-y-2 pt-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3.5 w-1/2" />
                  <Skeleton className="h-9 w-full" />
                </CardContent>
              </Card>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Settings / manage: heading + grouped setting cards. */
export async function SettingsPageSkeleton() {
  const t = makeDt(await getLocale());
  return (
    <div className="space-y-5" role="status" aria-label={t("লোড হচ্ছে")}>
      <HeadSkeleton action={false} />
      <div className="grid gap-5 lg:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} aria-hidden>
            <CardContent className="space-y-4 pt-6">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-36" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
