import Link from "next/link";
import { Home, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLocale } from "@/lib/i18n/server";
import { getDictionary } from "@/lib/i18n/dictionaries";

export default async function NotFound() {
  const t = getDictionary(await getLocale());
  return (
    <main className="mx-auto max-w-xl px-5 py-16 sm:py-24">
      <div className="paper-card space-y-4 px-6 py-10 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-paper-2 text-stone">
          <SearchX className="size-7" aria-hidden />
        </span>
        <div className="space-y-1.5">
          <h1 className="text-3xl">{t.errors.notFoundTitle}</h1>
          <p className="text-[15px] leading-relaxed text-ink-3">
{t.errors.notFoundBody}
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/">
            <Home aria-hidden />
            {t.errors.goHome}
          </Link>
        </Button>
      </div>
    </main>
  );
}
