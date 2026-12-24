import { NextResponse } from "next/server";
import { apiErrorResponse } from "@/lib/api-route";
import { jsonObject } from "@/lib/api-input";
import { bengaliSlotLabel } from "@/lib/appointments";
import { normalizePhone } from "@/lib/format";
import { requestClientKey, takeRateLimit } from "@/lib/rate-limit";
import { createAppointment } from "@/server/services/appointments";

export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  try {
    const body = await jsonObject(request);
    // Public endpoint: stop one source filling every slot (v18 test pass).
    // Generous for real customers, including shared connections.
    const phone = typeof body.phone === "string" ? normalizePhone(body.phone) : "";
    if (
      !takeRateLimit(`booking:ip:${requestClientKey(request)}`, 15, 60 * 60_000) ||
      (phone && !takeRateLimit(`booking:phone:${phone}`, 10, 60 * 60_000))
    ) {
      return NextResponse.json(
        { error: { code: "RATE_LIMITED", message: "অনেকবার চেষ্টা হয়েছে — কিছুক্ষণ পরে আবার চেষ্টা করুন" } },
        { status: 429 },
      );
    }
    const result = await createAppointment(null, body);
    return NextResponse.json({ id: result.id, date: result.date, slot_label: bengaliSlotLabel(result.slot) }, { status: 201 });
  } catch (error) { return apiErrorResponse(error); }
}
