"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n/locale";
import { useDictionary, useLocale } from "./LocaleContext";

/**
 * Language switch (v26 redesign) — a stitched label sewn onto the
 * masthead: woven-ink track with a dashed gold stitch ring, gold
 * indicator with stitched edge + thread-knot dot sliding under the
 * chosen language, shine sweep on hover like every other button.
 * Lives in the masthead's right-hand cluster, exactly as tall as
 * the ট্র্যাক / menu buttons beside it (h-10 phone, h-11 larger).
 * Choice remembered for a year; switching re-renders on the server
 * in the chosen language only.
 */
export function LanguageSwitch({ compact = false }: { compact?: boolean }) {
  const locale = useLocale();
  const t = useDictionary();
  const router = useRouter();

  const [pending, setPending] = useState<Locale | null>(null);

  useEffect(() => {
    if (!pending || pending === locale) return;
    document.cookie = `${LOCALE_COOKIE}=${pending}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
    router.refresh();
  }, [pending, locale, router]);

  function choose(next: Locale) {
    if (next !== locale) setPending(next);
  }

  const options: { value: Locale; label: string }[] = [
    { value: "bn", label: "বাংলা" },
    { value: "en", label: "EN" },
  ];

  return (
    <div
      role="group"
      aria-label={t.nav.language}
      className={`lang-pill relative flex shrink-0 items-center rounded-full p-1 ring-1 ring-gold/50 ${compact ? "h-10" : "h-11"}`}
    >
      <span
        aria-hidden
        className="lang-indicator absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ transform: locale === "en" ? "translateX(100%)" : "translateX(0)" }}
      >
        {/* thread knot riding the indicator's leading edge */}
        <span className="absolute right-1.5 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-[#7a5408] shadow-[0_0_0_2px_rgba(255,255,255,0.35)]" />
      </span>
      {options.map((option) => {
        const active = locale === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => choose(option.value)}
            aria-pressed={active}
            lang={option.value === "bn" ? "bn" : "en"}
            className={`press relative z-10 h-full rounded-full font-medium leading-none transition-colors duration-300 ${compact ? "min-w-[42px] px-2 text-[12.5px]" : "min-w-[52px] px-3 text-[13.5px]"} ${
              active ? "text-ink" : "text-paper/70 hover:text-paper"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
