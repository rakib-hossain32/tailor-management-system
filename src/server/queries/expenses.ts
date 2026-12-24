import "server-only";
import { and, asc, desc, eq, gte, lte, sql } from "drizzle-orm";
import { db } from "@/db";
import { expenses } from "@/db/schema";

export async function listRecentExpenses(limit: number) {
  return db.select().from(expenses).orderBy(desc(expenses.date)).limit(limit);
}

export async function getExpenseTotalOnDate(dateIso: string) {
  return db
    .select({ total: sql<string>`coalesce(sum(${expenses.amount}),0)` })
    .from(expenses)
    .where(eq(expenses.date, dateIso));
}

export async function getExpenseTotalSinceDate(fromIso: string) {
  return db
    .select({ total: sql<string>`coalesce(sum(${expenses.amount}),0)` })
    .from(expenses)
    .where(gte(expenses.date, fromIso));
}

export async function listExpensesInRange({ from, to }: { from: string; to: string }) {
  return db
    .select()
    .from(expenses)
    .where(and(gte(expenses.date, from), lte(expenses.date, to)))
    .orderBy(desc(expenses.date), asc(expenses.createdAt))
    .limit(300);
}

export async function listExpenseCategoryTotals({
  from,
  to,
}: {
  from: string;
  to: string;
}) {
  return db
    .select({ category: expenses.category, total: sql<string>`sum(${expenses.amount})` })
    .from(expenses)
    .where(and(gte(expenses.date, from), lte(expenses.date, to)))
    .groupBy(expenses.category);
}

export async function getExpenseRangeSummary({ from, to }: { from: string; to: string }) {
  return db
    .select({
      total: sql<string>`coalesce(sum(${expenses.amount}),0)`,
      n: sql<number>`count(*)::int`,
    })
    .from(expenses)
    .where(and(gte(expenses.date, from), lte(expenses.date, to)));
}
