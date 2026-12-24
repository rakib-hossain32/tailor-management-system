import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCustomerSummary } from "@/server/queries/customers";
import {
  listActiveGarmentTypes,
  listMeasurementProfilesForCustomer,
  listMeasurementSetsForProfiles,
} from "@/server/queries/measurements";
import { FlowSteps } from "@/components/admin/FlowSteps";
import { MeasurementStep } from "@/components/admin/MeasurementStep";
import type { LatestSet } from "@/components/MeasurementForm";
import type { MeasurementSchema, StyleSchema } from "@/lib/measurements";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits } from "@/lib/i18n/format";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const t = makeDt(await getLocale());
  return { title: t("নতুন অর্ডার — ধাপ ২: মাপ") };
}

/**
 * Step 2 of the guided order chain — মাপ. Arrives automatically
 * from step 1 (booking / search / scan / walk-in) and from the
 * appointments "কাস্টমার খাতায় নিন" button. Reusing the previous
 * measurement or saving a new version both move automatically
 * to step 3, the order page, prefilled.
 */
export default async function MeasurementStepPage({
  searchParams,
}: {
  searchParams: Promise<{ customer?: string; profile?: string; garment?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const t = makeDt(locale);
  const sp = await searchParams;
  if (!sp.customer || !/^[a-f\d-]{36}$/i.test(sp.customer)) redirect("/admin/start");
  const customerId = sp.customer;

  const customer = await getCustomerSummary(customerId);
  if (!customer) notFound();

  const profileRows = await listMeasurementProfilesForCustomer(customerId);
  if (profileRows.length === 0) notFound();

  const garmentRows = await listActiveGarmentTypes();

  const sets = await listMeasurementSetsForProfiles(profileRows.map((p) => p.id));

  const latest: Record<string, LatestSet | undefined> = {};
  for (const s of sets) {
    latest[`${s.profileId}|${s.garmentTypeId}`] = {
      id: s.id,
      version: s.version,
      values: (s.values ?? {}) as Record<string, number>,
      styles: (s.styles ?? {}) as Record<string, string>,
      measuredAt: s.measuredAt.toISOString(),
      source: s.source,
      verified: s.verified,
    };
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/admin/start" className="chalk-link text-[14.5px] text-gold-dark">
          {t("← কাস্টমার বদলান")}
        </Link>
        <span className="smallcaps text-stone">{t("নতুন অর্ডার")}</span>
      </div>

      <header>
        <h1 className="text-3xl sm:text-4xl">{t("{name} — মাপ", { name: customer.name })}</h1>
        <p className="mt-1 text-[15px] text-ink-3">
          <span className="num">{digits(locale, customer.phone.replace("+88", ""))}</span> ·{" "}
          {t("পোশাক বাছুন, আগের মাপ থাকলে ব্যবহার করুন অথবা নতুন মাপ নিন।")}
        </p>
      </header>

      <FlowSteps current={2} />

      <MeasurementStep
        customerId={customerId}
        profiles={profileRows.map((p) => ({
          id: p.id,
          displayName: p.displayName,
          relation: p.relation,
          birthDate: p.birthDate,
          bodyNotes: p.bodyNotes,
        }))}
        garments={garmentRows.map((g) => ({
          id: g.id,
          code: g.code,
          nameBn: g.nameBn,
          category: g.category,
          schema: g.measurementSchema as unknown as MeasurementSchema,
          styleSchema: (g.styleSchema ?? { options: [] }) as unknown as StyleSchema,
          defaultDeliveryDays: g.defaultDeliveryDays,
          basePrice: Number(g.basePrice),
        }))}
        latest={latest}
        initialProfileId={sp.profile}
        initialGarmentId={sp.garment}
      />
    </div>
  );
}
