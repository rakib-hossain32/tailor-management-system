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
import { bnNumber } from "@/lib/format";

const LINKS: [string, string][] = [
  ["/", "হোম"],
  ["/services", "সার্ভিস ও মূল্য"],
  ["/how-it-works", "কীভাবে কাজ করে"],
  ["/gallery", "গ্যালারি"],
  ["/about", "আমাদের সম্পর্কে"],
  ["/contact", "যোগাযোগ"],
];

/**
 * Public header — quiet luxury: a slim ink strip carrying the owner's
 * own address / today's hours / phone (all edited in admin settings),
 * then a glass masthead that firms up on scroll. Phone-first: track +
 * menu stay one thumb away; booking lives in the mobile action bar.
 */
export function SiteHeader() {
  const shop = useShop();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const name = shop.nameBn || shop.nameEn;
  const today = todayHoursLabel(shop.hours);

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
              <span className="num hidden sm:inline">{bnNumber(shop.phone)}</span>
              <span className="sm:hidden">কল করুন</span>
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
              {shop.nameEn && (
                <span className="smallcaps hidden truncate text-[9px] text-gold-dark sm:block">
                  {shop.nameEn}
                  {shop.foundedYear ? (
                    <>
                      {" · "}
                      <span className="num">{bnNumber(shop.foundedYear)}</span>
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
            aria-label="প্রধান মেনু"
          >
            {LINKS.map(([href, label]) => (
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

          <div className="ml-auto hidden shrink-0 gap-2 sm:flex lg:ml-0">
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/track">
                <SearchCheck className="size-4 text-gold-dark" />
                ট্র্যাক
              </Link>
            </Button>
            <Button asChild variant="gold" className="rounded-full px-5">
              <Link href="/book">
                <CalendarCheck className="size-4" />
                বুকিং
              </Link>
            </Button>
          </div>
          <div className="ml-auto flex shrink-0 gap-2 sm:hidden">
            <Button asChild variant="outline" size="sm" className="rounded-full">
              <Link href="/track">ট্র্যাক</Link>
            </Button>
            <Button
              size="sm"
              className="rounded-full"
              onClick={() => setOpen(true)}
              aria-label="মেনু খুলুন"
            >
              <Menu className="size-4" />
              মেনু
            </Button>
          </div>
          <Button
            variant="outline"
            className="hidden shrink-0 rounded-full sm:inline-flex lg:hidden"
            onClick={() => setOpen(true)}
            aria-label="মেনু খুলুন"
          >
            <Menu className="size-4" />
          </Button>
        </div>
      </header>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92vh] w-[92vw] max-w-sm overflow-y-auto border-gold/30 bg-ink text-paper">
          <DialogTitle className="flex items-center gap-3">
            <ShopLogo size={28} />
            <span className="min-w-0 truncate">{name}</span>
          </DialogTitle>
          <DialogDescription className="text-paper/70">
            পাতা ও কাস্টমার পরিষেবা
          </DialogDescription>
          <nav className="grid gap-1">
            {LINKS.map(([href, label]) => (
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
                অ্যাপয়েন্টমেন্ট নিন
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/login" onClick={() => setOpen(false)}>
                <UserCheck className="size-4" />
                কাস্টমার পোর্টাল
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
              {bnNumber(shop.phone)}
            </a>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
