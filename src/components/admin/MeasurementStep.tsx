"use client";

/**
 * Step 2 of the guided order chain (মাপ). Big touch chips choose
 * whose measurement and which garment. If a previous measurement
 * exists it is shown with its date and two clear choices —
 * "আগের মাপ ব্যবহার করুন" (straight to the order page, prefilled)
 * or "নতুন মাপ নিন" (the form opens here; saving a new immutable
 * version automatically moves to the order page). Phone/tablet
 * first: one column, no horizontal scrolling, thumb-sized targets.
 */

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { History, Ruler } from "lucide-react";
import { MeasurementForm, type FormGarment, type FormProfile, type LatestSet } from "@/components/MeasurementForm";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { formatMeasurement } from "@/lib/units";
import { useDt, useDashboardLocale } from "@/components/i18n/DashboardLocale";
import { dateLong, digits } from "@/lib/i18n/format";

export function MeasurementStep({
  customerId,
  profiles,
  garments,
  latest,
  initialProfileId,
  initialGarmentId,
}: {
  customerId: string;
  profiles: FormProfile[];
  garments: FormGarment[];
  latest: Record<string, LatestSet | undefined>;
  initialProfileId?: string;
  initialGarmentId?: string;
}) {
  const router = useRouter();
  const t = useDt();
  const locale = useDashboardLocale();
  const [profileId, setProfileId] = useState(
    profiles.find((p) => p.id === initialProfileId)?.id ?? profiles[0]?.id ?? "",
  );
  const [garmentId, setGarmentId] = useState(
    garments.find((g) => g.id === initialGarmentId)?.id ?? garments[0]?.id ?? "",
  );
  const [takingNew, setTakingNew] = useState(false);

  const garment = garments.find((g) => g.id === garmentId) ?? garments[0];
  const prev = latest[`${profileId}|${garmentId}`];
  const orderHref = `/admin/orders/new?customer=${customerId}&profile=${profileId}&garment=${garmentId}`;

  const prevFields = useMemo(() => {
    if (!garment || !prev) return [];
    return (garment.schema.groups ?? [])
      .flatMap((g) => g.fields)
      .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      .filter((f) => prev.values?.[f.key] != null)
      .slice(0, 9);
  }, [garment, prev]);

  function choose(nextProfileId: string, nextGarmentId: string) {
    setProfileId(nextProfileId);
    setGarmentId(nextGarmentId);
    setTakingNew(false);
  }

  const chip = (active: boolean) =>
    `min-h-12 rounded-full border px-4 py-2 text-[15.5px] transition-colors ${
      active
        ? "border-ink bg-ink font-medium text-paper"
        : "border-ink/25 bg-white text-ink hover:border-ink/50"
    }`;

  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="space-y-4 pt-5">
          {profiles.length > 1 && (
            <div className="space-y-2">
              <Label className="text-[15px]">{t("মাপ কার?")}</Label>
              <div className="flex flex-wrap gap-2">
                {profiles.map((p) => (
                  <Button
                    key={p.id}
                    type="button"
                    variant="ghost"
                    aria-pressed={p.id === profileId}
                    onClick={() => choose(p.id, garmentId)}
                    className={chip(p.id === profileId)}
                  >
                    {p.displayName}
                    {p.relation && p.relation !== "self" ? ` (${p.relation})` : ""}
                  </Button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-[15px]">{t("কোন পোশাক বানাবেন?")}</Label>
            <div className="flex flex-wrap gap-2">
              {garments.map((g) => (
                <Button
                  key={g.id}
                  type="button"
                  variant="ghost"
                  aria-pressed={g.id === garmentId}
                  onClick={() => choose(profileId, g.id)}
                  className={chip(g.id === garmentId)}
                >
                  {g.nameBn}
                  {latest[`${profileId}|${g.id}`] && (
                    <span className="ml-1.5 text-[12px] opacity-75">{t("মাপ আছে")}</span>
                  )}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {prev && !takingNew ? (
        <Card className="border-gold/50">
          <CardHeader>
            <CardTitle className="flex flex-wrap items-center gap-2">
              <History className="size-5 text-gold-dark" />
              {t("আগের মাপ আছে — {garment}", { garment: garment?.nameBn ?? "" })}
              <Badge>
                {t("সংস্করণ {n}", { n: digits(locale, prev.version) })}
              </Badge>
            </CardTitle>
            <CardDescription>
              {t("নেওয়া হয়েছে {date}{verified}। এই মাপেই অর্ডার করা যাবে, অথবা এখন নতুন করে মাপ নিতে পারেন — আগেরটি অক্ষত থাকবে।", {
                date: dateLong(locale, prev.measuredAt),
                verified: t(prev.verified ? " · ✓ যাচাইকৃত" : " · অযাচাইকৃত"),
              })}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {prevFields.length > 0 && (
              <dl className="grid grid-cols-2 gap-x-6 gap-y-1.5 sm:grid-cols-3">
                {prevFields.map((f) => (
                  <div
                    key={f.key}
                    className="flex items-baseline justify-between gap-2 border-b border-dashed border-stone/40 py-1"
                  >
                    <dt className="text-[13.5px] text-ink-3">{locale === "en" ? f.label_en || t(f.label_bn) : f.label_bn}</dt>
                    <dd className="num text-[15px] font-medium">
                      {digits(locale, formatMeasurement(prev.values[f.key], "inch"))}
                      <span className="ml-0.5 text-[11px] text-stone">″</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Button
                type="button"
                size="lg"
                variant="gold"
                className="min-h-14 text-[16.5px]"
                onClick={() => router.push(orderHref)}
              >
                {t("আগের মাপ ব্যবহার করুন →")}
              </Button>
              <Button
                type="button"
                size="lg"
                variant="outline"
                className="min-h-14 text-[16.5px]"
                onClick={() => setTakingNew(true)}
              >
                <Ruler className="size-4" /> {t("নতুন মাপ নিন")}
              </Button>
            </div>
            <p className="text-[13.5px] text-stone">
              {t("“আগের মাপ ব্যবহার করুন” চাপলেই অর্ডারের পেজ খুলবে — কাস্টমার আর মাপ বসানো থাকবে।")}
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          {!prev && (
            <p className="rounded-md border border-gold/50 bg-gold-light/35 px-4 py-3 text-[15px]">
              {t("এই পোশাকের ({garment}) আগের কোনো মাপ নেই — নিচে মাপ বসান। সেভ হলেই নিজে নিজে অর্ডারের পেজে চলে যাবেন।", { garment: garment?.nameBn ?? "" })}
            </p>
          )}
          {prev && takingNew && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-[15px] text-ink-3">
                {t("নতুন মাপ নিচ্ছেন — আগের মাপ (সংস্করণ {n}) ঘরগুলোতে বসানো আছে, বদলে সেভ করলেই নতুন সংস্করণ হবে।", { n: digits(locale, prev.version) })}
              </p>
              <Button type="button" variant="outline" onClick={() => setTakingNew(false)}>
                {t("← আগের মাপেই ফিরে যান")}
              </Button>
            </div>
          )}
          <MeasurementForm
            key={`${profileId}|${garmentId}`}
            customerId={customerId}
            profiles={profiles}
            garments={garments}
            initialProfileId={profileId}
            initialGarmentId={garmentId}
            returnTo={orderHref}
            latest={latest}
            hideSelectors
          />
        </>
      )}
    </div>
  );
}
