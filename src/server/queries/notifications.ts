import "server-only";
import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { notifications, orders } from "@/db/schema";

export async function listRecentNotifications() {
  return db
    .select({ n: notifications, orderNo: orders.orderNo, orderId: orders.id })
    .from(notifications)
    .leftJoin(orders, eq(notifications.relatedOrderId, orders.id))
    .orderBy(desc(notifications.createdAt))
    .limit(100);
}

export async function listNotificationStatusCounts() {
  return db
    .select({ status: notifications.status, n: sql<number>`count(*)::int` })
    .from(notifications)
    .groupBy(notifications.status);
}
