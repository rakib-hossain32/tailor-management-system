import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { requireAdminPage } from "@/lib/page-auth";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { PageHead } from "@/components/admin/PageHead";
import { SETTINGS_MENU } from "@/components/admin/settings/menu";

export const dynamic = "force-dynamic";

/**
 * দোকানের সেটিংস — menu hub only. Each topic is its own sub-page
 * (owner 2026-12-24): tap one, edit that small thing, save it.
 * No long continuous edit page.
 */
export default async function SettingsPage() {
  await requireAdminPage(true);
  const t = makeDt(await getLocale());
  return (
    <div className="space-y-5">
      <PageHead
        eyebrow={t("দোকান ব্যবস্থাপনা")}
        title={t("দোকানের সেটিংস")}
        sub={t("যেটা বদলাতে চান সেটায় ঢুকুন — প্রতিটা বিষয়ের আলাদা পেজ, অল্প করে বদলে সেভ করুন।")}
      />
      <nav aria-label={t("সেটিংসের অংশ")} className="grid gap-2.5 sm:grid-cols-2">
        {SETTINGS_MENU.map((item) => (
          <Link
            key={item.slug}
            href={item.href}
            className="group flex items-center gap-3.5 rounded-2xl border border-ink/10 bg-white px-4 py-3.5 shadow-2xs transition-colors hover:border-gold/60 hover:bg-gold/5"
          >
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gold-light text-gold-dark ring-1 ring-gold/40">
              <item.icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1 leading-snug">
              <span className="block text-[15.5px] font-semibold text-ink">{t(item.label)}</span>
              <span className="block text-[13px] text-ink-3">{t(item.desc)}</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-stone transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        ))}
      </nav>
    </div>
  );
}
