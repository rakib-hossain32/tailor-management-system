import "server-only";
import { and, desc, eq, gte, lt, lte, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  customers,
  expenses,
  fabrics,
  garmentTypes,
  orderItems,
  orders,
  payments,
  tasks,
  workers,
} from "@/db/schema";

/**
 * One source of truth for the আয়-খরচের রিপোর্ট page AND its PDF:
 * both render exactly these figures for exactly this range, so the
 * printed sheet can never disagree with the screen.
 *
 * Range semantics (all Dhaka-local calendar days, inclusive):
 *  - order value / garment sales / top customers: orders whose
 *    order_date falls in range, cancelled orders excluded;
 *  - income: payments received in range;
 *  - expenses: expense date in range;
 *  - wages: QC-passed tasks completed in range;
 *  - status counts: orders placed in range (labelled as such);
 *  - stock value / low stock: current snapshot (labelled as such).
 */

export interface ReportRange {
  /** Inclusive ISO date YYYY-MM-DD. */
  from: string;
  /** Inclusive ISO date YYYY-MM-DD. */
  to: string;
}

export interface FinancialReport {
  range: ReportRange;
  orderValue: number;
  orderCount: number;
  income: number;
  expenseTotal: number;
  wagesTotal: number;
  net: number;
  garments: { name: string; count: number; total: number }[];
  expenseByCategory: { category: string; total: number }[];
  wagesByWorker: { name: string; done: number; earned: number }[];
  topCustomers: { name: string; orders: number; spent: number }[];
  statusCounts: { status: string; count: number }[];
  stockValue: number;
  lowStock: number;
  activeOrders: number;
}

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string | null | undefined): value is string {
  if (!value || !ISO_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00`);
  return Number.isFinite(d.getTime());
}

/** Local (Dhaka on the shop's devices) ISO date — never UTC-shifted. */
export function localIso(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

export type ReportPreset = "today" | "week" | "month" | "custom";

/** Resolve ?preset / ?from / ?to into a concrete inclusive range. */
export function resolveReportRange(params: {
  preset?: string;
  from?: string;
  to?: string;
}): { range: ReportRange; preset: ReportPreset } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayIso = localIso(today);

  if (isIsoDate(params.from) || isIsoDate(params.to)) {
    let from = isIsoDate(params.from) ? params.from : todayIso;
    let to = isIsoDate(params.to) ? params.to : todayIso;
    if (from > to) [from, to] = [to, from];
    return { range: { from, to }, preset: "custom" };
  }
  if (params.preset === "today") {
    return { range: { from: todayIso, to: todayIso }, preset: "today" };
  }
  if (params.preset === "week") {
    // Bangladeshi week starts Saturday.
    const start = new Date(today);
    const sinceSaturday = (today.getDay() + 1) % 7;
    start.setDate(today.getDate() - sinceSaturday);
    return { range: { from: localIso(start), to: todayIso }, preset: "week" };
  }
  const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
  return { range: { from: localIso(monthStart), to: todayIso }, preset: "month" };
}

export async function getFinancialReport(range: ReportRange): Promise<FinancialReport> {
  const fromStart = new Date(`${range.from}T00:00:00`);
  const toExclusive = new Date(`${range.to}T00:00:00`);
  toExclusive.setDate(toExclusive.getDate() + 1);

  const orderInRange = and(
    gte(orders.orderDate, range.from),
    lte(orders.orderDate, range.to),
    ne(orders.status, "cancelled"),
  );

  const [
    salesRows,
    payRows,
    expRows,
    wageRows,
    custRows,
    garmentRows,
    statusRows,
    fabricRows,
    activeRows,
  ] = await Promise.all([
    db
      .select({
        total: sql<string>`coalesce(sum(${orders.total}),0)`,
        n: sql<number>`count(*)::int`,
      })
      .from(orders)
      .where(orderInRange),
    db
      .select({ total: sql<string>`coalesce(sum(case when ${payments.reversalOfId} is null then ${payments.amount} else -${payments.amount} end),0)` })
      .from(payments)
      .where(and(gte(payments.receivedAt, fromStart), lt(payments.receivedAt, toExclusive))),
    db
      .select({
        category: expenses.category,
        total: sql<string>`coalesce(sum(${expenses.amount}),0)`,
      })
      .from(expenses)
      .where(and(gte(expenses.date, range.from), lte(expenses.date, range.to)))
      .groupBy(expenses.category)
      .orderBy(desc(sql`2`)),
    db
      .select({
        name: workers.name,
        earned: sql<string>`coalesce(sum(${tasks.pieceRate}) filter (where ${tasks.status} = 'qc_passed'),0)`,
        done: sql<number>`count(*) filter (where ${tasks.status} = 'qc_passed')::int`,
      })
      .from(tasks)
      .innerJoin(workers, eq(tasks.workerId, workers.id))
      .where(and(gte(tasks.completedAt, fromStart), lt(tasks.completedAt, toExclusive)))
      .groupBy(workers.id, workers.name)
      .orderBy(desc(sql`2`)),
    db
      .select({
        name: customers.name,
        spent: sql<string>`coalesce(sum(${orders.total}),0)`,
        n: sql<number>`count(*)::int`,
      })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .where(orderInRange)
      .groupBy(customers.id, customers.name)
      .orderBy(desc(sql`2`))
      .limit(8),
    db
      .select({
        name: garmentTypes.nameBn,
        n: sql<number>`coalesce(sum(${orderItems.quantity}),0)::int`,
        total: sql<string>`coalesce(sum(${orderItems.unitPrice} * ${orderItems.quantity}),0)`,
      })
      .from(orderItems)
      .innerJoin(garmentTypes, eq(orderItems.garmentTypeId, garmentTypes.id))
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(orderInRange)
      .groupBy(garmentTypes.id, garmentTypes.nameBn)
      .orderBy(desc(sql`3`)),
    db
      .select({ status: orders.status, n: sql<number>`count(*)::int` })
      .from(orders)
      .where(and(gte(orders.orderDate, range.from), lte(orders.orderDate, range.to)))
      .groupBy(orders.status),
    db
      .select({
        value: sql<string>`coalesce(sum(${fabrics.stockQty} * ${fabrics.costPrice}),0)`,
        low: sql<number>`count(*) filter (where ${fabrics.stockQty} <= ${fabrics.reorderLevel})::int`,
      })
      .from(fabrics)
      .where(eq(fabrics.isActive, true)),
    db
      .select({ n: sql<number>`count(*)::int` })
      .from(orders)
      .where(sql`${orders.status} not in ('delivered','cancelled','draft')`),
  ]);

  const income = Number(payRows[0]?.total ?? 0);
  const expenseByCategory = expRows.map((r) => ({
    category: r.category,
    total: Number(r.total),
  }));
  const wagesByWorker = wageRows
    .map((r) => ({ name: r.name, done: r.done, earned: Number(r.earned) }))
    .filter((r) => r.done > 0 || r.earned > 0);
  const expenseTotal = expenseByCategory.reduce((s, r) => s + r.total, 0);
  const wagesTotal = wagesByWorker.reduce((s, r) => s + r.earned, 0);

  return {
    range,
    orderValue: Number(salesRows[0]?.total ?? 0),
    orderCount: salesRows[0]?.n ?? 0,
    income,
    expenseTotal,
    wagesTotal,
    net: income - expenseTotal - wagesTotal,
    garments: garmentRows.map((r) => ({
      name: r.name,
      count: r.n,
      total: Number(r.total),
    })),
    expenseByCategory,
    wagesByWorker,
    topCustomers: custRows.map((r) => ({
      name: r.name,
      orders: r.n,
      spent: Number(r.spent),
    })),
    statusCounts: statusRows.map((r) => ({ status: r.status, count: r.n })),
    stockValue: Number(fabricRows[0]?.value ?? 0),
    lowStock: fabricRows[0]?.low ?? 0,
    activeOrders: activeRows[0]?.n ?? 0,
  };
}
