import { requireAdminPage } from "@/lib/page-auth";
import { getAdminSiteContent } from "@/server/cms/admin";
import { getCustomization, renderSmsTemplate } from "@/server/services/customization";
import { getLocale } from "@/lib/i18n/server";
import { digits } from "@/lib/i18n/format";
import { SettingsShell } from "@/components/admin/settings/SettingsShell";
import { SmsSection } from "@/components/admin/settings/SmsSection";

export const dynamic = "force-dynamic";

export default async function SettingsSmsPage({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string }> }) {
  const actor = await requireAdminPage(true);
  const sp = await searchParams;
  const locale = await getLocale();
  const [site, customization] = await Promise.all([getAdminSiteContent(actor), getCustomization()]);
  const smsPreview = renderSmsTemplate(customization.smsTemplates.orderConfirmed, {
    name: locale === "en" ? "Rahim Uddin" : "রাহিম উদ্দিন",
    order: "TP-2612-0001",
    due: digits(locale, "500"),
    date: locale === "en" ? "31 December 2026" : "৩১ ডিসেম্বর ২০২৬",
    shop: locale === "en" ? site.shop?.nameEn || site.shop?.nameBn || "Rahman Tailors" : site.shop?.nameBn || "রহমান টেইলার্স",
  });
  return (
    <SettingsShell slug="sms" ok={sp.ok} error={sp.error}>
      <SmsSection customization={customization} smsPreview={smsPreview} />
    </SettingsShell>
  );
}
