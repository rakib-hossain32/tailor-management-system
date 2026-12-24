import { Check } from "lucide-react";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { digits } from "@/lib/i18n/format";

/**
 * The guided order chain — five SEPARATE pages, automatic
 * page-to-page progression (owner-approved design, 2026-12-24).
 * Every page of the chain shows this strip so the owner always
 * knows: which step am I on, what is already done, what comes next.
 * Phone-first: five equal columns, short labels, never overflows.
 */
export const FLOW_STEPS = [
  { n: 1, label: "কাস্টমার", short: "কাস্টমার" },
  { n: 2, label: "মাপ", short: "মাপ" },
  { n: 3, label: "অর্ডার", short: "অর্ডার" },
  { n: 4, label: "কাজ ও QC", short: "কাজ·QC" },
  { n: 5, label: "ট্রায়াল ও ডেলিভারি", short: "ডেলিভারি" },
] as const;

export async function FlowSteps({ current }: { current: 1 | 2 | 3 | 4 | 5 }) {
  const locale = await getLocale();
  const t = makeDt(locale);
  return (
    <nav aria-label={t("অর্ডারের ধাপ")} className="paper-card px-3 py-3 sm:px-5">
      <ol className="flex items-start">
        {FLOW_STEPS.map((step, i) => {
          const state = step.n < current ? "done" : step.n === current ? "current" : "todo";
          return (
            <li key={step.n} className="relative flex min-w-0 flex-1 flex-col items-center text-center">
              {i > 0 && (
                <span
                  aria-hidden
                  className={`absolute top-[15px] right-1/2 left-[-50%] h-0.5 ${
                    step.n <= current ? "bg-gold" : "bg-ink/12"
                  }`}
                />
              )}
              <span
                aria-current={state === "current" ? "step" : undefined}
                className={`num relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full text-[14px] font-semibold ${
                  state === "done"
                    ? "bg-gold text-ink"
                    : state === "current"
                      ? "bg-ink text-paper ring-4 ring-gold/35"
                      : "bg-ink/8 text-stone"
                }`}
              >
                {state === "done" ? <Check className="size-4" aria-hidden /> : digits(locale, step.n)}
              </span>
              <span
                className={`mt-1.5 w-full truncate px-0.5 text-[11.5px] leading-tight sm:text-[13px] ${
                  state === "current" ? "font-semibold text-ink" : state === "done" ? "text-ink-3" : "text-stone"
                }`}
              >
                <span className="sm:hidden">{t(step.short)}</span>
                <span className="hidden sm:inline">{t(step.label)}</span>
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-2 text-center text-[13px] text-stone">
        {t("ধাপ {current} / {total} — {label}", {
          current: digits(locale, current),
          total: digits(locale, 5),
          label: t(FLOW_STEPS[current - 1]?.label ?? ""),
        })}
        {current < 5 && (
          <>
            {t(" · এরপর: ")}
            {t(FLOW_STEPS[current as number]?.label ?? "")}
          </>
        )}
      </p>
    </nav>
  );
}

/** Which chain step an existing order sits on, from its status. */
export function flowStepForStatus(status: string): 3 | 4 | 5 {
  if (["trial_ready", "ready", "delivered"].includes(status)) return 5;
  if (["draft", "requested"].includes(status)) return 3;
  return 4;
}
