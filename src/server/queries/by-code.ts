import "server-only";
import { db } from "@/db";
import { appointments, customers } from "@/db/schema";

/**
 * Read models for staff barcode resolution (by-code). Queries moved
 * verbatim from the by-code route (v27 refactor) — recordCode() is a
 * one-way hash of the UUID, so resolving a printed code still scans
 * ids, with the same columns and no added order/limit.
 *
 * Staff-only boundary stays in the route: session check, rate limit,
 * cache, and the admin-only gate on customer codes all run there —
 * listCustomerCodeRefs must only be called behind that admin check.
 */

/** Every appointment's id + customer id, for barcode matching. */
export async function listAppointmentCodeRefs() {
  return db.select({ id: appointments.id, customerId: appointments.customerId }).from(appointments);
}

/** Every customer's id, for barcode matching (admins only — see above). */
export async function listCustomerCodeRefs() {
  return db.select({ id: customers.id }).from(customers);
}
