import Link from "next/link";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
  ArrowRight,
  CalendarCheck,
  Clock3,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  PhoneCall,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { publicPageMetadata } from "@/lib/public-page";
import { digits } from "@/lib/i18n/format";
import { SectionHead } from "@/components/public/PublicPage";
import { ContentSections } from "@/components/public/ContentSections";
import { Reveal } from "@/components/public/motion/Reveal";
import { groupedHours, todayHoursLabel } from "@/components/public/hours";

export async function generateMetadata() {
  return publicPageMetadata("contact");
}

/**
 * যোগাযোগ — every value (address, phone, email, WhatsApp, Facebook,
 * opening hours) is the owner's, from admin settings. Channels are big
 * tappable cards; hours sit beside the address where visitors look.
 */
export default async function ContactPage() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const snapshot = await getPublicSiteSnapshot(locale);
  const { shop } = snapshot;
  const page = snapshot.pages.contact;
  const hours = groupedHours(shop.hours, locale);
  const today = todayHoursLabel(shop.hours, locale);

  const channels: {
    label: string;
    value: string;
    href: string;
    icon: LucideIcon;
    numeric?: boolean;
  }[] = [
    ...(shop.phone
      ? [{ label: t.contact.callUs, value: digits(locale, shop.phone), href: `tel:${shop.phone}`, icon: PhoneCall, numeric: true }]
      : []),
    ...(shop.whatsapp
      ? [{ label: "WhatsApp", value: digits(locale, shop.whatsapp), href: `https://wa.me/${shop.whatsapp.replace(/\D/g, "")}`, icon: MessageCircle, numeric: true }]
      : []),
    ...(shop.email
      ? [{ label: t.contact.email, value: shop.email, href: `mailto:${shop.email}`, icon: Mail }]
      : []),
    ...(shop.facebookUrl
      ? [{ label: t.contact.facebook, value: shop.facebookUrl.replace(/^https?:\/\//, ""), href: shop.facebookUrl, icon: Globe }]
      : []),
  ];

  return (
    <section className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6 sm:py-16">
      <SectionHead
        eyebrow={t.contact.eyebrow}
        title={page?.title || t.contact.title}
        sub={page?.intro || undefined}
      />

      <div className="mb-12 grid gap-5 lg:grid-cols-[1.05fr_.95fr]">
        <Reveal variant="slide-left" className="h-full">
          <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-ink p-6 text-paper sm:p-8">
            <div
              className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-gold/15 blur-3xl"
              aria-hidden
            />
            <div className="relative">
              <div className="smallcaps text-gold">{t.contact.shopAddress}</div>
              <h2 className="mt-2 text-[28px] font-semibold leading-tight">
                {shop.nameBn || shop.nameEn}
              </h2>
              {shop.address && (
                <address className="mt-4 flex gap-2.5 whitespace-pre-line text-[16.5px] not-italic leading-relaxed text-paper/85">
                  <MapPin className="mt-1 size-5 shrink-0 text-gold" />
                  {shop.address}
                </address>
              )}
              {today && (
                <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm text-paper/90">
                  <Clock3 className="size-4 text-gold" />
                  {today}
                </p>
              )}
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/book"
                  className="inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-6 py-2.5 font-medium text-ink transition hover:bg-gold-light"
                >
                  <CalendarCheck className="size-4.5" />
                  {t.contact.bookAppointment}
                </Link>
                {shop.address && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-6 py-2.5 font-medium text-paper transition hover:border-gold/70"
                  >
                    <Navigation className="size-4.5 text-gold" />
                    {t.contact.viewOnMap}
                  </a>
                )}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="grid gap-5">
          {channels.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              {channels.map((channel, index) => (
                <Reveal key={channel.label} variant="rise" index={index} className="h-full">
                  <a
                    href={channel.href}
                    target={channel.href.startsWith("http") ? "_blank" : undefined}
                    rel={channel.href.startsWith("http") ? "noreferrer" : undefined}
                    className="lift group flex h-full min-w-0 flex-col rounded-3xl border border-ink/10 bg-[#fffdf9] p-5"
                  >
                    <span className="flex size-11 items-center justify-center rounded-2xl bg-ink text-gold">
                      <channel.icon className="size-5" />
                    </span>
                    <span className="smallcaps mt-4 text-gold-dark">{channel.label}</span>
                    <span
                      className={`mt-1.5 flex items-center gap-1.5 break-all text-[18px] font-medium leading-snug ${channel.numeric ? "num" : ""}`}
                    >
                      {channel.value}
                      <ArrowRight className="size-4 shrink-0 text-gold-dark transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </a>
                </Reveal>
              ))}
            </div>
          )}
          {hours.length > 0 && (
            <Reveal variant="rise" index={2}>
              <div className="rounded-3xl border border-ink/10 bg-[#fffdf9] p-5 sm:p-6">
                <h2 className="flex items-center gap-2.5 text-[19px] font-semibold">
                  <Clock3 className="size-5 text-gold-dark" />
                  {t.contact.openingHours}
                </h2>
                <dl className="mt-4 divide-y divide-ink/8">
                  {hours.map((group) => (
                    <div key={group.days} className="flex justify-between gap-4 py-2.5 text-[15px]">
                      <dt className="text-ink-3">{group.days}</dt>
                      <dd className={group.closed ? "font-medium text-chalk" : "num font-medium"}>
                        {group.time}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
          )}
        </div>
      </div>

      {page?.sections.length ? <ContentSections sections={page.sections} /> : null}
    </section>
  );
}
