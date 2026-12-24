import Link from "next/link";
import { Ruler } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { GarmentType } from "@/db/schema";
import { flattenFields, type MeasurementSchema, type StyleSchema } from "@/lib/measurements";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits } from "@/lib/i18n/format";

/** পোশাক, মাপ ও দাম — summary; editing lives in মূল তথ্য বদলান (one source of truth). */
export async function GarmentsSection({ garmentRows }: { garmentRows: GarmentType[] }) {
  const locale = await getLocale();
  const t = makeDt(locale);
  return (
    <Card id="settings-garments" className="scroll-mt-24">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ruler className="size-5 text-gold-dark" aria-hidden />
          {t("পোশাক, মাপ ও দাম")}
        </CardTitle>
        <CardDescription>
          {t("কোন পোশাক বানানো হয়, তার মাপের ঘর আর মূল দাম। বদলাতে হলে মূল তথ্যের পেজে যান — ওখান থেকেই সব বদলানো যায়।")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {garmentRows.map((g) => {
            const schema = g.measurementSchema as unknown as MeasurementSchema;
            const styleSchema = (g.styleSchema ?? { options: [] }) as unknown as StyleSchema;
            const fields = flattenFields(schema);
            return (
              <div
                key={g.id}
                className="rounded-xl border border-ink/8 bg-paper/60 px-3.5 py-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">{locale === "en" ? g.nameEn || g.nameBn : g.nameBn}</span>
                  <Badge variant={g.isActive ? "success" : "secondary"}>
                    {t(g.isActive ? "চালু" : "বন্ধ")}
                  </Badge>
                </div>
                <p className="mt-1 text-[13.5px] text-ink-3">
                  {t("মূল দাম")} <span className="num">৳{digits(locale, Number(g.basePrice).toLocaleString("en-US"))}</span>
                  {" · "}{t("ডেলিভারি")} <span className="num">{digits(locale, g.defaultDeliveryDays)}</span> {t("দিন")}
                  {" · "}{t("মাপের ঘর")} <span className="num">{digits(locale, fields.length)}</span>{t("টি")}
                  {styleSchema.options.length > 0 && (
                    <> · {t("স্টাইল")} <span className="num">{digits(locale, styleSchema.options.length)}</span>{t("টি")}</>
                  )}
                </p>
                <p className="code mt-0.5 text-[12px] text-stone">{g.code}</p>
              </div>
            );
          })}
          {garmentRows.length === 0 && (
            <p className="text-[15px] text-ink-3">{t("কোনো পোশাক যোগ করা হয়নি।")}</p>
          )}
        </div>
        <Button asChild variant="outline" size="lg">
          <Link href="/admin/manage?resource=garments">{t("পোশাক ও দাম বদলান →")}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
