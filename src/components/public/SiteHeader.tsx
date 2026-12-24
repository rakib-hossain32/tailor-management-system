"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  PhoneCall,
  CalendarCheck,
  SearchCheck,
  Menu,
  MapPin,
  Clock3,
  UserCheck,
} from "lucide-react";
import { useShop } from "@/components/ShopContext";
import { ShopLogo } from "@/components/ShopBrand";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { todayHoursLabel } from "./hours";
import { useDictionary, useLocale } from "./LocaleContext";
import { LanguageSwitch } from "./LanguageSwitch";
import { digits } from "@/lib/i18n/format";

const HREFS = ["/", "/services", "/how-it-works", "/gallery", "/about", "/contact"];

/**
 * Public header (v20) — slim ink strip with the owner's address /
 * today's hours / phone (admin settings), then a glass masthead that
 * firms up on scroll. The language pill lives in the masthead's
 * right-hand cluster at exactly the same height as ট্র্যাক and menu;
 * on phone the cluster is [বাংলা|EN] [ট্র্যাক] [☰], all h-10.
 */
export function SiteHeader() {
  const shop = useShop();
  const locale = useLocale();
  const t = useDictionary();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const name =
    locale === "en" ? shop.nameEn || shop.nameBn : shop.nameBn || shop.nameEn;
  const subName = locale === "en" ? shop.nameBn : shop.nameEn;
  const labels = [t.nav.home, t.nav.services, t.nav.howItWorks, t.nav.gallery, t.nav.about, t.nav.contact];
  const links = HREFS.map((href, index) => [href, labels[index]] as const);
  const today = todayHoursLabel(shop.hours, locale);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="no-print bg-ink text-paper">
        <div className="mx-auto flex max-w-[1280px] items-center gap-5 overflow-hidden px-4 py-2 text-[12px] sm:px-6">
          <span className="min-w-0 truncate text-gold">
            {shop.tagline || name}
          </span>
          {shop.address && (
            <span className="hidden min-w-0 items-center gap-1.5 truncate text-paper/70 md:inline-flex">
              <MapPin className="size-3.5 shrink-0" />
              {shop.address.replace(/\n/g, ", ")}
            </span>
          )}
          {today && (
            <span className="ml-auto hidden shrink-0 items-center gap-1.5 text-paper/70 sm:inline-flex">
              <Clock3 className="size-3.5 text-gold" />
              {today}
            </span>
          )}
          {shop.phone && (
            <a
              href={`tel:${shop.phone}`}
              className={`flex shrink-0 items-center gap-1.5 text-gold transition hover:text-gold-light ${today ? "" : "ml-auto"}`}
            >
              <PhoneCall className="size-3.5" />
              <span className="num hidden sm:inline">{digits(locale, shop.phone)}</span>
              <span className="sm:hidden">{t.nav.callNow}</span>
            </a>
          )}
        </div>
      </div>

      <header
        className={`no-print sticky top-0 z-40 border-b backdrop-blur-xl transition-all duration-300 ${
          scrolled
            ? "border-ink/10 bg-paper/90 shadow-[0_12px_32px_-20px_rgba(15,26,44,0.45)]"
            : "border-transparent bg-paper/70"
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1280px] items-center gap-2 px-4 transition-all duration-300 sm:gap-4 sm:px-6 ${
            scrolled ? "py-2.5" : "py-3.5"
          }`}
        >
          <Link href="/" className="flex min-w-0 shrink items-center gap-2.5 sm:gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink text-gold ring-1 ring-gold/40">
              <ShopLogo size={25} />
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-display text-[17px] font-semibold tracking-tight sm:text-[20px]">
                {name}
              </span>
              {subName && (
                <span className="smallcaps hidden truncate text-[9px] text-gold-dark sm:block">
                  {subName}
                  {shop.foundedYear ? (
                    <>
                      {" · "}
                      <span className="num">{digits(locale, shop.foundedYear)}</span>
                    </>
                  ) : (
                    ""
                  )}
                </span>
              )}
            </span>
          </Link>

          <nav
            className="mx-auto hidden items-center gap-6 text-[15px] lg:flex"
            aria-label={t.nav.mainMenu}
          >
            {links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                data-active={pathname === href}
                className={`nav-link whitespace-nowrap py-1 transition-colors ${
                  pathname === href
                    ? "font-medium text-ink"
                    : "text-ink-3 hover:text-ink"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>

          {/* Right-hand cluster (v20): language pill sits here — never
              orphaned at the top — and every button shares one height
              (h-11 tablet/desktop, h-10 phone) so nothing looks off. */}
          <div className="ml-auto hidden shrink-0 items-center gap-2 sm:flex lg:ml-0">
            <Button asChild variant="outline" className="press h-11 rounded-full px-4">
              <Link href="/track">
                <SearchCheck className="size-4 text-gold-dark" />
                {t.nav.track}
              </Link>
            </Button>
            <Button asChild variant="gold" className="sheen press h-11 rounded-full px-5">
              <Link href="/book">
                <CalendarCheck className="size-4" />
                {t.nav.booking}
              </Link>
            </Button>
            <LanguageSwitch />
            <Button
              variant="outline"
              className="press h-11 w-11 shrink-0 rounded-full p-0 lg:hidden"
              onClick={() => setOpen(true)}
              aria-label={t.nav.openMenu}
            >
              <Menu className="size-5" />
            </Button>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:hidden">
            <LanguageSwitch compact />
            <Button asChild variant="outline" className="press h-10 rounded-full px-3.5 text-[13.5px]">
              <Link href="/track">{t.nav.track}</Link>
            </Button>
            <Button
              className="press h-10 w-10 shrink-0 rounded-full p-0"
              onClick={() => setOpen(true)}
              aria-label={t.nav.openMenu}
            >
              <Menu className="size-5" />
            </Button>
          </div>
        </div>
      </header>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] w-[92vw] max-w-sm overflow-y-auto border-gold/30 bg-ink text-paper">
          <DialogTitle className="flex items-center gap-3">
            <ShopLogo size={28} />
            <span className="min-w-0 truncate">{name}</span>
          </DialogTitle>
          <DialogDescription className="text-paper/70">
            {t.nav.pagesAndServices}
          </DialogDescription>
          <nav className="grid gap-1">
            {links.map(([href, label]) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`rounded-lg px-3 py-2.5 transition ${
                  pathname === href ? "bg-gold text-ink" : "hover:bg-white/10"
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="grid gap-2 border-t border-white/10 pt-4">
            <Button asChild variant="gold" className="rounded-full">
              <Link href="/book" onClick={() => setOpen(false)}>
                <CalendarCheck className="size-4" />
                {t.nav.bookAppointment}
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/login" onClick={() => setOpen(false)}>
                <UserCheck className="size-4" />
                {t.nav.customerPortal}
              </Link>
            </Button>
          </div>
          {shop.address && (
            <p className="whitespace-pre-line text-sm text-paper/75">
              {shop.address}
            </p>
          )}
          {today && <p className="text-sm text-paper/75">{today}</p>}
          {shop.phone && (
            <a href={`tel:${shop.phone}`} className="num text-gold">
              {digits(locale, shop.phone)}
            </a>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
