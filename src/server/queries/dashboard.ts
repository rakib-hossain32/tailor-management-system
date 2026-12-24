import "server-only";
import { and, asc, eq, gte, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  appointmentRecords,
  customers,
  expenseRecords,
  fabrics,
  garmentTypes,
  orderItems,
  orders,
  payments,
  settings,
  tasks,
  workers,
} from "@/db/schema";
import { viewFields } from "@/server/repositories/views";

/**
 * Read models for the admin dashboard (/admin). Queries moved
 * verbatim from the dashboard page (v27 refactor) — same rows,
 * joins, order and limits. Auth and presentation stay in the page.
 */

/** Orders with their customer, soonest delivery first (max 500). */
export async function listDashboardOrders() {
  return db
    .select({ o: viewFields(orders), c: viewFields(customers) })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .orderBy(orders.deliveryDate)
    .limit(500);
}

/** Order items with their garment type (max 2000, unordered). */
export async function listDashboardOrderItems() {
  return db
    .select({ oi: orderItems, g: viewFields(garmentTypes) })
    .from(orderItems)
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
    .limit(2000);
}

/** Payment amounts received at or after `since` (today's income). */
export async function listPaymentAmountsSince(since: Date) {
  return db
    .select({ amount: payments.amount })
    .from(payments)
    .where(gte(payments.receivedAt, since));
}

/** Every fabric row, for the low-stock check (unordered). */
export async function listAllFabrics() {
  return db.select().from(fabrics);
}

/** Active workers, by name. */
export async function listActiveWorkers() {
  return db
    .select()
    .from(workers)
    .where(eq(workers.isActive, true))
    .orderBy(asc(workers.name));
}

/**
 * Open tasks (assigned / in progress / rework / done awaiting QC)
 * with their order and garment, soonest delivery first (max 120).
 */
export async function listOpenDashboardTasks() {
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
    .where(inArray(tasks.status, ["assigned", "in_progress", "rework", "done"]))
    .orderBy(asc(orders.deliveryDate), asc(tasks.assignedAt))
    .limit(120);
}

/** The saved assignment-policy setting row, if one exists. */
export async function getAssignmentPolicySetting() {
  const rows = await db
    .select()
    .from(settings)
    .where(eq(settings.key, "assignment_policy"))
    .limit(1);
  return rows[0];
}

/** Expense amounts recorded on a date (today's expense total). */
export async function listExpenseAmountsOn(dateISO: string) {
  return db
    .select({ amount: expenseRecords.amount })
    .from(expenseRecords)
    .where(and(eq(expenseRecords.date, dateISO), eq(expenseRecords.isActive, true)));
}

/** New bookings not yet confirmed (status "booked", today onward). */
export async function countNewBookings(todayStart: Date) {
  const rows = await db
    .select({ id: appointmentRecords.id })
    .from(appointmentRecords)
    .where(
      and(eq(appointmentRecords.status, "booked"), gte(appointmentRecords.startsAt, todayStart)),
    );
  return rows.length;
}
