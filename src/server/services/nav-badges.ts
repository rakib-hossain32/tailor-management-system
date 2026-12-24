import "server-only";
import { and, count, eq, gt, inArray, lt, notInArray } from "drizzle-orm";
import { db } from "@/db";
import { appointmentRecords, notifications, orderRecords, taskRecords } from "@/db/schema";
import { dhakaDate, dhakaDayRange } from "@/lib/appointments";

/**
 * Sidebar attention counts — the numbers that tell the owner, at a
 * glance from any page, what has arrived and what is waiting:
 *  - appointments: new bookings not yet confirmed (status "booked",
 *    today onward — a booking for earlier today still needs confirming)
 *  - orders: orders received/confirmed but not yet in production
 *  - overdue: delivery date passed, order not delivered
 *  - tasks: work assigned to a tailor but not started
 *  - problems: worker problem notes not yet resolved
 * A badge only renders when its count is above zero. Any failure
 * returns zeros — the shell must never break over a badge.
 */
export interface NavBadges {
  appointments: number;
  orders: number;
  overdue: number;
  tasks: number;
  problems: number;
}

const ZERO: NavBadges = { appointments: 0, orders: 0, overdue: 0, tasks: 0, problems: 0 };

export async function getNavBadges(): Promise<NavBadges> {
  try {
    const today = dhakaDate();
    const [appt, ord, over, tsk, prob] = await Promise.all([
      db
        .select({ n: count() })
        .from(appointmentRecords)
        .where(and(eq(appointmentRecords.status, "booked"), gt(appointmentRecords.startsAt, dhakaDayRange(today).start))),
      db
        .select({ n: count() })
        .from(orderRecords)
        .where(inArray(orderRecords.status, ["requested", "confirmed"])),
      db
        .select({ n: count() })
        .from(orderRecords)
        .where(
          and(
            lt(orderRecords.deliveryDate, today),
            notInArray(orderRecords.status, ["delivered", "cancelled", "draft"]),
          ),
        ),
      db
        .select({ n: count() })
        .from(taskRecords)
        .where(eq(taskRecords.status, "assigned")),
      db
        .select({ n: count() })
        .from(notifications)
        .where(
          and(
            eq(notifications.channel, "worker"),
            eq(notifications.templateCode, "worker_problem"),
            eq(notifications.status, "queued"),
          ),
        ),
    ]);
    return {
      appointments: appt[0]?.n ?? 0,
      orders: ord[0]?.n ?? 0,
      overdue: over[0]?.n ?? 0,
      tasks: tsk[0]?.n ?? 0,
      problems: prob[0]?.n ?? 0,
    };
  } catch {
    return ZERO;
  }
}
