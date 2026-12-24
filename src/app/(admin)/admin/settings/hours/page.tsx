import { requireAdminPage } from "@/lib/page-auth";
import { getAdminSiteContent } from "@/server/cms/admin";
import { SettingsShell } from "@/components/admin/settings/SettingsShell";
import { ShopHoursSection } from "@/components/admin/settings/ShopHoursSection";

export const dynamic = "force-dynamic";

export default async function SettingsHoursPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const actor = await requireAdminPage(true);
  const sp = await searchParams;
  const site = await getAdminSiteContent(actor);
  return (
    <SettingsShell slug="hours" ok={sp.ok} error={sp.error}>
      <ShopHoursSection hours={site.hours} />
    </SettingsShell>
  );
}
