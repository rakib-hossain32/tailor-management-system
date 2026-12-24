import "server-only";
import { desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { db } from "@/db";
import { customers, garmentTypes, orderItems, orders, payments } from "@/db/schema";
import { normalizeDigits } from "@/lib/units";
import { viewFields } from "@/server/repositories/views";

/**
 * Read models for the admin customer pages (list, profile, and the
 * guided order chain's measurement step). Queries moved verbatim
 * from those pages (v27 refactor) — same rows, joins, filters,
 * order and limits. Auth and presentation stay in the pages.
 */

/**
 * Customers with their order count, newest first (max 200).
 * A non-empty `q` matches name, phone (Bengali digits normalized)
 * or address, case-insensitively.
 */
export async function listCustomersWithOrderCounts(q: string) {
  return db
    .select({
      c: viewFields(customers),
      orderCount: sql<number>`(select count(*)::int from orders where customer_id = ${customers.id})`,
    })
    .from(customers)
    .where(
      q
        ? or(
            ilike(customers.name, `%${q}%`),
            ilike(customers.phone, `%${normalizeDigits(q)}%`),
            ilike(customers.address, `%${q}%`),
          )
        : undefined,
    )
    .orderBy(desc(customers.createdAt))
    .limit(200);
}

/** Total due per customer over non-cancelled orders. */
export async function listCustomerDueTotals() {
  return db
    .select({ customerId: customers.id, due: sql<string>`coalesce(sum(${orders.dueAmount}),0)` })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(sql`${orders.status} <> 'cancelled'`)
    .groupBy(customers.id);
}

/** One customer row by id, if it exists. */
export async function getCustomerById(customerId: string) {
  const rows = await db.select().from(customers).where(eq(customers.id, customerId)).limit(1);
  return rows[0];
}

/** A customer's id, name and phone only (guided-chain step 2 header). */
export async function getCustomerSummary(customerId: string) {
  const rows = await db
    .select({ id: customers.id, name: customers.name, phone: customers.phone })
    .from(customers)
    .where(eq(customers.id, customerId))
    .limit(1);
  return rows[0];
}

/** A customer's orders, newest first. */
export async function listCustomerOrders(customerId: string) {
  return db
    .select({ o: viewFields(orders) })
    .from(orders)
    .where(eq(orders.customerId, customerId))
    .orderBy(desc(orders.createdAt));
}

/** A customer's payments, most recent first. */
export async function listCustomerPayments(customerId: string) {
  return db
    .select()
    .from(payments)
    .where(eq(payments.customerId, customerId))
    .orderBy(desc(payments.receivedAt));
}

/** Order items with their garment type, for the given orders (unordered). */
export async function listOrderItemsForOrders(orderIds: string[]) {
  return db
    .select({ oi: orderItems, g: viewFields(garmentTypes) })
    .from(orderItems)
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
    .where(inArray(orderItems.orderId, orderIds));
}
