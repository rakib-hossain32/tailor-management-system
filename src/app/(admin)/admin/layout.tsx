import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { TapeRail } from "@/components/TapeRail";
import { isAdminRole } from "@/lib/auth";
import { getStaffSession } from "@/lib/access";
import { getNavBadges } from "@/server/services/nav-badges";
import { getShopProfile } from "@/server/services/shop-profile";
import { getCustomization } from "@/server/services/customization";
import { getLocale } from "@/lib/i18n/server";
import { DashboardLocaleProvider } from "@/components/i18n/DashboardLocale";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return { title: locale === "en" ? "Admin Panel" : "অ্যাডমিন প্যানেল" };
}

/**
 * Admin shell — visually separate from the public site:
 *  - its own warm stone canvas (no public radial gradient)
 *  - navy + gold rail on the left, white ledger cards on top
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession();
  if (!session || !isAdminRole(session.role)) redirect("/staff-login?next=/admin");
  // Sidebar collapse choice persists in a cookie so the very first paint
  // already has the right rail width and content padding.
  const sidebarCollapsed = (await cookies()).get("admin-sidebar")?.value === "collapsed";
  const locale = await getLocale();
  const [badges, shop, customization] = await Promise.all([
    getNavBadges(),
    getShopProfile(),
    getCustomization(),
  ]);

  return (
    <DashboardLocaleProvider locale={locale}>
    <div className="admin-shell min-h-screen overflow-x-clip bg-[#F4F0E8]">
      <TapeRail defaultCollapsed={sidebarCollapsed} badges={badges} shopName={shop.nameBn} logoUrl={customization.logoUrl || null} />
      <main className={`admin-main min-w-0 ${sidebarCollapsed ? "lg:pl-[4.5rem]" : "lg:pl-64"}`}>
        <div className="mx-auto max-w-[1440px] px-3 py-5 sm:px-5 lg:px-7 lg:py-7">
          {children}
        </div>
      </main>
    </div>
    </DashboardLocaleProvider>
  );
}
