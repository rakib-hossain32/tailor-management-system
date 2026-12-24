import "server-only";
import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { customers, garmentTypes, orderItems, orders, tasks } from "@/db/schema";
import { viewFields } from "@/server/repositories/views";

/** All tasks with order/customer/garment context, for the admin task board. */
export async function listTasksForAdminBoard() {
  return db
    .select({
      t: viewFields(tasks),
      orderId: orders.id,
      orderNo: orders.orderNo,
      delivery: orders.deliveryDate,
      orderStatus: orders.status,
      garment: garmentTypes.nameBn,
      qty: orderItems.quantity,
      customerName: customers.name,
    })
    .from(tasks)
    .innerJoin(orderItems, eq(tasks.orderItemId, orderItems.id))
    .innerJoin(orders, eq(orderItems.orderId, orders.id))
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .orderBy(asc(orders.deliveryDate), asc(tasks.assignedAt))
    .limit(600);
}

/** Worker ids on currently open tasks, for new-order load counts. */
export async function listOpenTaskWorkerIds() {
  return db
    .select({ workerId: tasks.workerId })
    .from(tasks)
    .where(inArray(tasks.status, ["assigned", "in_progress", "rework"]));
}
