import { requireAdminPage } from "@/lib/page-auth";
import { listAllGarmentTypes } from "@/server/queries/settings";
import { SettingsShell } from "@/components/admin/settings/SettingsShell";
import { GarmentsSection } from "@/components/admin/settings/GarmentsSection";

export const dynamic = "force-dynamic";

export default async function SettingsGarmentsPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireAdminPage(true);
  const sp = await searchParams;
  const garmentRows = await listAllGarmentTypes();
  return (
    <SettingsShell slug="garments" ok={sp.ok} error={sp.error}>
      <GarmentsSection garmentRows={garmentRows} />
    </SettingsShell>
  );
}
