import { requireAdminPage } from "@/lib/page-auth";
import { getCustomization } from "@/server/services/customization";
import { SettingsShell } from "@/components/admin/settings/SettingsShell";
import { LookSection } from "@/components/admin/settings/LookSection";

export const dynamic = "force-dynamic";

export default async function SettingsLookPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireAdminPage(true);
  const sp = await searchParams;
  const customization = await getCustomization();
  return (
    <SettingsShell slug="look" ok={sp.ok} error={sp.error}>
      <LookSection customization={customization} />
    </SettingsShell>
  );
}
