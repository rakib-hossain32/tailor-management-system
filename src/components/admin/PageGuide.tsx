import { Card, CardContent } from "@/components/ui/card";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits } from "@/lib/i18n/format";

/**
 * "এই পেজে কী করা যায়" — a three-point guide strip shown under a page
 * head, so the page's job is obvious at a glance without training.
 * Used by the orders list, new-order and new-customer pages.
 */
export async function PageGuide({ items }: { items: [string, string][] }) {
  const locale = await getLocale();
  const t = makeDt(locale);
  if (items.length === 0) return null;
  return (
    <Card className="border-gold/40 bg-gold-light/25">
      <CardContent className="grid gap-4 pt-5 sm:grid-cols-3">
        {items.map(([title, text], i) => (
          <div key={title} className="flex gap-3">
            <span className="num flex size-7 shrink-0 items-center justify-center rounded-full bg-gold font-semibold text-ink">
              {digits(locale, i + 1)}
            </span>
            <div className="min-w-0">
              <div className="font-medium leading-snug">{t(title)}</div>
              <p className="mt-0.5 text-[13.5px] leading-relaxed text-ink-3">{t(text)}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
