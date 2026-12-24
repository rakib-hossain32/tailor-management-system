import Link from "next/link";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import {
  ArrowRight,
  CalendarCheck,
  Check,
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
import { WovenDecor } from "@/components/public/WovenDecor";
import { asList, asRecord } from "@/components/public/home/content";

export async function generateMetadata() {
  return publicPageMetadata("contact");
}

/**
 * যোগাযোগ (v26) — one dense panel, like the v23 services strip:
 * ink address half + paper channels/hours half, equal height by
 * construction, padding proportional to the little content there
 * is. Every value is the owner's, from admin settings; unset
 * channels simply don't render. The old showroom/benefit content
 * sections duplicated exactly these settings as sparse giant
 * cards, so they no longer render here — settings are the single
 * source. Opening hours + quick information (v28) merge into ONE
 * compact equal-height panel below — hours from admin settings
 * only (the old CMS hours paragraph duplicated them as a sparse
 * giant card), quick info from its owner-edited CMS section as
 * tight check rows. Any other owner sections render compact.
 */
export default async function ContactPage() {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const snapshot = await getPublicSiteSnapshot(locale);
  const { shop } = snapshot;
  const page = snapshot.pages.contact;
  const hours = groupedHours(shop.hours, locale);
  const today = todayHoursLabel(shop.hours, locale);
  const restSections = (page?.sections ?? []).filter(
    (section) => section.kind !== "showroom" && section.kind !== "benefit",
  );
  // The seed CMS carried opening hours and quick information as two
  // sparse paragraph cards under the panel (v28 owner complaint).
  // Hours now come from admin settings alone; quick info keeps its
  // owner-edited text but renders inside the merged panel below.
  const isHoursNote = (section: (typeof restSections)[number]) =>
    section.kind === "paragraph" &&
    (/কর্মঘণ্টা|opening hours/i.test(section.label) ||
      /^(শনিবার|saturday)/i.test(section.heading.trim()));
  const quickInfo = restSections.find(
    (section) =>
      section.kind === "paragraph" &&
      (/দ্রুত তথ্য|quick information/i.test(section.label) ||
        /অ্যাপয়েন্টমেন্ট ও সেবা|appointments and services/i.test(section.heading)),
  );
  const extraSections = restSections.filter(
    (section) => section !== quickInfo && !isHoursNote(section),
  );
  const quickLines = [
    ...(quickInfo?.body ?? "").split("\n").map((line) => line.trim()).filter(Boolean),
    ...asList(asRecord(quickInfo?.data).features).filter(
      (item): item is string => typeof item === "string" && item.trim().length > 0,
    ),
  ];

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
      ? [{ label: locale === "bn" ? "হোয়াটসঅ্যাপ" : "WhatsApp", value: digits(locale, shop.whatsapp), href: `https://wa.me/${shop.whatsapp.replace(/\D/g, "")}`, icon: MessageCircle, numeric: true }]
      : []),
    ...(shop.email
      ? [{ label: t.contact.email, value: shop.email, href: `mailto:${shop.email}`, icon: Mail }]
      : []),
    ...(shop.facebookUrl
      ? [{ label: t.contact.facebook, value: shop.facebookUrl.replace(/^https?:\/\//, ""), href: shop.facebookUrl, icon: Globe }]
      : []),
  ];

  return (
    <section className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 sm:py-10">
      <SectionHead
        eyebrow={t.contact.eyebrow}
        title={page?.title || t.contact.title}
        sub={page?.intro || undefined}
      />

      <Reveal variant="rise">
        <div className="grid overflow-hidden rounded-3xl shadow-[0_24px_50px_-32px_rgba(15,26,44,0.5)] ring-1 ring-ink/10 lg:grid-cols-2">
          {/* ink half — address + today + actions */}
          <div className="hero-fabric relative flex flex-col overflow-hidden p-4 text-paper sm:p-5">
            <WovenDecor />
            <div className="relative flex flex-1 flex-col">
              <div className="smallcaps text-gold">{t.contact.shopAddress}</div>
              <h2 className="mt-1.5 text-[23px] font-semibold leading-tight">
                {shop.nameBn || shop.nameEn}
              </h2>
              {shop.address && (
                <address className="mt-2.5 flex gap-2 whitespace-pre-line text-[15.5px] not-italic leading-relaxed text-paper/85">
                  <MapPin className="mt-0.5 size-4.5 shrink-0 text-gold" />
                  {shop.address}
                </address>
              )}
              {today && (
                <p className="mt-3 inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[13.5px] text-paper/90">
                  <Clock3 className="size-3.5 text-gold" />
                  {today}
                </p>
              )}
              <div className="mt-auto flex flex-wrap gap-2.5 pb-2 pt-4">
                <Link
                  href="/book"
                  className="sheen press inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full bg-gold px-5 py-2 font-medium text-ink transition hover:bg-gold-light"
                >
                  <CalendarCheck className="size-4.5" />
                  {t.contact.bookAppointment}
                </Link>
                {shop.address && (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(shop.address)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="press sheen inline-flex min-h-11 items-center gap-2 whitespace-nowrap rounded-full border border-white/25 px-5 py-2 font-medium text-paper transition hover:border-gold/70"
                  >
                    <Navigation className="size-4.5 text-gold" />
                    {t.contact.viewOnMap}
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* paper half — channels + hours, compact rows */}
          <div className="flex flex-col bg-paper">
            {channels.length > 0 && (
              <div className="flex flex-1 flex-col divide-y divide-ink/8">
                {channels.map((channel) => (
                  <a
                    key={channel.label}
                    href={channel.href}
                    target={channel.href.startsWith("http") ? "_blank" : undefined}
                    rel={channel.href.startsWith("http") ? "noreferrer" : undefined}
                    className="press group flex min-h-[3rem] flex-1 items-center gap-3 px-4 py-2 transition-colors hover:bg-gold-light/25 sm:px-5"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-ink text-gold transition-transform duration-300 group-hover:scale-105">
                      <channel.icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="smallcaps block text-gold-dark">{channel.label}</span>
                      <span className={`block break-words text-[15.5px] font-medium leading-snug ${channel.numeric ? "num" : ""}`}>
                        {channel.value}
                      </span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-gold-dark transition-transform duration-300 group-hover:translate-x-1" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </Reveal>

      {(hours.length > 0 || quickInfo) && (
        <Reveal variant="rise" className="mt-4">
          <div
            className={`grid overflow-hidden rounded-3xl shadow-[0_24px_50px_-32px_rgba(15,26,44,0.5)] ring-1 ring-ink/10 ${
              hours.length > 0 && quickInfo ? "lg:grid-cols-2" : ""
            }`}
          >
            {hours.length > 0 && (
              <div className="hero-fabric relative overflow-hidden p-4 text-paper sm:p-5">
                <WovenDecor />
                <div className="relative">
                  <h2 className="flex items-center gap-2 text-[16px] font-semibold">
                    <Clock3 className="size-4.5 text-gold" />
                    {t.contact.openingHours}
                  </h2>
                  <dl className="mt-2 divide-y divide-dashed divide-white/15">
                    {hours.map((group) => (
                      <div
                        key={group.days}
                        className="flex items-baseline justify-between gap-3 py-1.5 text-[14.5px]"
                      >
                        <dt className="text-paper/75">{group.days}</dt>
                        <dd className={group.closed ? "font-medium text-gold" : "num font-medium"}>
                          {group.time}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            )}
            {quickInfo && (
              <div className="bg-paper p-4 sm:p-5">
                <div className="smallcaps text-gold-dark">
                  {quickInfo.label || (locale === "bn" ? "দ্রুত তথ্য" : "Quick Information")}
                </div>
                {quickInfo.heading && (
                  <h2 className="mt-1 text-[17px] font-semibold leading-snug tracking-tight">
                    {quickInfo.heading}
                  </h2>
                )}
                {quickLines.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {quickLines.map((line) => (
                      <li key={line} className="flex gap-2 text-[14.5px] leading-snug text-ink-3">
                        <Check className="mt-0.5 size-4 shrink-0 text-gold-dark" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </Reveal>
      )}

      {extraSections.length > 0 && (
        <div className="mt-4">
          <ContentSections sections={extraSections} compact />
        </div>
      )}
    </section>
  );
}
