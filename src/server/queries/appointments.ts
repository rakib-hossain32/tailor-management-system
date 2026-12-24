import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { appointmentRecords, appointments, garmentTypes } from "@/db/schema";

/**
 * Read models for the admin appointments page and the
 * booking-to-customer action. Queries moved verbatim from those
 * files (v27 refactor) — same rows, filters, order and limits.
 * Auth, redirects and presentation stay in the callers.
 */

/**
 * One appointment by id, whatever day it belongs to (the scan
 * target pinned at the top of the appointments page), if it exists.
 */
export async function getAppointmentById(appointmentId: string) {
  const rows = await db
    .select()
    .from(appointments)
    .where(eq(appointments.id, appointmentId))
    .limit(1);
  return rows[0] ?? null;
}

/** Active garment names for the booking form, in display order. */
export async function listActiveGarmentNames() {
  return db
    .select({ nameBn: garmentTypes.nameBn })
    .from(garmentTypes)
    .where(eq(garmentTypes.isActive, true))
    .orderBy(garmentTypes.sortOrder);
}

/** The person behind an appointment record, if the record exists. */
export async function getAppointmentPersonId(appointmentId: string) {
  const rows = await db
    .select({ personId: appointmentRecords.personId })
    .from(appointmentRecords)
    .where(eq(appointmentRecords.id, appointmentId))
    .limit(1);
  return rows[0];
}
