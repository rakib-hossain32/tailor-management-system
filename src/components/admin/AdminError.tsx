"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, LayoutDashboard, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useDt } from "@/components/i18n/DashboardLocale";

/**
 * Bengali error panel for the admin shell. The sidebar stays alive
 * (this renders inside the admin layout), the owner is told in plain
 * Bengali what happened, and there is always a way forward: retry
 * the same page, or go back to today's work. Raw errors/stack traces
 * never reach the owner; the digest is shown small for support.
 */
export function AdminError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const t = useDt();
  useEffect(() => {
    console.error("Admin page error", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-xl py-10 sm:py-16">
      <Card>
        <CardContent className="space-y-4 pt-8 pb-8 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-chalk-light text-chalk">
            <AlertTriangle className="size-7" aria-hidden />
          </span>
          <div className="space-y-1.5">
            <h1 className="text-2xl">{t("এই পেজটা খুলতে সমস্যা হয়েছে")}</h1>
            <p className="text-[15px] leading-relaxed text-ink-3">
              {t("আপনার তথ্য নিরাপদ আছে — কিছুই মুছে যায়নি। ইন্টারনেট বা সার্ভারের সাময়িক সমস্যা হতে পারে। নিচের বাটনে আবার চেষ্টা করুন, অথবা আজকের কাজে ফিরে যান।")}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
            <Button type="button" size="lg" onClick={retry}>
              <RotateCcw aria-hidden />
              {t("আবার চেষ্টা করুন")}
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/admin">
                <LayoutDashboard aria-hidden />
                {t("আজকের কাজে ফিরুন")}
              </Link>
            </Button>
          </div>
          {error.digest && (
            <p className="code pt-1 text-[12px] text-stone">
              {t("সমস্যার কোড:")} {error.digest}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
