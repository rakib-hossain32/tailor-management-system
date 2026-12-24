"use client";

import { GarmentDiagram } from "@/components/GarmentDiagram";
import { Button } from "@/components/ui/button";
import { useDt, useDashboardLocale } from "@/components/i18n/DashboardLocale";
import { WovenDecor } from "@/components/public/WovenDecor";

/**
 * Floating measurement guide (v30, owner's idea): tap a field — say
 * sleeve — and this woven-ink panel floats up and sticks under the
 * header while typing, zoomed onto that zone of the garment with
 * "where the tape goes" in plain words, previous value, fraction
 * quick-buttons and a big next-field button. One hand, phone-first.
 */
export interface ActiveField {
  key: string;
  hint?: string;
  label: string;
  help?: string;
}

/** Fallback how-to-measure hints by diagram zone (schema help wins). */
const HINT_BN: Record<string, string> = {
  length: "কাঁধের সর্বোচ্চ বিন্দু থেকে কাঙ্ক্ষিত দৈর্ঘ্য পর্যন্ত সোজা নামিয়ে মাপুন",
  chest: "বগলের নিচ দিয়ে বুকের সবচেয়ে চওড়া অংশ ঘিরে মাপুন",
  bust: "বুকের সবচেয়ে চওড়া অংশ ঘিরে মাপুন",
  underbust: "বুকের ঠিক নিচে ঘিরে মাপুন",
  waist: "নাভির সামান্য ওপরে, সবচেয়ে সরু অংশ ঘিরে মাপুন",
  hip: "নিতম্বের সবচেয়ে চওড়া অংশ ঘিরে মাপুন",
  hem: "নিচের ঘেরের পুরো পরিধি মাপুন",
  shoulder: "এক কাঁধের প্রান্ত থেকে অন্য প্রান্ত, পিঠের ওপর দিয়ে মাপুন",
  sleeve: "কাঁধের প্রান্ত থেকে কবজি পর্যন্ত, হাত সামান্য বাঁকিয়ে মাপুন",
  cuff: "কবজি ঘিরে মাপুন",
  bicep: "বাহুর সবচেয়ে মোটা অংশ ঘিরে মাপুন",
  neck: "গলার গোড়া ঘিরে মাপুন",
  collar: "কলারের পুরো ঘের মাপুন",
  collar_height: "কলারের উচ্চতা মাপুন",
  armhole: "কাঁধ থেকে বগল পর্যন্ত ঘিরে মাপুন",
  front_neck_depth: "গলার সামনের গভীরতা মাপুন",
  back_neck_depth: "পেছনের গলার গভীরতা মাপুন",
  slit_height: "নিচ থেকে চেরার শেষ পর্যন্ত মাপুন",
  dart_point: "ডার্টের অবস্থান মাপুন",
  thigh: "উরুর সবচেয়ে মোটা অংশ ঘিরে মাপুন",
  knee: "হাঁটু ঘিরে মাপুন",
  bottom: "পায়ের মুহুরির ঘের মাপুন",
  crotch: "সামনের কোমর থেকে পেছনের কোমর পর্যন্ত মাপুন",
};

export function MeasureGuide({
  active,
  kind,
  prevText,
  filled,
  total,
  onFraction,
  onNext,
  hasNext,
}: {
  active: ActiveField;
  kind: "top" | "bottom";
  prevText?: string | null;
  filled: number;
  total: number;
  onFraction: (frac: string) => void;
  onNext: () => void;
  hasNext: boolean;
}) {
  const t = useDt();
  const locale = useDashboardLocale();
  const rawHelp = active.help && active.help !== "ঐচ্ছিক" ? active.help : active.hint ? HINT_BN[active.hint] : undefined;
  const help =
    rawHelp && locale === "en" && t(rawHelp) === rawHelp
      ? "Measure at the highlighted part of the diagram"
      : rawHelp
        ? t(rawHelp)
        : undefined;
  return (
    <div
      data-measure-guide
      className="hero-fabric no-print sticky top-[4.25rem] z-30 overflow-hidden rounded-2xl text-paper shadow-[0_18px_40px_-18px_rgba(10,18,32,0.65)] ring-1 ring-gold/40 lg:top-4"
      role="status"
      aria-live="polite"
    >
      <WovenDecor />
      <div className="relative flex items-stretch gap-3 p-3 sm:gap-4 sm:p-4">
        <div className="w-24 shrink-0 overflow-hidden rounded-xl ring-1 ring-gold/50 sm:w-28">
          <GarmentDiagram kind={kind} activeHint={active.hint ?? active.key} activeLabel={active.label} zoom />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-baseline justify-between gap-2">
            <p className="truncate text-[19px] font-semibold text-white">
              {t(active.label)}
              <span className="ml-2 text-[12.5px] font-medium text-gold">{t("এখানে মাপ নিন")}</span>
            </p>
            <span className="num shrink-0 text-[12.5px] text-paper/70">
              {t("{filled}/{total} মাপ হয়েছে", { filled, total })}
            </span>
          </div>
          {help && <p className="mt-0.5 text-[14px] leading-snug text-paper/85">{help}</p>}
          {prevText && (
            <p className="num mt-0.5 text-[13px] text-gold">{t("আগের মাপ: {v}", { v: prevText })}</p>
          )}
          <div className="mt-auto flex items-center gap-1.5 pt-2">
            {["⅛", "¼", "½", "¾"].map((fr) => (
              <Button
                key={fr}
                type="button"
                variant="outline"
                className="num h-11 min-w-11 border-gold/50 bg-white/10 px-0 text-[16px] text-paper hover:bg-white/20"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => onFraction(fr)}
                aria-label={t("ভগ্নাংশ {fr} যোগ করুন", { fr })}
              >
                {fr}
              </Button>
            ))}
            {hasNext && (
              <Button
                type="button"
                variant="gold"
                className="ml-auto h-11 px-4 text-[15px]"
                onMouseDown={(e) => e.preventDefault()}
                onClick={onNext}
              >
                {t("পরের মাপ →")}
              </Button>
            )}
          </div>
        </div>
      </div>
      <div className="relative h-1 bg-white/10" aria-hidden>
        <div
          className="h-full bg-gold transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${total ? Math.round((filled / total) * 100) : 0}%` }}
        />
      </div>
    </div>
  );
}
