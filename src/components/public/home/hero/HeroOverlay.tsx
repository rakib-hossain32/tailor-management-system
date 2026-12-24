import Link from "next/link";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { digits } from "@/lib/i18n/format";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { asText } from "../content";

/**
 * Copy woven INTO the chalk-and-thread scene (v21): centred over the
 * chalked garment like lettering on the tailor's table — never a
 * side column beside a picture (owner's hard rule). A measuring
 * tape runs along the bottom edge of the fabric; the proof strip,
 * when it stands (no stats band below), sits on the tape's line.
 */
export async function HeroOverlay({
  label,
  heading,
  body,
  promises,
}: {
  label?: string;
  heading: string;
  body?: string;
  promises: Array<Record<string, unknown>>;
}) {
  const locale = await getLocale();
  const t = getDictionary(locale);
  const tapeMarks = [34, 36, 38, 40, 42, 44, 46];
  return (
    <div className="relative flex flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-[880px] flex-1 flex-col items-center justify-start px-4 pb-36 pt-12 text-center sm:px-6 sm:pt-20 lg:pt-24">
        <div className="hero-rise flex items-center gap-3" style={{ animationDelay: "0.15s" }}>
          <span className="h-px w-10 bg-gold/80" aria-hidden />
          <span className="text-[12.5px] font-semibold uppercase tracking-[0.24em] text-gold">
            {label || t.home.bespokeTailoring}
          </span>
          <span className="h-px w-10 bg-gold/80" aria-hidden />
        </div>

        <h1
          className="hero-rise mt-5 whitespace-pre-line text-[38px] font-semibold leading-[1.22] tracking-tight text-white [text-shadow:0_2px_30px_rgba(10,18,32,0.8)] sm:text-6xl lg:text-[72px]"
          style={{ animationDelay: "0.3s" }}
        >
          {heading}
        </h1>

        {body && (
          <p
            className="hero-rise mt-5 max-w-xl whitespace-pre-line text-[15px] leading-relaxed sm:text-base text-white/85 [text-shadow:0_1px_18px_rgba(10,18,32,0.9)] sm:text-lg"
            style={{ animationDelay: "0.45s" }}
          >
            {body}
          </p>
        )}

        <div
          className="hero-rise mt-7 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center"
          style={{ animationDelay: "0.6s" }}
        >
          <Button asChild variant="gold" size="lg" className="min-h-[50px] w-full whitespace-nowrap rounded-full px-9 text-base shadow-[0_18px_36px_-12px_rgba(200,164,90,0.55)] sm:w-auto">
            <Link href="/book">{t.home.bookAppointment}</Link>
          </Button>
          <Button
            asChild
            variant="outline"
            size="lg"
            className="group min-h-[50px] w-full whitespace-nowrap rounded-full border-white/50 bg-ink/50 px-8 text-base text-white backdrop-blur-md hover:bg-ink/65 hover:text-white sm:w-auto"
          >
            <Link href="/services">
              {t.home.seeServices}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </div>

        {promises.length > 0 && (
          <dl
            className="hero-rise mt-12 grid w-full max-w-lg grid-cols-3 gap-4 border-t border-dashed border-white/25 pt-6"
            style={{ animationDelay: "0.75s" }}
          >
            {promises.slice(0, 3).map((promise, index) => (
              <div key={index} className="min-w-0">
                <dd className="num text-xl font-semibold leading-none text-white sm:text-[26px]">
                  {digits(locale, asText(promise.value))}
                </dd>
                <dt className="mt-2 text-[12px] leading-snug text-white/65 sm:text-[13px]">
                  {asText(promise.label)}
                </dt>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* measuring tape along the fabric's bottom edge */}
      <div
        className="hero-tape pointer-events-none absolute inset-x-[-2%] bottom-7 -rotate-1 select-none"
        aria-hidden
      >
        <div className="flex items-end justify-between px-[6%] pb-1">
          {tapeMarks.map((mark) => (
            <span key={mark} className="num text-[11px] font-semibold text-ink/70">
              {digits(locale, mark)}
            </span>
          ))}
        </div>
        <div className="hero-tape-ticks h-3.5 border-y border-ink/25 bg-[#e9d9ae]/95 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.65)]" />
      </div>
    </div>
  );
}
