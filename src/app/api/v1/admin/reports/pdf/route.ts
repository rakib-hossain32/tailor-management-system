import { ownerRoute } from "@/lib/api-route";
import { buildFinancialReportPdf } from "@/server/pdf/financial-report";
import { pdfResponse } from "@/server/pdf/respond";
import { resolveReportRange } from "@/server/services/financial-report";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * আয়-খরচের রিপোর্ট PDF for the owner's chosen period:
 * ?preset=today|week|month or ?from=YYYY-MM-DD&to=YYYY-MM-DD.
 * Owner/manager only — this is the shop's money on one sheet.
 */
export const GET = ownerRoute(async (request) => {
  const url = new URL(request.url);
  const { range } = resolveReportRange({
    preset: url.searchParams.get("preset") ?? undefined,
    from: url.searchParams.get("from") ?? undefined,
    to: url.searchParams.get("to") ?? undefined,
  });
  return pdfResponse(
    await buildFinancialReportPdf(range),
    "রিপোর্ট তৈরি করা যায়নি",
  );
});
