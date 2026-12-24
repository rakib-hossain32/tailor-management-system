import "server-only";
import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { customers, garmentTypes, measurementProfiles, measurementSets } from "@/db/schema";
import { viewFields } from "@/server/repositories/views";

/**
 * Read models for measurement profiles, sets and garment types,
 * shared by the admin measurement pages and the customer profile.
 * Queries moved verbatim from those pages (v27 refactor) — same
 * rows, joins, filters, order and limits. Auth and presentation
 * stay in the pages.
 */

/** A customer's measurement profiles (unordered). */
export async function listMeasurementProfilesForCustomer(customerId: string) {
  return db
    .select()
    .from(measurementProfiles)
    .where(eq(measurementProfiles.customerId, customerId));
}

/** Every measurement profile, by display name. */
export async function listAllMeasurementProfiles() {
  return db.select().from(measurementProfiles).orderBy(asc(measurementProfiles.displayName));
}

/**
 * Measurement sets for the given profiles, oldest version first —
 * callers fold them into the latest set per profile + garment.
 */
export async function listMeasurementSetsForProfiles(profileIds: string[]) {
  return db
    .select()
    .from(measurementSets)
    .where(inArray(measurementSets.profileId, profileIds))
    .orderBy(asc(measurementSets.version));
}

/**
 * The most recent measurement sets (max 200) with their profile
 * and customer, newest measurement first.
 */
export async function listRecentMeasurementSets() {
  return db
    .select({ s: viewFields(measurementSets), p: viewFields(measurementProfiles), c: viewFields(customers) })
    .from(measurementSets)
    .innerJoin(measurementProfiles, eq(measurementSets.profileId, measurementProfiles.id))
    .innerJoin(customers, eq(measurementProfiles.customerId, customers.id))
    .orderBy(desc(measurementSets.measuredAt))
    .limit(200);
}

/** Active garment types, in display order (measurement forms). */
export async function listActiveGarmentTypes() {
  return db
    .select()
    .from(garmentTypes)
    .where(eq(garmentTypes.isActive, true))
    .orderBy(asc(garmentTypes.sortOrder));
}

/** Every garment type, in display order (measurements index). */
export async function listGarmentTypesBySortOrder() {
  return db.select().from(garmentTypes).orderBy(asc(garmentTypes.sortOrder));
}

/** Every garment type, unordered (customer profile garment lookup). */
export async function listAllGarmentTypes() {
  return db.select().from(garmentTypes);
}
