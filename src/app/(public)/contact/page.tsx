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
 * যোগাযোগ (v20) — every value is the owner's, from admin settings.
 * Compact channel rows (no giant number cards), address panel and
 * opening hours beside it. Unset channels simply don't render.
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

      <div className="mb-12 grid gap-4 lg:grid-cols-[1.05fr_.95fr]">
        <Reveal variant="slide-left" className="h-full">
          <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-ink p-5 text-paper sm:p-7">
            <div
              className="pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-gold/15 blur-3xl"
              aria-hidden
            />
            <div className="relative">
              <div className="smallcaps text-gold">{t.contact.shopAddress}</div>
              <h2 className="mt-2 text-[25px] font-semibold leading-tight">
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
                  className="sheen press inline-flex min-h-12 items-center gap-2 rounded-full bg-gold px-6 py-2.5 font-medium text-ink transition hover:bg-gold-light"
                >
                  <CalendarCheck className="size-4.5" />
                  {t.contact.bookAppointment}
                </Link>
                {shop.address && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="press sheen inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-6 py-2.5 font-medium text-paper transition hover:border-gold/70"
                  >
                    <Navigation className="size-4.5 text-gold" />
                    {t.contact.viewOnMap}
                  </a>
                )}
              </div>
            </div>
          </div>
        </Reveal>

        <div className="grid content-start gap-4">
          {channels.length > 0 && (
            <Reveal variant="rise">
              <div className="luxe divide-y divide-ink/8 overflow-hidden">
                {channels.map((channel) => (
                  <a
                    key={channel.label}
                    href={channel.href}
                    target={channel.href.startsWith("http") ? "_blank" : undefined}
                    rel={channel.href.startsWith("http") ? "noreferrer" : undefined}
                    className="press group flex min-h-[4.25rem] items-center gap-3.5 px-4 py-3 transition-colors hover:bg-gold-light/25 sm:px-5"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-ink text-gold transition-transform duration-300 group-hover:scale-105">
                      <channel.icon className="size-4.5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="smallcaps block text-gold-dark">{channel.label}</span>
                      <span className={`block break-words text-[16.5px] font-medium leading-snug ${channel.numeric ? "num" : ""}`}>
                        {channel.value}
                      </span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-gold-dark transition-transform duration-300 group-hover:translate-x-1" />
                  </a>
                ))}
              </div>
            </Reveal>
          )}
          {hours.length > 0 && (
            <Reveal variant="rise" index={2}>
              <div className="luxe p-4 sm:p-5">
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
