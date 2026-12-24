import { requireAdminPage } from "@/lib/page-auth";
import { listAllUsers, listWorkerStageAverageRates } from "@/server/queries/settings";
import { SettingsShell } from "@/components/admin/settings/SettingsShell";
import { UsersAndWagesSection } from "@/components/admin/settings/UsersAndWagesSection";

export const dynamic = "force-dynamic";

export default async function SettingsUsersPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireAdminPage(true);
  const sp = await searchParams;
  const [userRows, wageRows] = await Promise.all([listAllUsers(), listWorkerStageAverageRates()]);
  return (
    <SettingsShell slug="users" ok={sp.ok} error={sp.error}>
      <UsersAndWagesSection userRows={userRows} wageRows={wageRows} />
    </SettingsShell>
  );
}
