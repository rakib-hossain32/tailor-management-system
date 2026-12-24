import Link from "next/link";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SETTINGS_MENU } from "./menu";

/**
 * Frame for one settings sub-page: back to the settings menu, a
 * compact sibling strip to hop between sub-pages, and the save
 * flash. The page itself holds exactly one small edit form.
 */
export async function SettingsShell({
  slug,
  ok,
  error,
  children,
}: {
  slug: string;
  ok?: string;
  error?: string;
  children: React.ReactNode;
}) {
  const t = makeDt(await getLocale());
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px]">
        <Link
          href="/admin/settings"
          className="inline-flex items-center gap-1.5 font-medium text-gold-dark hover:underline"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {t("সব সেটিংস")}
        </Link>
        <ChevronRight className="size-4 text-stone" aria-hidden />
        <span className="text-ink-2">
          {t(SETTINGS_MENU.find((m) => m.slug === slug)?.label ?? "")}
        </span>
      </div>

      <nav
        aria-label={t("সেটিংসের অংশ")}
        className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
      >
        {SETTINGS_MENU.map((item) => {
          const active = item.slug === slug;
          return (
            <Link
              key={item.slug}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13.5px] font-medium shadow-2xs transition-colors ${
                active
                  ? "border-ink bg-ink text-white"
                  : "border-ink/12 bg-white text-ink hover:border-gold/60 hover:bg-gold/8"
              }`}
            >
              <item.icon className={`size-4 ${active ? "text-gold" : "text-gold-dark"}`} aria-hidden />
              {t(item.label)}
            </Link>
          );
        })}
      </nav>

      {(ok || error) && (
        <Alert variant={error ? "destructive" : "success"}>
          <AlertDescription>{error ?? ok}</AlertDescription>
        </Alert>
      )}

      {children}
    </div>
  );
}
