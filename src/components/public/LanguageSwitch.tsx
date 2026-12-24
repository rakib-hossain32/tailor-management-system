"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n/locale";
import { useDictionary, useLocale } from "./LocaleContext";

/**
 * Language switch (v38) — simple and light: a soft white track with
 * a hairline ring and a plain ink indicator sliding under the chosen
 * language. Owner found the old stitched woven design too heavy.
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
      className={`lang-pill relative flex shrink-0 items-center rounded-full p-1 ${compact ? "h-10" : "h-11"}`}
    >
      <span
        aria-hidden
        className="lang-indicator absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{ transform: locale === "en" ? "translateX(100%)" : "translateX(0)" }}
      />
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
              active ? "text-paper" : "text-ink/55 hover:text-ink"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
