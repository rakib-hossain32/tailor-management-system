import "server-only";
import { and, asc, desc, eq, inArray, sql } from "drizzle-orm";
import { viewFields } from "@/server/repositories/views";
import { db } from "@/db";
import {
  garmentTypes,
  notifications,
  orderItems,
  orders,
  tasks,
  workers,
} from "@/db/schema";
import { ApiError } from "@/lib/api-route";
import { recordAudit } from "@/server/audit";
import { authorize, present, uuid, type Actor } from "./ops-common";

/**
 * Worker dashboard data — one module for the worker's own view
 * (header income, grouped tasks, earnings, notices) and the
 * manager's live view of the same flow (who is working on what
 * right now, problem notes workers sent).
 *
 * Privacy: nothing here ever selects customer phone/address/money
 * for a worker. Notices ride the existing notifications table with
 * channel "worker" — no new table, no migration.
 */

export interface WorkerIncome {
  today: number;
  week: number;
  month: number;
  total: number;
  /** Wage of open/QC-waiting tasks — যোগ হবে QC পাস হলে। */
  pending: number;
}

function startOfWeek(d = new Date()): Date {
  const day = new Date(d);
  day.setHours(0, 0, 0, 0);
  // Bangladeshi week starts Saturday.
  const offset = (day.getDay() + 1) % 7;
  day.setDate(day.getDate() - offset);
  return day;
}

/** Income summary for the header + earnings page (QC-passed = জমা). */
export async function getWorkerIncome(workerId: string): Promise<WorkerIncome> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const week = startOfWeek(today);
  const month = new Date(today.getFullYear(), today.getMonth(), 1);
  const [row] = await db
    .select({
      today: sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} = 'qc_passed' and ${tasks.completedAt} >= ${today}),0)`,
      week: sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} = 'qc_passed' and ${tasks.completedAt} >= ${week}),0)`,
      month: sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} = 'qc_passed' and ${tasks.completedAt} >= ${month}),0)`,
      total: sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} = 'qc_passed'),0)`,
      pending: sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} in ('assigned','in_progress','rework','done')),0)`,
    })
    .from(tasks)
    .where(eq(tasks.workerId, workerId));
  return {
    today: Number(row?.today ?? 0),
    week: Number(row?.week ?? 0),
    month: Number(row?.month ?? 0),
    total: Number(row?.total ?? 0),
    pending: Number(row?.pending ?? 0),
  };
}

export interface WorkerTaskRow {
  id: string;
  orderItemId: string;
  stage: string;
  status: string;
  pieceRate: number;
  qcNote: string | null;
  startedAt: Date | null;
  completedAt: Date | null;
  assignedAt: Date;
  orderId: string;
  orderNo: string;
  delivery: string;
  orderStatus: string;
  garment: string;
  qty: number;
  designNotes: string | null;
  /** stage → status for every task of the same order item (stage strip). */
  stageStatus: Record<string, string>;
}

/**
 * All of one worker's tasks, soonest delivery first, each carrying
 * its sibling stages so the card can draw কাটিং → সেলাই → ফিনিশিং.
 * Cancelled tasks are excluded (and counted separately by caller
 * via `cancelledCount` if it wants to mention them).
 */
export async function listWorkerTasks(workerId: string): Promise<{
  rows: WorkerTaskRow[];
  cancelledCount: number;
}> {
  const rows = await db
    .select({
      t: viewFields(tasks),
      orderId: orders.id,
      orderNo: orders.orderNo,
      delivery: orders.deliveryDate,
      orderStatus: orders.status,
      garment: garmentTypes.nameBn,
      qty: orderItems.quantity,
      designNotes: orderItems.designNotes,
    })
    .from(tasks)
    .innerJoin(orderItems, eq(tasks.orderItemId, orderItems.id))
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
    .where(eq(tasks.workerId, workerId))
    .orderBy(asc(orders.deliveryDate), asc(tasks.assignedAt))
    .limit(500);

  const itemIds = [...new Set(rows.map((r) => r.t.orderItemId))];
  const siblings = itemIds.length
    ? await db
        .select({ orderItemId: tasks.orderItemId, stage: tasks.stage, status: tasks.status })
        .from(tasks)
        .where(inArray(tasks.orderItemId, itemIds))
    : [];
  const stageByItem = new Map<string, Record<string, string>>();
  for (const s of siblings) {
    if (s.status === "cancelled") continue;
    const map = stageByItem.get(s.orderItemId) ?? {};
    map[s.stage] = s.status;
    stageByItem.set(s.orderItemId, map);
  }

  const live = rows.filter((r) => r.t.status !== "cancelled");
  return {
    cancelledCount: rows.length - live.length,
    rows: live.map((r) => ({
      id: r.t.id,
      orderItemId: r.t.orderItemId,
      stage: r.t.stage,
      status: r.t.status,
      pieceRate: Number(r.t.pieceRate ?? 0),
      qcNote: r.t.qcNote,
      startedAt: r.t.startedAt,
      completedAt: r.t.completedAt,
      assignedAt: r.t.assignedAt,
      orderId: r.orderId,
      orderNo: r.orderNo,
      delivery: r.delivery,
      orderStatus: r.orderStatus,
      garment: r.garment,
      qty: r.qty,
      designNotes: r.designNotes,
      stageStatus: stageByItem.get(r.t.orderItemId) ?? {},
    })),
  };
}

export interface WorkerNotice {
  id: string;
  templateCode: string;
  body: string;
  createdAt: Date;
}

/** Latest notices for this worker (new task / QC pass / rework). */
export async function listWorkerNotices(workerId: string, limit = 5): Promise<WorkerNotice[]> {
  return db
    .select({
      id: notifications.id,
      templateCode: notifications.templateCode,
      body: notifications.body,
      createdAt: notifications.createdAt,
    })
    .from(notifications)
    .where(
      and(
        eq(notifications.channel, "worker"),
        eq(notifications.recipient, workerId),
        inArray(notifications.templateCode, ["worker_new_task", "worker_qc_passed", "worker_rework"]),
      ),
    )
    .orderBy(desc(notifications.createdAt))
    .limit(limit);
}

/**
 * Worker reports a problem (কাপড়/মাপ) on their own task. Stored as
 * a worker-channel notification the manager sees on the tasks board;
 * audited like every other write. Foreign task → 404, as everywhere.
 */
export async function reportTaskProblem(
  actor: Actor,
  taskIdRaw: unknown,
  noteRaw: unknown,
): Promise<void> {
  authorize(actor, "staff");
  if (actor.role !== "worker" || !actor.workerId)
    throw new ApiError(403, "FORBIDDEN", "শুধু কারিগর নিজের কাজের সমস্যা জানাতে পারেন");
  const taskId = uuid(taskIdRaw, "কাজের পরিচয়");
  const note = String(noteRaw ?? "").trim().slice(0, 1000);
  if (note.length < 3)
    throw new ApiError(422, "VALIDATION_ERROR", "সমস্যাটা একটু লিখে জানান");

  const [row] = await db
    .select({
      orderId: orders.id,
      orderNo: orders.orderNo,
      garment: garmentTypes.nameBn,
      stage: tasks.stage,
      workerName: workers.name,
    })
    .from(tasks)
    .innerJoin(orderItems, eq(tasks.orderItemId, orderItems.id))
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
    .innerJoin(workers, eq(tasks.workerId, workers.id))
    .where(and(eq(tasks.id, taskId), eq(tasks.workerId, actor.workerId)))
    .limit(1);
  present(row, "কাজ");

  await db.transaction(async (tx) => {
    await tx.insert(notifications).values({
      channel: "worker",
      recipient: actor.workerId!,
      templateCode: "worker_problem",
      body: `${row.workerName} · ${row.garment} · অর্ডার ${row.orderNo}: ${note}`,
      status: "queued",
      relatedOrderId: row.orderId,
    });
    await recordAudit(tx, {
      actorId: actor.userId,
      action: "problem_note",
      entity: "task",
      entityId: taskId,
      details: { note },
    });
  });
}

export interface LiveWorkRow {
  taskId: string;
  stage: string;
  startedAt: Date | null;
  workerName: string;
  garment: string;
  qty: number;
  orderId: string;
  orderNo: string;
  delivery: string;
}

/** Manager live view: garments being worked on right now, and by whom. */
export async function listLiveWork(): Promise<LiveWorkRow[]> {
  const rows = await db
    .select({
      taskId: tasks.id,
      stage: tasks.stage,
      startedAt: tasks.startedAt,
      workerName: workers.name,
      garment: garmentTypes.nameBn,
      qty: orderItems.quantity,
      orderId: orders.id,
      orderNo: orders.orderNo,
      delivery: orders.deliveryDate,
    })
    .from(tasks)
    .innerJoin(orderItems, eq(tasks.orderItemId, orderItems.id))
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
    .innerJoin(workers, eq(tasks.workerId, workers.id))
    .where(eq(tasks.status, "in_progress"))
    .orderBy(asc(orders.deliveryDate), asc(tasks.startedAt))
    .limit(100);
  return rows;
}

export interface ProblemNoteRow {
  id: string;
  /** The worker's own words (body prefix stripped when parseable). */
  note: string;
  workerName: string | null;
  garment: string | null;
  orderNo: string | null;
  relatedOrderId: string | null;
  createdAt: Date;
}

/**
 * Latest problem notes workers sent, for the manager board.
 * Worker name and order number come from joins (recipient holds the
 * worker id, relatedOrderId the order); the garment and the note
 * itself are parsed back out of the stored body
 * ("{worker} · {garment} · অর্ডার {orderNo}: {note}"), falling back
 * to the full body so a note can never render blank.
 */
const unresolvedProblem = and(
  eq(notifications.channel, "worker"),
  eq(notifications.templateCode, "worker_problem"),
  eq(notifications.status, "queued"),
);

export interface ProblemNoteQuery {
  limit?: number;
  offset?: number;
  /** Search worker name, order number or the note text itself. */
  q?: string;
}

function problemSearch(q?: string) {
  const term = (q ?? "").trim();
  if (!term) return undefined;
  const like = `%${term.replace(/[\\%_]/g, "\\$&")}%`;
  return sql`(${workers.name} ilike ${like} or ${orders.orderNo} ilike ${like} or ${notifications.body} ilike ${like})`;
}

export async function listProblemNotes(opts: ProblemNoteQuery = {}): Promise<ProblemNoteRow[]> {
  const limit = opts.limit ?? 10;
  const rows = await db
    .select({
      id: notifications.id,
      body: notifications.body,
      relatedOrderId: notifications.relatedOrderId,
      createdAt: notifications.createdAt,
      workerName: workers.name,
      orderNo: orders.orderNo,
    })
    .from(notifications)
    .leftJoin(workers, sql`${workers.id}::text = ${notifications.recipient}`)
    .leftJoin(orders, eq(notifications.relatedOrderId, orders.id))
    .where(and(unresolvedProblem, problemSearch(opts.q)))
    .orderBy(desc(notifications.createdAt))
    .limit(Math.min(Math.max(limit, 1), 200))
    .offset(Math.max(opts.offset ?? 0, 0));
  return rows.map((r) => {
    const m = r.body.match(/^.+? · (.+?) · অর্ডার [^:]+: ([\s\S]+)$/);
    return {
      id: r.id,
      note: (m?.[2] ?? r.body).trim() || r.body,
      workerName: r.workerName,
      garment: m?.[1] ?? null,
      orderNo: r.orderNo,
      relatedOrderId: r.relatedOrderId,
      createdAt: r.createdAt,
    };
  });
}

/** Unresolved problem count — board heading + sidebar badge. */
export async function countProblemNotes(q?: string): Promise<number> {
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(notifications)
    .leftJoin(workers, sql`${workers.id}::text = ${notifications.recipient}`)
    .leftJoin(orders, eq(notifications.relatedOrderId, orders.id))
    .where(and(unresolvedProblem, problemSearch(q)));
  return row?.n ?? 0;
}

/**
 * Manager marks a problem resolved. No migration: the notifications
 * status text column carries it ("queued" = waiting, "resolved" =
 * done, sentAt = resolved time); the row stays in the log.
 */
export async function resolveProblemNote(actor: Actor, idRaw: unknown): Promise<void> {
  authorize(actor, "management");
  const id = uuid(idRaw, "সমস্যার পরিচয়");
  await db.transaction(async (tx) => {
    const updated = await tx
      .update(notifications)
      .set({ status: "resolved", sentAt: new Date() })
      .where(and(eq(notifications.id, id), unresolvedProblem))
      .returning({ id: notifications.id });
    if (updated.length === 0)
      throw new ApiError(404, "NOT_FOUND", "সমস্যাটা পাওয়া যায়নি — হয়তো আগেই সমাধান হয়েছে");
    await recordAudit(tx, {
      actorId: actor.userId,
      action: "problem_resolved",
      entity: "notification",
      entityId: id,
      details: {},
    });
  });
}
