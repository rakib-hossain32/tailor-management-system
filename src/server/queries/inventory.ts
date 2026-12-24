import "server-only";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { fabrics, stockMovements } from "@/db/schema";

export async function listActiveFabrics() {
  return db.select().from(fabrics).where(eq(fabrics.isActive, true)).orderBy(asc(fabrics.name));
}

export async function listRecentStockMovements() {
  return db
    .select({
      id: stockMovements.id,
      qtyDelta: stockMovements.qtyDelta,
      reason: stockMovements.reason,
      createdAt: stockMovements.createdAt,
      fabricName: fabrics.name,
      unit: fabrics.unit,
    })
    .from(stockMovements)
    .innerJoin(fabrics, eq(stockMovements.fabricId, fabrics.id))
    .orderBy(desc(stockMovements.createdAt))
    .limit(15);
}
