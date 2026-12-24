import { asc, eq, sql } from "drizzle-orm";
import {
  Clock3,
  MessageSquareText,
  Palette,
  Ruler,
  Settings2,
  Store,
  Users,
} from "lucide-react";
import { requireAdminPage } from "@/lib/page-auth";
import { db } from "@/db";
import { garmentTypes, tasks, users, workers } from "@/db/schema";
import { getAdminSiteContent } from "@/server/cms/admin";
import { getCustomization, renderSmsTemplate } from "@/server/services/customization";
import { toBnDigits } from "@/lib/units";
import { PageHead } from "@/components/admin/PageHead";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { GarmentsSection } from "@/components/admin/settings/GarmentsSection";
import { LookAndRulesSection } from "@/components/admin/settings/LookAndRulesSection";
import { ShopHoursSection } from "@/components/admin/settings/ShopHoursSection";
import { ShopIdentitySection } from "@/components/admin/settings/ShopIdentitySection";
import { SmsSection } from "@/components/admin/settings/SmsSection";
import { UsersAndWagesSection } from "@/components/admin/settings/UsersAndWagesSection";

export const dynamic = "force-dynamic";

/**
 * দোকানের সেটিংস — composition only. Data loading lives here; each
 * setting group is its own component module under
 * components/admin/settings/, and each save goes through a server
 * action into its service (cms/admin, services/customization).
 */
const SECTIONS = [
  { id: "shop", label: "দোকানের পরিচয়", icon: Store },
  { id: "hours", label: "খোলার সময় ও ছুটি", icon: Clock3 },
  { id: "look", label: "রং ও লোগো", icon: Palette },
  { id: "sms", label: "কাস্টমারকে SMS", icon: MessageSquareText },
  { id: "rules", label: "অর্ডারের নিয়ম", icon: Settings2 },
  { id: "garments", label: "পোশাক ও দাম", icon: Ruler },
  { id: "users", label: "ব্যবহারকারী", icon: Users },
];

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const actor = await requireAdminPage(true);
  const sp = await searchParams;

  const [site, customization, garmentRows, userRows, wageRows] = await Promise.all([
    getAdminSiteContent(actor),
    getCustomization(),
    db.select().from(garmentTypes).orderBy(asc(garmentTypes.sortOrder)),
    db.select().from(users).orderBy(asc(users.name)),
    db
      .select({ worker: workers.name, stage: tasks.stage, rate: sql<string>`avg(${tasks.pieceRate})` })
      .from(tasks)
      .innerJoin(workers, eq(tasks.workerId, workers.id))
      .where(sql`${tasks.pieceRate} is not null`)
      .groupBy(workers.name, tasks.stage)
      .orderBy(asc(workers.name)),
  ]);

  const smsPreview = renderSmsTemplate(customization.smsTemplates.orderConfirmed, {
    name: "রাহিম উদ্দিন",
    order: "TP-2612-0001",
    due: toBnDigits("500"),
    date: "৩১ ডিসেম্বর ২০২৬",
    shop: site.shop?.nameBn || "রহমান টেইলার্স",
  });

  return (
    <div className="space-y-5">
      <PageHead
        eyebrow="দোকান ব্যবস্থাপনা"
        title="দোকানের সেটিংস"
        sub="এখান থেকে পুরো ওয়েবসাইট বদলান — দোকানের নাম, খোলার সময়, রং, লোগো, SMS বার্তা আর অর্ডারের নিয়ম। যা সেভ করবেন, তাই ওয়েবসাইট, অ্যাডমিন প্যানেল আর রসিদে দেখাবে।"
      />

      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{sp.error ?? sp.ok}</AlertDescription>
        </Alert>
      )}

      <nav
        aria-label="সেটিংসের অংশ"
        className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
      >
        {SECTIONS.map((section) => (
          <a
            key={section.id}
            href={`#settings-${section.id}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ink/12 bg-white px-3.5 py-2 text-[13.5px] font-medium text-ink shadow-2xs transition-colors hover:border-gold/60 hover:bg-gold/8"
          >
            <section.icon className="size-4 text-gold-dark" aria-hidden />
            {section.label}
          </a>
        ))}
      </nav>

      <ShopIdentitySection shop={site.shop} />
      <ShopHoursSection hours={site.hours} />
      <LookAndRulesSection customization={customization} />
      <SmsSection customization={customization} smsPreview={smsPreview} />
      <GarmentsSection garmentRows={garmentRows} />
      <UsersAndWagesSection userRows={userRows} wageRows={wageRows} />
    </div>
  );
}
