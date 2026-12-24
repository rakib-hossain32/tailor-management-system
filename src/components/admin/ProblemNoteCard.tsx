import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { resolveProblem } from "@/app/(admin)/admin/actions";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { dateLong, digits } from "@/lib/i18n/format";
import type { ProblemNoteRow } from "@/server/services/worker-dashboard";

/**
 * One worker problem, clearly: the worker's own words first, then
 * who / which garment / which order / when, and the manager's
 * "সমাধান হয়েছে" button. Shared by the tasks-board strip and the
 * dedicated /admin/problems page so both read identically.
 */
export async function ProblemNoteCard({
  note: n,
  returnPath,
}: {
  note: ProblemNoteRow;
  returnPath: string;
}) {
  const locale = await getLocale();
  const t = makeDt(locale);
  return (
    <li className="rounded-md border border-chalk/25 bg-white px-3.5 py-3">
      <p className="text-[15.5px] font-medium leading-relaxed text-ink">{n.note}</p>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-2 text-[13.5px] text-ink-3">
        {n.workerName && <span className="font-semibold text-ink">{n.workerName}</span>}
        {n.garment && <span>· {t(n.garment)}</span>}
        {n.relatedOrderId && n.orderNo ? (
          <Link href={`/admin/orders/${n.relatedOrderId}`} className="code chalk-link font-medium">
            {n.orderNo}
          </Link>
        ) : (
          n.orderNo && <span className="code">{n.orderNo}</span>
        )}
        <span className="num">
          · {dateLong(locale, n.createdAt)}{" "}
          {digits(
            locale,
            new Date(n.createdAt).toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "Asia/Dhaka",
            }),
          )}
        </span>
      </p>
      <form action={resolveProblem} className="mt-2.5">
        <input type="hidden" name="id" value={n.id} />
        <input type="hidden" name="return_path" value={returnPath} />
        <SubmitButton variant="outline" className="h-10 w-full text-[14px] sm:w-auto">
          <CheckCircle2 className="size-4 text-[#1D6B3F]" aria-hidden />
          {t("সমাধান হয়েছে")}
        </SubmitButton>
      </form>
    </li>
  );
}
