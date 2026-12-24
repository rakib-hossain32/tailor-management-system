"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { LOCALE_COOKIE, parseLocale } from "@/lib/i18n/locale";

export default function ErrorPage({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Page error", error);
  }, [error]);
  const cookie = typeof document !== "undefined" ? document.cookie : "";
  const t = getDictionary(
    parseLocale(cookie.match(new RegExp(`${LOCALE_COOKIE}=([^;]+)`))?.[1]),
  );

  return (
    <main className="mx-auto max-w-xl px-5 py-16 sm:py-24">
      <div className="paper-card space-y-4 px-6 py-10 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-chalk-light text-chalk">
          <AlertTriangle className="size-7" aria-hidden />
        </span>
        <div className="space-y-1.5">
          <h1 className="text-3xl">{t.errors.errorTitle}</h1>
          <p className="text-[15px] leading-relaxed text-ink-3">
{t.errors.errorBody}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Button type="button" size="lg" onClick={retry}>
            <RotateCcw aria-hidden />
            {t.errors.retry}
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">
              <Home aria-hidden />
              {t.errors.goHome}
            </Link>
          </Button>
        </div>
        {error.digest && (
          <p className="code pt-1 text-[12px] text-stone">
            {t.errors.errorCode}: {error.digest}
          </p>
        )}
      </div>
    </main>
  );
}
