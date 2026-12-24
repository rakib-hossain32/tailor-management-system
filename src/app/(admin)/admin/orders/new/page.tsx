import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { garmentTypes, settings, tasks, workers } from "@/db/schema";
import { NewOrderForm } from "@/components/NewOrderForm";
import { FlowSteps } from "@/components/admin/FlowSteps";
import { getCustomization } from "@/server/services/customization";

export const dynamic = "force-dynamic";

export const metadata = { title: "নতুন অর্ডার" };

export default async function NewOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ customer?: string; profile?: string; garment?: string }>;
}) {
  await requireAdminPage();
  const sp = await searchParams;

  const [garments, workerRows, openTasks, policyRow, customization] = await Promise.all([
    db
      .select()
      .from(garmentTypes)
      .where(eq(garmentTypes.isActive, true))
      .orderBy(asc(garmentTypes.sortOrder)),
    db
      .select()
      .from(workers)
      .where(eq(workers.isActive, true))
      .orderBy(asc(workers.name)),
    db
      .select({ workerId: tasks.workerId })
      .from(tasks)
      .where(inArray(tasks.status, ["assigned", "in_progress", "rework"])),
    db.select().from(settings).where(eq(settings.key, "assignment_policy")).limit(1),
    getCustomization(),
  ]);

  const loadByWorker = new Map<string, number>();
  for (const t of openTasks) {
    if (t.workerId) loadByWorker.set(t.workerId, (loadByWorker.get(t.workerId) ?? 0) + 1);
  }

  const savedMode = ((policyRow[0]?.value as { mode?: string } | undefined)?.mode ?? "auto") as
    | "auto"
    | "manual"
    | "unassigned";

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        {sp.customer ? (
          <Link
            href={`/admin/start/measurement?customer=${sp.customer}`}
            className="chalk-link text-[14.5px] text-gold-dark"
          >
            ← মাপের ধাপে ফিরুন
          </Link>
        ) : (
          <Link href="/admin/start" className="chalk-link text-[14.5px] text-gold-dark">
            ← কাস্টমার ধাপ থেকে শুরু করুন
          </Link>
        )}
        <span className="smallcaps text-stone">নতুন অর্ডার</span>
      </div>

      <header>
        <h1 className="text-3xl sm:text-4xl">অর্ডার নিশ্চিত করুন</h1>
        <p className="mt-1 max-w-2xl text-[15px] text-ink-3">
          পোশাক, দাম, অগ্রিম আর ডেলিভারির তারিখ মিলিয়ে নিন। মাপ ছাড়া কোনো পোশাকের অর্ডার নিশ্চিত
          করা যাবে না — নিশ্চিত হলেই কাজ ও QC-র পেজ খুলবে।
        </p>
      </header>

      <FlowSteps current={3} />

      <NewOrderForm
        garments={garments.map((g) => ({
          id: g.id,
          nameBn: g.nameBn,
          basePrice: Number(g.basePrice),
          defaultDeliveryDays: g.defaultDeliveryDays,
          fabricEstimate: g.defaultFabricEstimate ? Number(g.defaultFabricEstimate) : null,
        }))}
        workers={workerRows.map((w) => ({
          id: w.id,
          name: w.name,
          role: w.role,
          activeLoad: loadByWorker.get(w.id) ?? 0,
        }))}
        defaultAssignmentMode={savedMode}
        initialCustomerId={sp.customer}
        initialProfileId={sp.profile}
        initialGarmentId={sp.garment}
        shopDefaultDeliveryDays={customization.defaultDeliveryDays}
        trialDaysBefore={customization.trialDaysBefore}
      />
    </div>
  );
}
