import Link from "next/link";
import { redirect } from "next/navigation";
import { ClipboardList, Banknote, LogOut, Phone } from "lucide-react";
import { getStaffSession } from "@/lib/access";
import { logoutStaff } from "@/app/(public)/staff-login/actions";
import { Logo } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { digits, money } from "@/lib/i18n/format";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { DashboardLanguageSwitch, DashboardLocaleProvider } from "@/components/i18n/DashboardLocale";
import { WORKER_ROLE_BN } from "@/lib/worker-flow";
import { getShopProfile } from "@/server/services/shop-profile";
import { getWorkerIncome } from "@/server/services/worker-dashboard";
import { getWorkerById } from "@/server/queries/worker";

/**
 * Worker shell — phone/tablet-first, separate from the admin panel.
 * Header always shows who is logged in and their income (আজ / এ মাসে /
 * মোট জমা), so the worker never has to hunt for "আমার আয় কত".
 * Workers never see customer phone numbers, dues or others' payroll.
 */
export default async function WorkerLayout({ children }: { children: React.ReactNode }) {
  const session = await getStaffSession();
  if (!session || session.role !== "worker" || !session.workerId)
    redirect("/staff-login?next=/worker");

  const locale = await getLocale();
  const t = makeDt(locale);
  const [shop, me, income] = await Promise.all([
    getShopProfile(),
    getWorkerById(session.workerId),
    getWorkerIncome(session.workerId),
  ]);
  const tel = shop.phone.replace(/[^\d+]/g, "");

  return (
    <DashboardLocaleProvider locale={locale}>
    <div className="admin-shell min-h-screen bg-[#F4F0E8]">
      <header className="no-print sticky top-0 z-40 border-b border-ink/10 bg-[#fffdf9]/95 text-ink backdrop-blur">
        <div className="mx-auto max-w-[1100px] px-4 pt-3 pb-2.5">
          <div className="flex items-center gap-3">
            <Link href="/worker" className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-gold-light text-gold-dark ring-1 ring-gold/40">
                <Logo size={22} />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[19px] font-semibold text-ink">
                  {me?.name ?? session.name}
                </span>
                <span className="block truncate text-[12.5px] text-gold-dark">
                  {me ? t(WORKER_ROLE_BN[me.role] ?? me.role) : t("কারিগর")} · {shop.nameBn}
                </span>
              </span>
            </Link>

            <nav className="ml-auto flex shrink-0 items-center gap-1.5">
              <Link
                href="/worker"
                className="rounded-lg bg-ink px-3 py-2.5 text-[15px] font-medium text-white hover:bg-ink/90"
              >
                <ClipboardList className="mr-1.5 inline size-4.5 text-gold" />
                {t("কাজ")}
              </Link>
              <Link
                href="/worker/earnings"
                className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-ink-2 hover:bg-gold-light/70"
              >
                <Banknote className="mr-1.5 inline size-4.5 text-gold-dark" />
                {t("আয়")}
              </Link>
              {tel && (
                <a
                  href={`tel:${tel}`}
                  aria-label={t("দোকানে কল করুন")}
                  className="rounded-lg px-2.5 py-2.5 text-ink-2 hover:bg-gold-light/70"
                >
                  <Phone className="size-4.5 text-gold-dark" />
                </a>
              )}
              <DashboardLanguageSwitch />
              <form action={logoutStaff}>
                <Button
                  type="submit"
                  variant="ghost"
                  className="px-2.5 py-2.5 text-[15px] text-ink-2 hover:bg-gold-light/70 hover:text-ink"
                >
                  <LogOut className="size-4.5 text-gold-dark" />
                  <span className="hidden sm:inline">{t("লগআউট")}</span>
                </Button>
              </form>
            </nav>
          </div>

          {/* income strip — always visible, Bengali digits */}
          <dl className="kpi-grid mt-2.5 grid grid-cols-3 gap-2">
            {[
              { l: "আজ জমা", v: income.today },
              { l: "এ মাসে জমা", v: income.month },
              { l: "মোট জমা মজুরি", v: income.total },
            ].map((k) => (
              <div key={k.l} className="rounded-lg bg-white px-3 py-2 ring-1 ring-ink/10">
                <dt className="text-[11.5px] tracking-wide text-stone">{t(k.l)}</dt>
                <dd className="num text-[22px] leading-tight font-semibold text-ink">
                  {money(locale, k.v)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="ticks-h h-1.5 opacity-70" aria-hidden />
      </header>

      <main className="mx-auto max-w-[1100px] px-4 py-5">{children}</main>

      <footer className="no-print mt-6 border-t border-ink/10 bg-white/60 px-4 py-5 text-center text-[13.5px] text-stone">
        <p>{t("এখানে শুধু আপনার কাজ ও আপনার আয় দেখা যায় — কাস্টমারের ফোন, ঠিকানা বা টাকার তথ্য নয়।")}</p>
        {tel && (
          <p className="mt-1">
            {t("সমস্যা হলে দোকানে কল করুন")} ·{" "}
            <a href={`tel:${tel}`} className="num font-medium text-gold-dark">
              {digits(locale, shop.phone)}
            </a>
          </p>
        )}
      </footer>
    </div>
    </DashboardLocaleProvider>
  );
}
