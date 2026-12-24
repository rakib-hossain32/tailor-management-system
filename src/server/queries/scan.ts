import "server-only";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { appointments, orderItems, orders, tasks } from "@/db/schema";

/**
 * Read models for the staff barcode scan page. Queries moved verbatim
 * from the scan page (v27 refactor) — same rows, joins, order and
 * limits. The rate limit, staff-session check and the admin/worker
 * view split stay in the page; nothing here runs before those pass.
 */

/** The scanned appointment, if it exists. */
export async function getAppointmentById(appointmentId: string) {
  const rows = await db
    .select()
    .from(appointments)
    .where(eq(appointments.id, appointmentId))
    .limit(1);
  return rows[0];
}

/** The appointment customer's most recent orders, newest first. */
export async function listScanCustomerOrders(customerId: string) {
  return db
    .select()
    .from(orders)
    .where(eq(orders.customerId, customerId))
    .orderBy(desc(orders.createdAt))
    .limit(10);
}

/**
 * The signed-in worker's own tasks on those orders (tasks hang off
 * order items, not orders — join through orderItems), newest first.
 */
export async function listWorkerTasksForOrders(workerId: string, orderIds: string[]) {
  return db
    .select({ id: tasks.id, stage: tasks.stage, status: tasks.status })
    .from(tasks)
    .innerJoin(orderItems, eq(orderItems.id, tasks.orderItemId))
    .where(and(eq(tasks.workerId, workerId), inArray(orderItems.orderId, orderIds)))
    .orderBy(desc(tasks.createdAt));
}
