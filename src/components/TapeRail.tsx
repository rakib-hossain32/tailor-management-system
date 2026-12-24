"use client";

import { SubmitButton } from "@/components/admin/SubmitButton";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Kanban,
  PlusCircle,
  AlertTriangle,
  Scissors,
  Users,
  UserPlus,
  Ruler,
  CalendarClock,
  Wallet,
  Receipt,
  Package,
  BarChart3,
  HardHat,
  Banknote,
  MessageSquare,
  Settings,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  Database,
  ChevronDown,
} from "lucide-react";
import { BrandMark } from "./ShopBrand";
import { SETTINGS_MENU } from "./admin/settings/menu";
import { digits } from "@/lib/i18n/format";
import { DashboardLanguageSwitch, useDashboardLocale, useDt } from "@/components/i18n/DashboardLocale";
import type { NavBadges } from "@/server/services/nav-badges";
import { Button } from "@/components/ui/button";
import { logoutStaff } from "@/app/(public)/staff-login/actions";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  /** Attention count key — a pill renders when the count is > 0. */
  badge?: keyof NavBadges;
  badgeTone?: "gold" | "red" | "soft";
  /** Second attention pill (unresolved worker problems on tasks). */
  badge2?: keyof NavBadges;
  /** Expandable sub-menu (Settings): each child is its own page. */
  children?: NavItem[];
  /** Rendered indented under a parent in the mobile drawer. */
  indent?: boolean;
}

function BadgePill({ value, tone = "soft", active = false }: { value: number; tone?: "gold" | "red" | "soft"; active?: boolean }) {
  const locale = useDashboardLocale();
  if (!value) return null;
  const cls =
    tone === "red"
      ? "bg-chalk text-white"
      : tone === "gold"
        ? "bg-gold text-ink"
        : active
          ? "bg-white/20 text-white"
          : "bg-ink/8 text-ink-2";
  return (
    <span className={`num ml-auto inline-flex min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${cls}`}>
      {digits(locale, value)}
    </span>
  );
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

/**
 * Sidebar information architecture — every route lives under exactly
 * one heading, ordered by the shop's daily workflow:
 * sell → serve the customer → get the work made → count the money →
 * run the shop. The dashboard stands alone above the groups.
 */
const TOP_ITEMS: NavItem[] = [
  { href: "/admin", label: "আজকের কাজ", icon: LayoutDashboard },
];

const GROUPS: NavGroup[] = [
  {
    title: "বিক্রি ও অর্ডার",
    items: [
      { href: "/admin/orders", label: "সব অর্ডার", icon: ClipboardList, badge: "orders", badgeTone: "soft" },
      { href: "/admin/start", label: "নতুন অর্ডার নিন", icon: PlusCircle },
      { href: "/admin/orders/board", label: "অর্ডার কোন ধাপে", icon: Kanban },
      { href: "/admin/orders/overdue", label: "দেরি হওয়া অর্ডার", icon: AlertTriangle, badge: "overdue", badgeTone: "red" },
    ],
  },
  {
    title: "কাস্টমার সেবা",
    items: [
      { href: "/admin/customers", label: "সব কাস্টমার", icon: Users },
      { href: "/admin/customers/new", label: "নতুন কাস্টমার যোগ", icon: UserPlus },
      { href: "/admin/measurements", label: "সবার মাপের খাতা", icon: Ruler },
      { href: "/admin/appointments", label: "কাস্টমার বুকিং", icon: CalendarClock, badge: "appointments", badgeTone: "gold" },
    ],
  },
  {
    title: "কারিগর ও কাজ",
    items: [
      { href: "/admin/tasks", label: "কাজ বণ্টন ও QC", icon: Scissors, badge: "tasks", badgeTone: "soft" },
      { href: "/admin/problems", label: "কারিগরের সমস্যা", icon: AlertTriangle, badge: "problems", badgeTone: "red" },
      { href: "/admin/workers", label: "সব কারিগর", icon: HardHat },
      { href: "/admin/workers/payroll", label: "কারিগরের মজুরি", icon: Banknote },
    ],
  },
  {
    title: "হিসাব-নিকাশ",
    items: [
      { href: "/admin/payments", label: "টাকা ও বকেয়া", icon: Wallet },
      { href: "/admin/expenses", label: "দোকানের খরচ", icon: Receipt },
      { href: "/admin/inventory", label: "কাপড়ের মজুত", icon: Package },
      { href: "/admin/reports", label: "আয়-খরচের রিপোর্ট", icon: BarChart3 },
    ],
  },
  {
    title: "দোকান ব্যবস্থাপনা",
    items: [
      { href: "/admin/manage", label: "মূল তথ্য বদলান", icon: Database },
      { href: "/admin/notifications", label: "কাস্টমারকে SMS", icon: MessageSquare },
      // ওয়েবসাইটের লেখা-ছবি lives only inside the Settings sub-menu
      // (owner 2026-12-24: it appeared twice — main route + settings).
      { href: "/admin/settings", label: "দোকানের সেটিংস", icon: Settings, children: SETTINGS_MENU.map((m) => ({ href: m.href, label: m.label, icon: m.icon })) },
    ],
  },
];

function RailLink({ item, pathname, collapsed, badges }: { item: NavItem; pathname: string; collapsed: boolean; badges?: NavBadges }) {
  const t = useDt();
  const active = isActive(pathname, item.href);
  const inSection = item.children?.some((c) => isActive(pathname, c.href)) ?? false;
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const open = userOpen ?? (inSection || active);
  if (item.children && !collapsed) {
    const Icon = item.icon;
    return (
      <div>
        <button
          type="button"
          onClick={() => setUserOpen(!open)}
          aria-expanded={open}
          className={`group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-[14px] leading-snug transition-colors ${
            inSection || active ? "bg-gold-light/80 font-medium text-ink" : "text-ink-2 hover:bg-gold-light/70 hover:text-ink"
          }`}
        >
          <Icon className="size-4 shrink-0 text-gold-dark" />
          <span className="flex-1 truncate">{t(item.label)}</span>
          <ChevronDown className={`size-4 shrink-0 text-stone transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
        </button>
        {open && (
          <div className="mb-1 ml-[1.35rem] space-y-0.5 border-l border-dashed border-gold/50 pl-2 pt-1">
            <Link href={item.href} className={`block rounded-lg px-2.5 py-1.5 text-[13.5px] ${pathname === item.href ? "bg-ink font-medium text-white" : "text-ink-2 hover:bg-gold-light/70 hover:text-ink"}`}>
              {t("সব সেটিংস")}
            </Link>
            {item.children.map((child) => {
              const childActive = isActive(pathname, child.href);
              const ChildIcon = child.icon;
              return (
                <Link key={child.href} href={child.href} aria-current={childActive ? "page" : undefined}
                  className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13.5px] ${childActive ? "bg-ink font-medium text-white" : "text-ink-2 hover:bg-gold-light/70 hover:text-ink"}`}>
                  <ChildIcon className={`size-3.5 shrink-0 ${childActive ? "text-gold" : "text-gold-dark/70"}`} />
                  <span className="truncate">{t(child.label)}</span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    );
  }
  const Icon = item.icon;
  const badgeValue = item.badge ? (badges?.[item.badge] ?? 0) : 0;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={collapsed ? t(item.label) : undefined}
      className={`group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] leading-snug transition-colors ${
        collapsed ? "justify-center px-0" : ""
      } ${
        active
          ? "bg-ink font-medium text-white shadow-sm"
          : "text-ink-2 hover:bg-gold-light/70 hover:text-ink"
      }`}
    >
      <Icon className={`size-4 shrink-0 ${active ? "text-gold" : "text-gold-dark/70 group-hover:text-gold-dark"}`} />
      {!collapsed && <span className="truncate">{t(item.label)}</span>}
      {!collapsed && <BadgePill value={badgeValue} tone={item.badgeTone} active={active} />}
      {!collapsed && item.badge2 && <BadgePill value={badges?.[item.badge2] ?? 0} tone="red" active={active} />}
      {collapsed && badgeValue > 0 && (
        <span className={`absolute right-1 top-1 size-2 rounded-full ${item.badgeTone === "red" ? "bg-chalk" : "bg-gold"}`} aria-hidden />
      )}
    </Link>
  );
}

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  // The guided chain: step 3 lives at /admin/orders/new but belongs
  // to the "নতুন অর্ডার শুরু" entry.
  if (href === "/admin/start")
    return pathname.startsWith("/admin/start") || pathname === "/admin/orders/new";
  if (href === "/admin/orders") return pathname === "/admin/orders";
  if (href === "/admin/customers") return pathname === "/admin/customers";
  if (href === "/admin/workers") return pathname === "/admin/workers";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function TapeRail({ defaultCollapsed = false, badges, shopName = "রহমান টেইলার্স", logoUrl = null }: { defaultCollapsed?: boolean; badges?: NavBadges; shopName?: string; logoUrl?: string | null }) {
  const t = useDt();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  // Desktop sidebar collapse — icon-only rail. The initial state comes
  // from the server (cookie), toggles are mirrored onto
  // <body data-admin-sidebar> so the content area's left padding
  // (globals.css .admin-main) follows the rail's width, and saved back
  // to the cookie for the next visit.
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  // Shared with the public header: a dead logo URL falls back to the
  // built-in mark instead of a broken icon + wrapping alt text (v34).
  const brandMark = (size: number) => <BrandMark logoUrl={logoUrl} name={shopName} size={size} />;
  useEffect(() => {
    document.body.dataset.adminSidebar = collapsed ? "collapsed" : "expanded";
    document.cookie = `admin-sidebar=${collapsed ? "collapsed" : "expanded"}; path=/; max-age=31536000; samesite=lax`;
  }, [collapsed]);

  return (
    <>
      {/* Desktop Executive Sidebar — collapsible to an icon rail */}
      <aside
        className={`dash-sidebar no-print fixed inset-y-0 left-0 z-40 hidden h-dvh flex-col text-ink select-none transition-[width] duration-250 lg:flex ${
          collapsed ? "w-[4.5rem]" : "w-64"
        }`}
      >
        {/* Top Brand Header + collapse toggle (pinned) */}
        <div className="shrink-0">
          <div className={`flex items-center gap-3 border-b border-ink/8 py-3.5 ${collapsed ? "justify-center px-2" : "px-5"}`}>
            <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gold-light text-gold-dark ring-1 ring-gold/40">
              {brandMark(24)}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate font-display text-[16.5px] text-ink">{shopName}</div>
                <div className="smallcaps text-[9.5px] text-gold-dark">TailorPro · {t("অ্যাডমিন")}</div>
              </div>
            )}
            {!collapsed && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setCollapsed(true)}
                className="size-8 shrink-0 text-ink-3 hover:bg-ink/5 hover:text-ink"
                aria-label={t("সাইডবার ছোট করুন")}
                title={t("সাইডবার ছোট করুন")}
              >
                <PanelLeftClose className="size-4" />
              </Button>
            )}
          </div>
          {collapsed && (
            <div className="flex justify-center border-b border-ink/8 py-2">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setCollapsed(false)}
                className="size-8 text-ink-3 hover:bg-ink/5 hover:text-ink"
                aria-label={t("সাইডবার বড় করুন")}
                title={t("সাইডবার বড় করুন")}
              >
                <PanelLeftOpen className="size-4" />
              </Button>
            </div>
          )}

        </div>

        {/* Navigation — dashboard standalone, then grouped sections.
            This area scrolls on its own: with ~19 links the lower
            items must always be reachable, whatever the screen
            height, while header and footer stay pinned. */}
        <nav className="light-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 py-2" aria-label={t("অ্যাডমিন নেভিগেশন")}>
            <div className="mb-2 space-y-0.5">
              {TOP_ITEMS.map((item) => (
                <RailLink key={item.href} item={item} pathname={pathname} collapsed={collapsed} badges={badges} />
              ))}
            </div>
            {GROUPS.map((group) => (
              <div key={t(group.title)} className="mb-2 last:mb-0">
                {!collapsed && (
                  <div className="smallcaps px-3 pt-2 pb-1 text-[9.5px] tracking-widest text-stone">
                    {t(group.title)}
                  </div>
                )}
                {collapsed && <div className="mx-2.5 border-t border-ink/8 pt-1.5" aria-hidden />}
                <div className="space-y-0.5">
                  {group.items.map((item) => (
                    <RailLink key={item.href} item={item} pathname={pathname} collapsed={collapsed} badges={badges} />
                  ))}
                </div>
              </div>
            ))}
        </nav>

        {/* Footer — pinned, always reachable (settings + logout) */}
        <div className="shrink-0 border-t border-ink/8 bg-[#faf6ee] px-4 py-2.5">
          {collapsed ? (
            <form action={logoutStaff} className="flex justify-center">
              <SubmitButton
               
                variant="ghost"
                size="icon"
                className="size-8 text-ink-2 hover:bg-ink/5 hover:text-gold-dark"
                aria-label={t("লগআউট")}
                title={t("লগআউট")}
              >
                <LogOut className="size-4" />
              </SubmitButton>
            </form>
          ) : (
            <>
            <div className="mb-2 flex justify-center"><DashboardLanguageSwitch /></div>
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <Link
                href="/admin/settings"
                className="inline-flex items-center gap-1.5 text-ink-2 transition-colors hover:text-gold-dark"
              >
                <Settings className="size-3.5 text-gold-dark" />
                {t("সেটিংস")}
              </Link>
              <form action={logoutStaff}>
                <SubmitButton
                 
                  variant="ghost"
                  size="sm"
                  className="h-auto gap-1.5 px-1.5 py-1 text-[12.5px] text-ink-2 hover:bg-ink/5 hover:text-gold-dark"
                >
                  <LogOut className="size-3.5" />
                  {t("লগআউট")}
                </SubmitButton>
              </form>
            </div>
            </>
          )}
        </div>
      </aside>

      {/* Mobile / Tablet Top Header — no horizontal scrollbar */}
      <div className="no-print sticky top-0 z-40 border-b border-ink/10 bg-[#fffdf9]/95 text-ink backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3">
          <Link href="/admin" className="flex items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gold-light text-gold-dark ring-1 ring-gold/40">
              {brandMark(20)}
            </div>
            <div className="hidden leading-tight min-[430px]:block">
              <span className="block font-display text-[15.5px] text-ink">{shopName}</span>
              <span className="smallcaps block text-[9px] text-gold-dark">{t("অ্যাডমিন প্যানেল")}</span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <DashboardLanguageSwitch />
            <Button asChild variant="gold" size="sm">
              <Link href="/admin/start">+ {t("অর্ডার")}</Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMobileOpen(true)}
              className="border-ink/20 bg-white text-ink hover:bg-gold-light/60"
              aria-label={t("নেভিগেশন মেনু খুলুন")}
            >
              <Menu className="size-4" />
              {t("মেনু")}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Slide-Over Navigation Drawer */}
      <Dialog open={mobileOpen} onOpenChange={setMobileOpen}>
        <DialogContent className="flex max-h-[92dvh] w-[92vw] max-w-sm flex-col overflow-hidden border-ink/10 bg-[#fffdf9] p-0 text-ink">
          <div className="flex shrink-0 items-center gap-2.5 border-b border-ink/8 px-5 py-4 pr-14">
            <span className="flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gold-light text-gold-dark">
              {brandMark(20)}
            </span>
            <DialogTitle className="truncate font-display text-lg text-ink">
              {shopName} · {t("মেনু")}
            </DialogTitle>
            {/* close (single cross) is rendered by DialogContent */}
          </div>

          <div className="light-scroll min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4">
            <div className="grid grid-cols-1 gap-1">
              {TOP_ITEMS.map((item) => {
                const active = isActive(pathname, item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-md py-2 text-[14.5px] ${item.indent ? "pl-9 pr-3 text-[13.5px]" : "px-3"} ${
                      active ? "bg-ink font-medium text-white" : "text-ink-2 hover:bg-gold-light/70"
                    }`}
                  >
                    <Icon className={`size-4 ${active ? "text-gold" : "text-gold-dark"}`} />
                    <span>{t(item.label)}</span>
                    <BadgePill value={item.badge ? (badges?.[item.badge] ?? 0) : 0} tone={item.badgeTone} active={active} />
                    {item.badge2 && <BadgePill value={badges?.[item.badge2] ?? 0} tone="red" active={active} />}
                  </Link>
                );
              })}
            </div>
            {GROUPS.map((group) => (
              <div key={t(group.title)}>
                <div className="smallcaps px-2.5 pb-1.5 text-[10px] text-gold-dark">
                  {t(group.title)}
                </div>
                <div className="grid grid-cols-1 gap-1">
                  {group.items.flatMap((item) =>
                    item.children
                      ? [
                          item,
                          ...item.children.map((c) => ({ ...c, indent: true })),
                        ]
                      : [item],
                  ).map((item) => {
                    const active = isActive(pathname, item.href);
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`flex items-center gap-3 rounded-md py-2 text-[14.5px] ${item.indent ? "pl-9 pr-3 text-[13.5px]" : "px-3"} ${
                          active
                            ? "bg-ink font-medium text-white"
                            : "text-ink-2 hover:bg-gold-light/70"
                        }`}
                      >
                        <Icon className={`size-4 ${active ? "text-gold" : "text-gold-dark"}`} />
                        <span>{t(item.label)}</span>
                        <BadgePill value={item.badge ? (badges?.[item.badge] ?? 0) : 0} tone={item.badgeTone} active={active} />
                        {item.badge2 && <BadgePill value={badges?.[item.badge2] ?? 0} tone="red" active={active} />}
                    {item.badge2 && <BadgePill value={badges?.[item.badge2] ?? 0} tone="red" active={active} />}
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}

            <div className="flex items-center justify-between border-t border-ink/8 pt-3 text-[13.5px]">
              <Link
                href="/worker"
                onClick={() => setMobileOpen(false)}
                className="text-gold-dark hover:underline"
              >
                {t("কারিগর ভিউ →")}
              </Link>
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="text-ink-2 hover:underline"
              >
                {t("পাবলিক ওয়েবসাইট ↗")}
              </Link>
            </div>
          </div>

          {/* Pinned drawer footer — settings + logout always reachable */}
          <div className="flex shrink-0 items-center justify-between border-t border-ink/8 bg-[#faf6ee] px-5 py-3 text-[14px]">
            <Link
              href="/admin/settings"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 text-ink-2 hover:text-gold-dark"
            >
              <Settings className="size-4 text-gold-dark" />
              {t("সেটিংস")}
            </Link>
            <form action={logoutStaff}>
              <SubmitButton
               
                variant="ghost"
                size="sm"
                className="h-auto gap-1.5 px-1.5 py-1 text-[14px] text-ink-2 hover:bg-ink/5 hover:text-gold-dark"
              >
                <LogOut className="size-4" />
                {t("লগআউট")}
              </SubmitButton>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
