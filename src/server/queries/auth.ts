import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";

/**
 * Read model for customer OTP login. Query moved verbatim from the
 * OTP route (v27 refactor) — same columns and limit. Rate limiting,
 * code generation/verification and cookie handling stay in the route.
 */

/** Portal customer for a phone number: id, name and portal flag only. */
export async function getPortalCustomerByPhone(phone: string) {
  const rows = await db
    .select({ id: customers.id, name: customers.name, enabled: customers.portalEnabled })
    .from(customers)
    .where(eq(customers.phone, phone))
    .limit(1);
  return rows[0];
}
