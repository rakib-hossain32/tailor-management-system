"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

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

  return (
    <main className="mx-auto max-w-xl px-5 py-16 sm:py-24">
      <div className="paper-card space-y-4 px-6 py-10 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-chalk-light text-chalk">
          <AlertTriangle className="size-7" aria-hidden />
        </span>
        <div className="space-y-1.5">
          <h1 className="text-3xl">এই পেজটা খুলতে সমস্যা হয়েছে</h1>
          <p className="text-[15px] leading-relaxed text-ink-3">
            কিছুক্ষণ পরে আবার চেষ্টা করুন। সমস্যা থেকে গেলে দোকানের সঙ্গে
            যোগাযোগ করুন।
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          <Button type="button" size="lg" onClick={retry}>
            <RotateCcw aria-hidden />
            আবার চেষ্টা করুন
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/">
              <Home aria-hidden />
              হোমে ফিরুন
            </Link>
          </Button>
        </div>
        {error.digest && (
          <p className="code pt-1 text-[12px] text-stone">
            সমস্যার কোড: {error.digest}
          </p>
        )}
      </div>
    </main>
  );
}
