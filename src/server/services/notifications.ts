import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { customers, notifications } from "@/db/schema";
import { toBnDigits } from "@/lib/units";
import { getCustomization, renderSmsTemplate } from "./customization";
import { getShopProfile } from "./shop-profile";

/**
 * Customer SMS messages.
 *
 * Honest scope: no SMS provider is connected yet, so messages are
 * rendered from the owner's templates (Settings → কাস্টমারকে SMS)
 * and recorded in the notifications log with status "queued" —
 * exactly what the SMS page shows. When a provider is connected,
 * only the sender needs wiring; templates, triggers and the log
 * already work. Failures here must never break the order flow.
 */

export type SmsEvent =
  | "orderConfirmed"
  | "orderReady"
  | "orderDelivered"
  | "appointmentConfirmed";

const TEMPLATE_CODE: Record<SmsEvent, string> = {
  orderConfirmed: "order_confirmed",
  orderReady: "order_ready",
  orderDelivered: "order_delivered",
  appointmentConfirmed: "appointment_confirmed",
};

export async function queueCustomerSms(input: {
  event: SmsEvent;
  customerId?: string | null;
  name?: string;
  phone?: string;
  orderNo?: string;
  orderId?: string | null;
  dueAmount?: number;
  dateLabel?: string;
}): Promise<void> {
  try {
    const [customization, shop] = await Promise.all([
      getCustomization(),
      getShopProfile(),
    ]);
    if (!customization.smsEnabled) return;

    let name = input.name ?? "";
    let phone = input.phone ?? "";
    if (input.customerId && (!name || !phone)) {
      const rows = await db
        .select()
        .from(customers)
        .where(eq(customers.id, input.customerId))
        .limit(1);
      if (rows[0]) {
        name = name || rows[0].name;
        phone = phone || rows[0].phone;
        if (!rows[0].smsOptIn) return;
      }
    }
    if (!phone) return;

    const body = renderSmsTemplate(customization.smsTemplates[input.event], {
      name,
      order: input.orderNo ?? "",
      due: toBnDigits(Math.round(input.dueAmount ?? 0).toLocaleString("en-US")),
      date: input.dateLabel ?? "",
      shop: shop.nameBn,
    });
    if (!body) return;

    await db.insert(notifications).values({
      channel: "sms",
      recipient: phone,
      templateCode: TEMPLATE_CODE[input.event],
      body,
      status: "queued",
      relatedOrderId: input.orderId ?? null,
    });
  } catch (error) {
    console.error("queueCustomerSms failed", error);
  }
}
