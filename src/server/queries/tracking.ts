import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders } from "@/db/schema";

/**
 * Read model for public order tracking. Query moved verbatim from the
 * track route (v27 refactor) — same columns, join and limit.
 *
 * Privacy (PRD 11.4): only order number, status, delivery/trial dates,
 * due amount and priority are selected — never measurements, addresses,
 * phone numbers or worker data. Do not widen this selection.
 * Rate limiting and response shaping stay in the route.
 */

/** The order matching both the order number and the customer's phone. */
export async function getTrackedOrder(orderNo: string, phone: string) {
  const rows = await db
    .select({
      orderNo: orders.orderNo,
      status: orders.status,
      deliveryDate: orders.deliveryDate,
      trialDate: orders.trialDate,
      dueAmount: orders.dueAmount,
      priority: orders.priority,
    })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(and(eq(orders.orderNo, orderNo), eq(customers.phone, phone)))
    .limit(1);
  return rows[0];
}
