import "server-only";
import { asc, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { customers, orders, payments } from "@/db/schema";
import { viewFields } from "@/server/repositories/views";

export async function listPaymentsForOrder(orderId: string) {
  return db
    .select()
    .from(payments)
    .where(eq(payments.orderId, orderId))
    .orderBy(asc(payments.receivedAt));
}

/** Non-cancelled orders with a due balance, earliest delivery first. */
export async function listDueOrdersWithCustomer() {
  return db
    .select({ o: viewFields(orders), c: viewFields(customers) })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(sql`${orders.status} <> 'cancelled' AND ${orders.dueAmount} > 0`)
    .orderBy(orders.deliveryDate);
}

export async function listRecentPayments() {
  return db
    .select({ p: viewFields(payments), customer: customers.name, orderNo: orders.orderNo })
    .from(payments)
    .leftJoin(orders, eq(payments.orderId, orders.id))
    .innerJoin(customers, eq(payments.customerId, customers.id))
    .orderBy(desc(payments.receivedAt))
    .limit(30);
}

/** Net income (reversals subtract) received at or after the given moment. */
export async function getIncomeTotalSince(since: Date) {
  const incomeSum = sql<string>`coalesce(sum(case when ${payments.reversalOfId} is null then ${payments.amount} else -${payments.amount} end),0)`;
  return db.select({ total: incomeSum }).from(payments).where(gte(payments.receivedAt, since));
}
