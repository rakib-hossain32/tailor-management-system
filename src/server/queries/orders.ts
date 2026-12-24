import "server-only";
import { asc, desc, eq, ilike, inArray, or, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  customers,
  garmentTypes,
  measurementProfiles,
  measurementSets,
  orderItems,
  orderStatusHistory,
  orders,
  tasks,
} from "@/db/schema";
import { viewFields } from "@/server/repositories/views";
import { searchTerms } from "@/server/services/ops-common";

/** Admin orders list: optional status filter and order-no/name/phone search. */
export async function listOrdersForAdmin({
  status,
  query,
}: {
  status: string;
  query: string;
}) {
  const conds = [];
  if (status) conds.push(eq(orders.status, status));
  if (query) {
    conds.push(
      or(
        ilike(orders.orderNo, `%${query}%`),
        ilike(customers.name, `%${query}%`),
        ilike(customers.phone, `%${searchTerms(query).normalized}%`),
      )!,
    );
  }

  return db
    .select({ o: viewFields(orders), c: viewFields(customers) })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(conds.length ? sql.join(conds, sql` AND `) : undefined)
    .orderBy(desc(orders.createdAt))
    .limit(500);
}

/** Every order item with its garment, for the admin orders list labels. */
export async function listAllOrderItemGarments() {
  return db
    .select({ oi: orderItems, g: viewFields(garmentTypes) })
    .from(orderItems)
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id));
}

/** One order with its customer (at most one row), for the order detail page. */
export async function getOrderWithCustomer(id: string) {
  return db
    .select({ o: viewFields(orders), c: viewFields(customers) })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(eq(orders.id, id))
    .limit(1);
}

export async function listOrderItemsWithGarment(orderId: string) {
  return db
    .select({ oi: orderItems, g: viewFields(garmentTypes) })
    .from(orderItems)
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
    .where(eq(orderItems.orderId, orderId));
}

export async function listOrderStatusHistory(orderId: string) {
  return db
    .select()
    .from(orderStatusHistory)
    .where(eq(orderStatusHistory.orderId, orderId))
    .orderBy(asc(orderStatusHistory.changedAt));
}

export async function listMeasurementProfilesForCustomer(customerId: string) {
  return db
    .select()
    .from(measurementProfiles)
    .where(eq(measurementProfiles.customerId, customerId));
}

export async function listTasksForOrderItems(itemIds: string[]) {
  if (itemIds.length === 0) return [];
  return db
    .select()
    .from(tasks)
    .where(inArray(tasks.orderItemId, itemIds))
    .orderBy(asc(tasks.assignedAt));
}

export async function listMeasurementSetsByIds(setIds: string[]) {
  if (setIds.length === 0) return [];
  return db.select().from(measurementSets).where(inArray(measurementSets.id, setIds));
}

/** Active garment types in display order, for the new-order form. */
export async function listActiveGarmentTypes() {
  return db
    .select()
    .from(garmentTypes)
    .where(eq(garmentTypes.isActive, true))
    .orderBy(asc(garmentTypes.sortOrder));
}

/** Orders in the given board statuses, earliest delivery first. */
export async function listBoardOrders(statuses: string[]) {
  return db
    .select({ o: viewFields(orders), c: viewFields(customers) })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(inArray(orders.status, statuses))
    .orderBy(asc(orders.deliveryDate))
    .limit(300);
}

export async function listOrderItemGarmentQuantities(orderIds: string[]) {
  if (orderIds.length === 0) return [];
  return db
    .select({
      orderId: orderItems.orderId,
      garment: garmentTypes.nameBn,
      qty: orderItems.quantity,
    })
    .from(orderItems)
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
    .where(inArray(orderItems.orderId, orderIds));
}

/** Open orders (not delivered/cancelled/draft), earliest delivery first. */
export async function listOpenOrdersByDelivery() {
  return db
    .select({ o: viewFields(orders), c: viewFields(customers) })
    .from(orders)
    .innerJoin(customers, eq(orders.customerId, customers.id))
    .where(sql`${orders.status} not in ('delivered','cancelled','draft')`)
    .orderBy(asc(orders.deliveryDate))
    .limit(300);
}

export async function listOrderItemGarmentNames(orderIds: string[]) {
  if (orderIds.length === 0) return [];
  return db
    .select({ orderId: orderItems.orderId, garment: garmentTypes.nameBn })
    .from(orderItems)
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
    .where(inArray(orderItems.orderId, orderIds));
}
