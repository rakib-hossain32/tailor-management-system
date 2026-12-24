import { requireAdminPage } from "@/lib/page-auth";
import { getAdminSiteContent } from "@/server/cms/admin";
import { ContentManager } from "@/components/admin/ContentManager";
import { PageHead } from "@/components/admin/PageHead";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";

export default async function ContentPage() {
  const actor = await requireAdminPage(true);
  const t = makeDt(await getLocale());
  const state = await getAdminSiteContent(actor);
  return <div className="space-y-6"><PageHead eyebrow={t("দোকান ব্যবস্থাপনা")} title={t("ওয়েবসাইটের লেখা-ছবি")} sub={t("পাবলিক ওয়েবসাইটে যা দেখা যায় — পেজের লেখা, সার্ভিসের বিবরণ আর ছবি এখান থেকে বদলান। দোকানের নাম, সময় ও রং বদলাতে দোকানের সেটিংসে যান।")} /><ContentManager initial={state} /></div>;
}
