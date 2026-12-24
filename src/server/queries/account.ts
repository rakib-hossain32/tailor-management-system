import "server-only";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  appointments,
  customers,
  garmentTypes,
  measurementProfiles,
  measurementSets,
  orderItems,
  orders,
  payments,
} from "@/db/schema";
import { viewFields } from "@/server/repositories/views";

/**
 * Read models for the customer portal (/account). Queries moved
 * verbatim from the account pages (v27 refactor) — same rows, joins,
 * order and limits. Every query is scoped to the signed-in customer
 * (or to order/profile ids already fetched for that customer);
 * session checks and presentation stay in the pages.
 */

/** The signed-in customer's own row, if it still exists. */
export async function getCustomerById(customerId: string) {
  const rows = await db.select().from(customers).where(eq(customers.id, customerId)).limit(1);
  return rows[0];
}

/** A customer's orders, newest first (overview: 50, orders page: 100). */
export async function listCustomerOrders(customerId: string, limit: number) {
  return db
    .select({ o: viewFields(orders) })
    .from(orders)
    .where(eq(orders.customerId, customerId))
    .orderBy(desc(orders.createdAt))
    .limit(limit);
}

/** A customer's appointments, soonest first. */
export async function listCustomerAppointments(customerId: string) {
  return db
    .select()
    .from(appointments)
    .where(eq(appointments.customerId, customerId))
    .orderBy(asc(appointments.startsAt))
    .limit(10);
}

/** Order items with their garment, for a set of the customer's orders. */
export async function listOrderItemsWithGarment(orderIds: string[]) {
  return db
    .select({ oi: orderItems, g: viewFields(garmentTypes) })
    .from(orderItems)
    .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
    .where(inArray(orderItems.orderId, orderIds));
}

/** A customer's most recent payments, newest first. */
export async function listRecentCustomerPayments(customerId: string) {
  return db
    .select()
    .from(payments)
    .where(eq(payments.customerId, customerId))
    .orderBy(desc(payments.receivedAt))
    .limit(8);
}

/** Payments against a set of the customer's orders, newest first. */
export async function listOrderPayments(orderIds: string[]) {
  return db
    .select()
    .from(payments)
    .where(inArray(payments.orderId, orderIds))
    .orderBy(desc(payments.receivedAt));
}

/** A customer's measurement profiles (database order, as before). */
export async function listCustomerMeasurementProfiles(customerId: string) {
  return db
    .select()
    .from(measurementProfiles)
    .where(eq(measurementProfiles.customerId, customerId));
}

/** A customer's measurement profiles, alphabetical by display name. */
export async function listCustomerMeasurementProfilesByName(customerId: string) {
  return db
    .select()
    .from(measurementProfiles)
    .where(eq(measurementProfiles.customerId, customerId))
    .orderBy(asc(measurementProfiles.displayName));
}

/** Every garment type (measurements page lookup). */
export async function listAllGarmentTypes() {
  return db.select().from(garmentTypes);
}

/** Measurement sets for a set of the customer's profiles, oldest first. */
export async function listMeasurementSetsForProfiles(profileIds: string[]) {
  return db
    .select({ s: viewFields(measurementSets), p: viewFields(measurementProfiles) })
    .from(measurementSets)
    .innerJoin(measurementProfiles, eq(measurementSets.profileId, measurementProfiles.id))
    .where(inArray(measurementSets.profileId, profileIds))
    .orderBy(asc(measurementSets.measuredAt));
}

/** Order totals/status/due for the profile summary counts. */
export async function listCustomerOrderTotals(customerId: string) {
  return db
    .select({ total: orders.total, status: orders.status, dueAmount: orders.dueAmount })
    .from(orders)
    .where(eq(orders.customerId, customerId));
}
