import { Check } from "lucide-react";
import { FLOW_STAGES, STAGE_BN } from "@/lib/worker-flow";
import { cn } from "@/lib/utils";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";

/**
 * কাটিং → সেলাই → ফিনিশিং strip for one garment. The worker's own
 * stage is ringed; passed stages are green with a tick, the stage
 * being worked on is amber, QC-waiting blue, rework red, and a
 * stage nobody has touched yet stays quiet grey.
 */
export async function StageStrip({
  stageStatus,
  currentStage,
}: {
  stageStatus: Record<string, string>;
  currentStage: string;
}) {
  const t = makeDt(await getLocale());
  return (
    <ol className="flex items-stretch gap-1.5" aria-label={t("কাজের ধাপ")}>
      {FLOW_STAGES.map((stage, i) => {
        const status = stageStatus[stage];
        const mine = stage === currentStage;
        const tone =
          status === "qc_passed"
            ? "bg-[#D9F0E1] text-[#1D6B3F]"
            : status === "in_progress"
              ? "bg-[#FCE4CC] text-[#8A4B08]"
              : status === "done"
                ? "bg-[#DCE9F8] text-[#1B4F8F]"
                : status === "rework"
                  ? "bg-chalk-light text-chalk"
                  : "bg-paper-3 text-stone";
        const sub =
          status === "qc_passed"
            ? "পাস"
            : status === "in_progress"
              ? "চলছে"
              : status === "done"
                ? "QC বাকি"
                : status === "rework"
                  ? "রিওয়ার্ক"
                  : status
                    ? "বাকি"
                    : "—";
        return (
          <li key={stage} className="flex min-w-0 flex-1 items-center gap-1.5">
            <div
              className={cn(
                "min-w-0 flex-1 rounded-md px-2 py-1.5 text-center",
                tone,
                mine && "ring-2 ring-ink/60",
              )}
            >
              <div className="flex items-center justify-center gap-1 text-[14.5px] leading-tight font-semibold">
                {status === "qc_passed" && <Check className="size-3.5 shrink-0" aria-hidden />}
                <span className="truncate">{t(STAGE_BN[stage])}</span>
              </div>
              <div className="text-[11.5px] leading-tight opacity-80">
                {mine ? `${t("আপনার ধাপ")} · ${t(sub)}` : t(sub)}
              </div>
            </div>
            {i < FLOW_STAGES.length - 1 && (
              <span className="shrink-0 text-stone" aria-hidden>
                →
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
