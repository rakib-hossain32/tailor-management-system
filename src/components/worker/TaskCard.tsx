import Link from "next/link";
import { CheckCircle2, PlayCircle, Ruler } from "lucide-react";
import { moveTask } from "@/app/(admin)/admin/actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { bnNumber, bnTaka, dateShort, daysUntil } from "@/lib/format";
import {
  STAGE_BN,
  TASK_STATUS_BN,
  deliveryLineBn,
  elapsedBn,
  whoUpdatesNext,
} from "@/lib/worker-flow";
import type { WorkerTaskRow } from "@/server/services/worker-dashboard";
import { StageStrip } from "./StageStrip";

/**
 * One task, one decision. The worker sees garment, delivery urgency,
 * wage, the কাটিং → সেলাই → ফিনিশিং strip with their stage ringed,
 * one line saying whose turn it is — and at most ONE big action
 * button (শুরু করলাম / শেষ করলাম). Minimal taps by design.
 */
export function TaskCard({
  task,
  returnPath,
  hero = false,
}: {
  task: WorkerTaskRow;
  returnPath: string;
  hero?: boolean;
}) {
  const days = daysUntil(task.delivery);
  const delivery = deliveryLineBn(days);
  const status = TASK_STATUS_BN[task.status] ?? TASK_STATUS_BN.assigned;

  return (
    <Card className={delivery.late && task.status !== "qc_passed" ? "border-chalk/50" : hero ? "border-gold/50" : ""}>
      <CardContent className="space-y-3.5 pt-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-sm bg-ink px-2.5 py-1 text-[14px] font-semibold text-paper">
                {STAGE_BN[task.stage] ?? task.stage}
              </span>
              <span className={`rounded-full px-2.5 py-1 text-[13.5px] font-medium ${status.cls}`}>
                {status.label}
              </span>
              {task.status === "in_progress" && task.startedAt && (
                <span className="num text-[13.5px] text-[#8A4B08]">{elapsedBn(task.startedAt)}</span>
              )}
            </div>
            <h3 className={hero ? "mt-2 text-[30px] leading-tight" : "mt-2 text-[24px] leading-tight"}>
              {task.garment}{" "}
              <span className="num text-[18px] text-stone">×{bnNumber(task.qty)}</span>
            </h3>
            <p className="mt-0.5 text-[14.5px] text-ink-3">
              অর্ডার <span className="code">{task.orderNo}</span>
            </p>
          </div>
          <div className="shrink-0 text-right">
            <div className={`text-[16px] font-semibold ${delivery.late ? "text-chalk" : "text-ink"}`}>
              {delivery.text}
            </div>
            <div className="num text-[13.5px] text-stone">{bnNumber(dateShort(task.delivery))}</div>
            <div className="num mt-1 text-[17px] font-semibold text-gold-dark">
              মজুরি {bnTaka(task.pieceRate)}
            </div>
          </div>
        </div>

        <StageStrip stageStatus={task.stageStatus} currentStage={task.stage} />

        {task.status === "rework" && task.qcNote && (
          <p className="rounded-md border border-chalk/40 bg-chalk-light px-3.5 py-2.5 text-[15.5px] text-chalk">
            <span className="font-semibold">ম্যানেজারের কারণ:</span> {task.qcNote}
          </p>
        )}
        {task.designNotes && (
          <p className="rounded-md border border-gold/50 bg-gold-light/40 px-3.5 py-2.5 text-[15px]">
            <span className="font-semibold">বিশেষ নোট:</span> {task.designNotes}
          </p>
        )}

        <p className="text-[14.5px] leading-relaxed text-ink-3">{whoUpdatesNext(task.status)}</p>

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button asChild variant="outline" className="h-13 flex-1 text-[16px]">
            <Link href={`/worker/tasks/${task.id}`}>
              <Ruler className="size-5" />
              মাপ ও বিস্তারিত
            </Link>
          </Button>

          {(task.status === "assigned" || task.status === "rework") && (
            <form action={moveTask} className="flex-[1.4]">
              <input type="hidden" name="id" value={task.id} />
              <input type="hidden" name="action" value="start" />
              <input type="hidden" name="return_path" value={returnPath} />
              <SubmitButton pendingText="শুরু হচ্ছে…" className="h-13 w-full text-[18px] font-semibold">
                <PlayCircle className="size-6" />
                শুরু করলাম
              </SubmitButton>
            </form>
          )}

          {task.status === "in_progress" && (
            <form action={moveTask} className="flex-[1.4]">
              <input type="hidden" name="id" value={task.id} />
              <input type="hidden" name="action" value="done" />
              <input type="hidden" name="return_path" value={returnPath} />
              <SubmitButton
                pendingText="জমা হচ্ছে…"
                className="h-13 w-full bg-[#1D6B3F] text-[18px] font-semibold text-white hover:bg-[#1D6B3F]/90"
              >
                <CheckCircle2 className="size-6" />
                শেষ করলাম
              </SubmitButton>
            </form>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
