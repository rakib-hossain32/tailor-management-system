import "server-only";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { garmentTypes, settings, tasks, users, workers } from "@/db/schema";

/** The assignment-policy settings row (at most one), for the new-order form. */
export async function getAssignmentPolicyRow() {
  return db.select().from(settings).where(eq(settings.key, "assignment_policy")).limit(1);
}

export async function listAllGarmentTypes() {
  return db.select().from(garmentTypes).orderBy(asc(garmentTypes.sortOrder));
}

export async function listAllUsers() {
  return db.select().from(users).orderBy(asc(users.name));
}

/** Average piece rate per worker and stage, for the settings wages section. */
export async function listWorkerStageAverageRates() {
  return db
    .select({ worker: workers.name, stage: tasks.stage, rate: sql<string>`avg(${tasks.pieceRate})` })
    .from(tasks)
    .innerJoin(workers, eq(tasks.workerId, workers.id))
    .where(sql`${tasks.pieceRate} is not null`)
    .groupBy(workers.name, tasks.stage)
    .orderBy(asc(workers.name));
}
