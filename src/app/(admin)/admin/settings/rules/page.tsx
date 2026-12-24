import { requireAdminPage } from "@/lib/page-auth";
import { getCustomization } from "@/server/services/customization";
import { SettingsShell } from "@/components/admin/settings/SettingsShell";
import { RulesSection } from "@/components/admin/settings/RulesSection";

export const dynamic = "force-dynamic";

export default async function SettingsRulesPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  await requireAdminPage(true);
  const sp = await searchParams;
  const customization = await getCustomization();
  return (
    <SettingsShell slug="rules" ok={sp.ok} error={sp.error}>
      <RulesSection customization={customization} />
    </SettingsShell>
  );
}
