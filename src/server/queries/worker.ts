import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  garmentTypes,
  measurementProfiles,
  measurementSets,
  orderItems,
  orders,
  tasks,
  workers,
} from "@/db/schema";
import { viewFields } from "@/server/repositories/views";

/**
 * Read models for the worker shell/pages. Queries moved verbatim from
 * the worker pages (v27 refactor) — same rows, joins, order and limits;
 * session/role checks and presentation stay in the pages.
 */

/** The signed-in worker's own row, if it still exists. */
export async function getWorkerById(workerId: string) {
  const rows = await db.select().from(workers).where(eq(workers.id, workerId)).limit(1);
  return rows[0];
}

/**
 * One task with its order item, garment and worker — scoped to the
 * signed-in worker, so another worker's task id resolves to nothing.
 */
export async function getWorkerTaskDetail(taskId: string, workerId: string) {
  const rows = await db
    .select({
      t: viewFields(tasks),
      orderNo: orders.orderNo,
      delivery: orders.deliveryDate,
      orderStatus: orders.status,
      notes: orders.notes,
      oi: orderItems,
      g: viewFields(garmentTypes),
      w: viewFields(workers),
    })
    .from(tasks)
    .innerJoin(orderItems, eq(tasks.orderItemId, orderItems.id))
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
    .leftJoin(workers, eq(tasks.workerId, workers.id))
    .where(and(eq(tasks.id, taskId), eq(tasks.workerId, workerId)))
    .limit(1);
  return rows[0];
}

/** Stage/status of every task on the same order item (stage strip). */
export async function listWorkerTaskSiblings(orderItemId: string) {
  return db
    .select({ stage: tasks.stage, status: tasks.status })
    .from(tasks)
    .where(eq(tasks.orderItemId, orderItemId));
}

/** The measurement snapshot pinned to an order item. */
export async function getMeasurementSetById(measurementSetId: string) {
  const rows = await db
    .select()
    .from(measurementSets)
    .where(eq(measurementSets.id, measurementSetId))
    .limit(1);
  return rows[0];
}

/** The measurement profile an order item belongs to. */
export async function getMeasurementProfileById(profileId: string) {
  const rows = await db
    .select()
    .from(measurementProfiles)
    .where(eq(measurementProfiles.id, profileId))
    .limit(1);
  return rows[0];
}
