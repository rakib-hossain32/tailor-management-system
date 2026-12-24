import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-route";
import { buildAppointmentCardPdf } from "@/server/pdf/appointment-card";
import { requestClientKey, takeRateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/**
 * Direct PDF download — the response itself is the file
 * (Content-Disposition: attachment). No preview page, no print dialog.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  // UUID is the capability; rate-limit PDF generation per source (v18).
  if (!takeRateLimit(`appt-card:ip:${requestClientKey(request)}`, 30, 10 * 60_000)) {
    return NextResponse.json(
      { error: { code: "RATE_LIMITED", message: "অনেকবার চেষ্টা হয়েছে — কিছুক্ষণ পরে আবার চেষ্টা করুন" } },
      { status: 429 },
    );
  }
  try {
    const { id } = await params;
    const result = await buildAppointmentCardPdf(id);
    if (!result) {
      return NextResponse.json(
        { error: { code: "NOT_FOUND", message: "অ্যাপয়েন্টমেন্ট পাওয়া যায়নি" } },
        { status: 404 },
      );
    }
    return new NextResponse(new Uint8Array(result.buffer), {
      status: 200,
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `attachment; filename="${result.fileName}"`,
        "content-length": String(result.buffer.length),
        "cache-control": "private, no-store",
      },
    });
  } catch (error) {
    return apiErrorResponse(error);
  }
}
