import "server-only";
import { asc, desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { garmentTypes, orderItems, orders, tasks, workers } from "@/db/schema";
import { viewFields } from "@/server/repositories/views";

export async function listActiveWorkers() {
  return db.select().from(workers).where(eq(workers.isActive, true)).orderBy(asc(workers.name));
}

export async function listAllWorkers() {
  return db.select().from(workers).orderBy(asc(workers.name));
}

/** Task rows behind the per-worker open/done/earned stats on the workers list. */
export async function listWorkerTaskStatRows() {
  return db
    .select({
      workerId: tasks.workerId,
      status: tasks.status,
      pieceRate: tasks.pieceRate,
      stage: tasks.stage,
    })
    .from(tasks)
    .where(inArray(tasks.status, ["assigned", "in_progress", "done", "rework", "qc_passed"]));
}

/** One worker by id (at most one row), for the worker detail page. */
export async function getWorkerById(id: string) {
  return db.select().from(workers).where(eq(workers.id, id)).limit(1);
}

/** A worker's task history with order/garment context, newest first. */
export async function listWorkerTasks(workerId: string) {
  return db
    .select({
      t: viewFields(tasks),
      orderId: orders.id,
      orderNo: orders.orderNo,
      delivery: orders.deliveryDate,
      orderStatus: orders.status,
      garment: garmentTypes.nameBn,
      qty: orderItems.quantity,
    })
    .from(tasks)
    .innerJoin(orderItems, eq(tasks.orderItemId, orderItems.id))
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
    .where(eq(tasks.workerId, workerId))
    .orderBy(desc(tasks.assignedAt))
    .limit(300);
}

export async function getWorkerTaskSummary(workerId: string) {
  return db
    .select({
      total: sql<string>`coalesce(sum(${tasks.pieceRate}),0)`,
      earned: sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} = 'qc_passed'),0)`,
      passed: sql<number>`count(*) filter (where ${tasks.status} = 'qc_passed')::int`,
      rework: sql<number>`count(*) filter (where ${tasks.status} = 'rework')::int`,
      open: sql<number>`count(*) filter (where ${tasks.status} in ('assigned','in_progress','rework','done'))::int`,
    })
    .from(tasks)
    .where(eq(tasks.workerId, workerId));
}

/**
 * Payroll rows for active workers. When a date range is given, earned/passed
 * only count QC-passed tasks completed in [fromDate, toExclusive).
 */
export async function listPayrollRows({
  fromDate,
  toExclusive,
}: {
  fromDate: Date | null;
  toExclusive: Date | null;
}) {
  const totals = db
    .select({
      workerId: tasks.workerId,
      earned:
        fromDate && toExclusive
          ? sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} = 'qc_passed' and ${tasks.completedAt} >= ${fromDate} and ${tasks.completedAt} < ${toExclusive}),0)`.as("earned")
          : sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} = 'qc_passed'),0)`.as("earned"),
      pending: sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} in ('assigned','in_progress','rework','done')),0)`.as("pending"),
      passed:
        fromDate && toExclusive
          ? sql<number>`count(*) filter (where ${tasks.status} = 'qc_passed' and ${tasks.completedAt} >= ${fromDate} and ${tasks.completedAt} < ${toExclusive})::int`.as("passed")
          : sql<number>`count(*) filter (where ${tasks.status} = 'qc_passed')::int`.as("passed"),
      rework: sql<number>`count(*) filter (where ${tasks.status} = 'rework')::int`.as("rework"),
      open: sql<number>`count(*) filter (where ${tasks.status} in ('assigned','in_progress','rework','done'))::int`.as("open"),
    })
    .from(tasks)
    .groupBy(tasks.workerId)
    .as("task_totals");

  return db
    .select({
      w: viewFields(workers),
      earned: totals.earned,
      pending: totals.pending,
      passed: totals.passed,
      rework: totals.rework,
      open: totals.open,
    })
    .from(workers)
    .leftJoin(totals, eq(totals.workerId, workers.id))
    .where(eq(workers.isActive, true))
    .orderBy(asc(workers.name));
}
