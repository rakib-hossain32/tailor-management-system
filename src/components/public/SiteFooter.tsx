"use client";

import Link from "next/link";
import { Clock3, Mail, MapPin, PhoneCall } from "lucide-react";
import { useShop } from "@/components/ShopContext";
import { ShopLogo } from "@/components/ShopBrand";
import { groupedHours } from "./hours";
import { useDictionary, useLocale } from "./LocaleContext";
import { digits } from "@/lib/i18n/format";

const LINK_HREFS = ["/services", "/gallery", "/about", "/contact", "/how-it-works"];
const CUSTOMER_HREFS = ["/track", "/book", "/login", "/terms", "/privacy"];

/**
 * Footer — every fact here is the owner's own: name, tagline, address,
 * phone, email, social links and opening hours all come from admin
 * settings, so editing them there changes the footer exactly. No
 * appointment button: the call-to-action above the footer owns that job.
 */
export function SiteFooter() {
  const shop = useShop();
  const locale = useLocale();
  const t = useDictionary();
  const hours = groupedHours(shop.hours, locale);
  const name = locale === "en" ? shop.nameEn || shop.nameBn : shop.nameBn || shop.nameEn;
  const subName = locale === "en" ? shop.nameBn : shop.nameEn;
  const linkLabels = [t.nav.services, t.nav.gallery, t.nav.about, t.nav.contact, t.nav.howItWorks];
  const customerLabels = [t.footer.orderTracking, t.nav.appointment, t.nav.customerPortal, t.footer.terms, t.footer.privacy];
  const links = LINK_HREFS.map((href, i) => [href, linkLabels[i]] as [string, string]);
  const customer = CUSTOMER_HREFS.map((href, i) => [href, customerLabels[i]] as [string, string]);
  const socials: [string, string][] = [
    ...(shop.facebookUrl ? [[t.footer.facebook, shop.facebookUrl] as [string, string]] : []),
    ...(shop.whatsapp
      ? [[t.footer.whatsapp, `https://wa.me/${shop.whatsapp.replace(/\D/g, "")}`] as [string, string]]
      : []),
    ...(shop.email ? [[t.footer.email, `mailto:${shop.email}`] as [string, string]] : []),
  ];

  return (
    <footer className="no-print hero-fabric relative overflow-hidden text-paper">
      <div className="pointer-events-none absolute inset-x-0 top-0" aria-hidden>
        <div className="border-t-2 border-dashed border-gold/50" />
        <span className="absolute -top-[5px] left-1/2 size-2.5 -translate-x-1/2 rotate-45 rounded-[2px] bg-gold shadow-[0_0_14px_rgba(232,200,119,0.9)]" />
      </div>
      {/* giant chalk-outline shop name along the bottom edge */}
      <div
        className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[19vw] font-bold leading-none tracking-tight text-transparent lg:text-[190px]"
        style={{ WebkitTextStroke: "1px rgba(248,245,239,0.10)" }}
        aria-hidden
      >
        {name}
      </div>
      <div
        className="pointer-events-none absolute -top-40 right-0 size-96 rounded-full bg-gold/10 blur-3xl"
        aria-hidden
      />
      <div className="relative mx-auto max-w-[1280px] px-4 pb-24 pt-14 sm:px-6 sm:pb-28 sm:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_1.6fr_1.15fr] lg:gap-14">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/5 text-gold shadow-[0_16px_36px_-18px_rgba(0,0,0,0.7)] ring-1 ring-gold/40 backdrop-blur">
                <ShopLogo size={30} />
              </span>
              <div className="min-w-0">
                <div className="truncate font-display text-[24px] font-semibold leading-tight">
                  {name}
                </div>
                {subName && (
                  <div className="smallcaps text-[10px] text-gold">
                    {subName}
                    {shop.foundedYear ? (
                      <>
                        {" · "}
                        <span className="num">{digits(locale, shop.foundedYear)}</span>
                      </>
                    ) : (
                      ""
                    )}
                  </div>
                )}
              </div>
            </div>
            {shop.tagline && (
              <p className="mt-5 max-w-sm whitespace-pre-line text-[15px] leading-relaxed text-paper/75">
                {shop.tagline}
              </p>
            )}
            {socials.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {socials.map(([label, href]) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noreferrer" : undefined}
                    className="press sheen rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-paper/85 backdrop-blur transition hover:-translate-y-0.5 hover:border-gold/60 hover:text-white"
                  >
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-8">
            {(
              [
                [t.footer.infoAndServices, links],
                [t.footer.customerService, customer],
              ] as [string, [string, string][]][]
            ).map(([title, entries]) => (
              <nav key={title} aria-label={title}>
                <h2 className="smallcaps mb-4 flex items-center gap-2.5 text-gold">
                  <span className="h-px w-6 bg-gold/70" aria-hidden />
                  {title}
                </h2>
                <ul className="space-y-2.5">
                  {entries.map(([href, label]) => (
                    <li key={href}>
                      <Link
                        href={href}
                        className="group inline-flex items-center gap-2 text-[14.5px] leading-relaxed text-paper/80 transition hover:translate-x-1 hover:text-white"
                      >
                        <span className="h-px w-0 bg-gold transition-all duration-300 group-hover:w-4" aria-hidden />
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-[0_24px_50px_-30px_rgba(0,0,0,0.8)] backdrop-blur sm:p-6">
            <h2 className="smallcaps mb-4 flex items-center gap-2.5 text-gold">
              <span className="h-px w-6 bg-gold/70" aria-hidden />
              {t.footer.contactAndHours}
            </h2>
            <ul className="space-y-3 text-[14.5px] leading-relaxed text-paper/80">
              {shop.address && (
                <li className="flex gap-2.5">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
                  <address className="whitespace-pre-line not-italic">
                    {shop.address}
                  </address>
                </li>
              )}
              {shop.phone && (
                <li>
                  <a
                    href={`tel:${shop.phone}`}
                    className="num flex items-center gap-2.5 text-gold transition hover:text-gold-light"
                  >
                    <PhoneCall className="size-4 shrink-0" />
                    {digits(locale, shop.phone)}
                  </a>
                </li>
              )}
              {shop.email && (
                <li>
                  <a
                    href={`mailto:${shop.email}`}
                    className="flex items-center gap-2.5 break-all transition hover:text-white"
                  >
                    <Mail className="size-4 shrink-0 text-gold" />
                    {shop.email}
                  </a>
                </li>
              )}
            </ul>
            {hours.length > 0 && (
              <div className="mt-5 border-t border-white/10 pt-4">
                <div className="mb-2 flex items-center gap-2 text-sm text-paper/70">
                  <Clock3 className="size-4 text-gold" />
                  {t.footer.openingHours}
                </div>
                <dl className="space-y-1.5 text-[13.5px]">
                  {hours.map((group) => (
                    <div key={group.days} className="flex justify-between gap-4">
                      <dt className="text-paper/65">{group.days}</dt>
                      <dd className={group.closed ? "text-chalk-light" : "num text-paper/90"}>
                        {group.time}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="relative border-t border-dashed border-white/15 px-4 py-5 text-center text-xs text-paper/60">
        © <span className="num">{digits(locale, new Date().getFullYear())}</span>{" "}
        {name}
        <Link href="/staff-login" className="ml-5 text-gold transition hover:text-gold-light">
          {t.footer.staffLogin}
        </Link>
      </div>
    </footer>
  );
}
