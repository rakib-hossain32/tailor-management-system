import { ownerRoute } from "@/lib/api-route";
import { buildPayrollPdf } from "@/server/pdf/payroll";
import { pdfResponse } from "@/server/pdf/respond";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Payroll sheet PDF; ?from=&to= limits জমা মজুরি to that period. */
export const GET = ownerRoute(async (request) => {
  const url = new URL(request.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const period =
    from && to && /^\d{4}-\d{2}-\d{2}$/.test(from) && /^\d{4}-\d{2}-\d{2}$/.test(to)
      ? { from, to }
      : null;
  return pdfResponse(await buildPayrollPdf(period), "পেরোল তৈরি করা যায়নি");
});
