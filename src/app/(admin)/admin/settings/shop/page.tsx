import { requireAdminPage } from "@/lib/page-auth";
import { getAdminSiteContent } from "@/server/cms/admin";
import { SettingsShell } from "@/components/admin/settings/SettingsShell";
import { ShopIdentitySection } from "@/components/admin/settings/ShopIdentitySection";

export const dynamic = "force-dynamic";

export default async function SettingsShopPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const actor = await requireAdminPage(true);
  const sp = await searchParams;
  const site = await getAdminSiteContent(actor);
  return (
    <SettingsShell slug="shop" ok={sp.ok} error={sp.error}>
      <ShopIdentitySection shop={site.shop} />
    </SettingsShell>
  );
}
