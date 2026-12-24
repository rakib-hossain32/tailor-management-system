"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, type Locale } from "@/lib/i18n/locale";
import { dt, type DtVars } from "@/lib/i18n/dashboard";

/**
 * Dashboard locale context (v30) — admin + worker share the public
 * site's cookie; the server renders only the chosen language and
 * passes it down here for client components.
 */
const DashboardLocaleContext = createContext<Locale>("en");

export function DashboardLocaleProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  return (
    <DashboardLocaleContext.Provider value={locale}>{children}</DashboardLocaleContext.Provider>
  );
}

export function useDashboardLocale(): Locale {
  return useContext(DashboardLocaleContext);
}

/** Client-side dashboard translator: t("কাজ") → "কাজ" / "Work". */
export function useDt() {
  const locale = useDashboardLocale();
  return useCallback((bn: string, vars?: DtVars) => dt(locale, bn, vars), [locale]);
}

/**
 * Small physical language switch for dashboard headers — same
 * inset-track glossy-knob design as the public masthead (v39).
 */
export function DashboardLanguageSwitch({ compact = true }: { compact?: boolean }) {
  const locale = useDashboardLocale();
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
      aria-label={locale === "en" ? "Language" : "ভাষা"}
      className={`lang-pill relative flex shrink-0 items-center rounded-full p-1 ${compact ? "h-9" : "h-10"}`}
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
            aria-pressed={active}
            onClick={() => choose(option.value)}
            className={`relative z-10 flex h-full min-w-[44px] items-center justify-center rounded-full px-2 text-[12.5px] font-semibold transition-colors ${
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
