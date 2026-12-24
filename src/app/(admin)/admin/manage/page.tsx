import { requireAdminPage } from "@/lib/page-auth";
import { listPeopleForManage } from "@/server/queries/people";
import { dhakaDate } from "@/lib/appointments";
import { opsResource } from "@/server/services/ops-registry";
import { ManageResources } from "@/components/admin/ManageResources";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";

export const dynamic = "force-dynamic";
export async function generateMetadata() {
  const t = makeDt(await getLocale());
  return { title: t("তথ্য ব্যবস্থাপনা") };
}

export default async function ManagePage({ searchParams }: { searchParams: Promise<{ resource?: string; page?: string; q?: string }> }) {
  const actor = await requireAdminPage(true);
  const query = await searchParams;
  const available = actor.role === "owner" ? ["users", "workers", "garments", "fabrics", "expenses", "appointments"] : ["workers", "garments", "fabrics", "expenses", "appointments"];
  const resource = available.includes(query.resource ?? "") ? query.resource! : "workers";
  const currentPage = Number(query.page ?? 1), q = query.q ?? "";
  const [result, identities] = await Promise.all([
    opsResource(resource).list(actor, { page: currentPage, limit: 50, q }),
    listPeopleForManage(),
  ]);
  return <ManageResources key={resource + ":" + currentPage + ":" + q} resource={resource} available={available} initialRows={JSON.parse(JSON.stringify(result.rows))} total={result.total} page={result.page} limit={result.limit} query={q} people={identities} today={dhakaDate()} isOwner={actor.role === "owner"} />;
}
