import "server-only";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { people } from "@/db/schema";

/**
 * Read models for people identities. Query moved verbatim from the
 * admin manage page (v27 refactor) — same columns, order and limit.
 * Auth and presentation stay in the page.
 */

/** People (id, name, phone) by name, max 1000 — manage-page identity picker. */
export async function listPeopleForManage() {
  return db
    .select({ id: people.id, name: people.name, phone: people.phone })
    .from(people)
    .orderBy(asc(people.name))
    .limit(1000);
}
