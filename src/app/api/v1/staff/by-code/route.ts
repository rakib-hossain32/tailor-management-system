import { NextResponse } from "next/server";
import { db } from "@/db";
import { appointments, customers } from "@/db/schema";
import { getStaffSession } from "@/lib/access";
import { isAdminRole } from "@/lib/auth";
import { recordCode, digitsOnly } from "@/lib/barcode";
import { takeRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

// recordCode() is a one-way hash of the UUID, so a lookup must scan ids.
// Cache positive hits for 5 minutes so repeat scans of the same card do
// not rescan every appointment/customer (v18 performance pass).
type Hit = { type: "appointment" | "customer"; id: string; customerId?: string | null; exp: number };
const cacheState = globalThis as typeof globalThis & { __tailorByCodeCache?: Map<string, Hit> };
const hitCache = cacheState.__tailorByCodeCache ??= new Map<string, Hit>();

/**
 * Resolve a printed card's 12-digit barcode number to its record.
 *
 * Staff session required — the number on paper is not a credential,
 * it is just a lookup key, and this endpoint is the only thing that
 * turns it into a record id. Appointments resolve for admins AND
 * workers (the scan page then applies its role-based view); customer
 * codes (measurement cards) resolve for admins only, matching the
 * worker privacy rule. Rate-limited per staffer against enumeration.
 */
export async function GET(request: Request) {
  const session = await getStaffSession();
  if (!session) {
    return NextResponse.json(
      { error: { code: "UNAUTHORIZED", message: "স্টাফ লগইন প্রয়োজন" } },
      { status: 401 },
    );
  }
  if (!takeRateLimit(`by-code:${session.userId}`, 60, 10 * 60_000)) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "অনেকবার চেষ্টা হয়েছে — কিছুক্ষণ পরে আবার চেষ্টা করুন" } },
      { status: 429 },
    );
  }
  const code = digitsOnly(new URL(request.url).searchParams.get("code") ?? "");
  if (code.length !== 12) {
    return NextResponse.json(
      { error: { code: "VALIDATION_ERROR", message: "বারকোডের ১২ ডিজিটের নম্বর দিন" } },
      { status: 422 },
    );
  }

  const cached = hitCache.get(code);
  if (cached && cached.exp > Date.now()) {
    if (cached.type === "appointment") {
      return NextResponse.json({ data: { type: "appointment", id: cached.id, customerId: cached.customerId ?? null } });
    }
    if (isAdminRole(session.role)) {
      return NextResponse.json({ data: { type: "customer", id: cached.id } });
    }
  } else if (cached) hitCache.delete(code);

  const remember = (hit: Omit<Hit, "exp">) => {
    if (hitCache.size >= 5000) hitCache.clear();
    hitCache.set(code, { ...hit, exp: Date.now() + 5 * 60_000 });
  };

  const apptRows = await db.select({ id: appointments.id, customerId: appointments.customerId }).from(appointments);
  const appt = apptRows.find((r) => recordCode(r.id) === code);
  if (appt) {
    remember({ type: "appointment", id: appt.id, customerId: appt.customerId });
    return NextResponse.json({ data: { type: "appointment", id: appt.id, customerId: appt.customerId } });
  }

  if (isAdminRole(session.role)) {
    const custRows = await db.select({ id: customers.id }).from(customers);
    const cust = custRows.find((r) => recordCode(r.id) === code);
    if (cust) {
      remember({ type: "customer", id: cust.id });
      return NextResponse.json({ data: { type: "customer", id: cust.id } });
    }
  }

  return NextResponse.json(
    { error: { code: "NOT_FOUND", message: "এই নম্বরে কোনো রেকর্ড পাওয়া যায়নি" } },
    { status: 404 },
  );
}
