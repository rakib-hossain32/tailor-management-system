import { MobileActions } from "@/components/public/MobileActions";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { LocaleProvider } from "@/components/public/LocaleContext";
import { ShopProvider } from "@/components/ShopContext";
import { getLocale } from "@/lib/i18n/server";
import { getPublicSiteSnapshot } from "@/server/cms/service";

/**
 * Public / marketing site shell — fully separate from the admin layout.
 * Renders header, footer and the mobile call/book action bar exactly
 * once, in the visitor's chosen language (Bengali by default). Only
 * that language is rendered on the server and sent to the visitor.
 */
export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const { shop } = await getPublicSiteSnapshot(locale);
  return (
    <LocaleProvider locale={locale}>
      <ShopProvider shop={shop}>
        <div className="flex min-h-screen flex-col overflow-x-clip bg-paper">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <MobileActions />
        </div>
      </ShopProvider>
    </LocaleProvider>
  );
}
