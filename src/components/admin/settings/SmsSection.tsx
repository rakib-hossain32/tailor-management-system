import Link from "next/link";
import { MessageSquareText } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Customization } from "@/server/services/customization";
import { updateSmsSettings } from "@/app/(admin)/admin/actions";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";

/** কাস্টমারকে SMS বার্তা — templates queued on order/booking events. */
export async function SmsSection({
  customization,
  smsPreview,
}: {
  customization: Customization;
  smsPreview: string;
}) {
  const t = makeDt(await getLocale());
  return (
    <Card id="settings-sms" className="scroll-mt-24">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquareText className="size-5 text-gold-dark" aria-hidden />
          {t("কাস্টমারকে SMS বার্তা")}
        </CardTitle>
        <CardDescription>
          {t("অর্ডার নিশ্চিত, তৈরি ও ডেলিভারির সময় এই লেখাতেই বার্তা তৈরি হবে। {name} = কাস্টমারের নাম, {order} = অর্ডার নম্বর, {due} = বকেয়া, {date} = তারিখ, {shop} = দোকানের নাম।")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={updateSmsSettings} className="space-y-4">
          <input type="hidden" name="return_path" value="/admin/settings#settings-sms" />
          <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-ink/8 bg-paper/60 px-3.5 py-3">
            <input
              type="checkbox"
              name="sms_enabled"
              defaultChecked={customization.smsEnabled}
              className="size-5 accent-[#1e7a4f]"
            />
            <span>
              <span className="block font-medium">{t("SMS বার্তা চালু রাখুন")}</span>
              <span className="block text-[13px] text-stone">
                {t("বন্ধ করলে কোনো বার্তাই তৈরি হবে না।")}
              </span>
            </span>
          </label>
          {(
            [
              ["tpl_order_confirmed", "অর্ডার নিশ্চিত হলে", customization.smsTemplates.orderConfirmed],
              ["tpl_order_ready", "অর্ডার তৈরি হলে", customization.smsTemplates.orderReady],
              ["tpl_order_delivered", "ডেলিভারি হলে", customization.smsTemplates.orderDelivered],
              ["tpl_appointment_confirmed", "বুকিং নিশ্চিত হলে", customization.smsTemplates.appointmentConfirmed],
            ] as const
          ).map(([name, label, value]) => (
            <div key={name} className="space-y-1.5">
              <Label htmlFor={`st-${name}`}>{t(label)}</Label>
              <Textarea id={`st-${name}`} name={name} rows={2} defaultValue={value} />
            </div>
          ))}
          <div className="rounded-xl bg-ink px-4 py-3.5 text-paper">
            <div className="smallcaps text-gold">{t("নমুনা বার্তা")}</div>
            <p className="mt-1 text-[14.5px] leading-relaxed">{smsPreview}</p>
          </div>
          <p className="text-[13px] leading-relaxed text-stone">
            {t("সৎ কথা: এখনো কোনো SMS কোম্পানির সঙ্গে সংযোগ করা হয়নি, তাই বার্তাগুলো তৈরি হয়ে")}{" "}
            <Link href="/admin/notifications" className="font-medium text-gold-dark underline-offset-4 hover:underline">
              {t("কাস্টমারকে SMS")}
            </Link>{" "}
            {t("পেজের তালিকায় জমা হয়, কাস্টমারের ফোনে এখনো পৌঁছায় না। সংযোগ হলেই এই লেখাতেই পাঠানো শুরু হবে।")}
          </p>
          <SubmitButton size="lg">{t("SMS বার্তা সেভ করুন")}</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
