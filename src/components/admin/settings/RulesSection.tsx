import { Settings2 } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Customization } from "@/server/services/customization";
import { updateCustomization } from "@/app/(admin)/admin/actions";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";

/** অর্ডারের নিয়ম — its own small page. Colour/logo ride along
 *  hidden so saving rules never resets them. */
export async function RulesSection({ customization }: { customization: Customization }) {
  const t = makeDt(await getLocale());
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Settings2 className="size-5 text-gold-dark" aria-hidden />
          {t("অর্ডারের নিয়ম")}
        </CardTitle>
        <CardDescription>
          {t("নতুন অর্ডারে ডেলিভারি আর ট্রায়ালের তারিখ এই নিয়মেই বসবে।")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={updateCustomization} className="space-y-5">
          <input type="hidden" name="return_path" value="/admin/settings/rules" />
          <input type="hidden" name="accent_color" value={customization.accentColor} />
          <input type="hidden" name="logo_url" value={customization.logoUrl} />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="st-delivery-days">{t("সাধারণ ডেলিভারির সময় (দিন)")}</Label>
              <Input id="st-delivery-days" name="default_delivery_days" inputMode="numeric" defaultValue={customization.defaultDeliveryDays} className="num" />
              <p className="text-[13px] text-stone">
                {t("নতুন অর্ডারে ডেলিভারির তারিখ এই হিসাবেই বসবে (কোনো পোশাকের নিজস্ব সময় বেশি হলে সেটাই থাকবে)।")}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-trial-days">{t("ডেলিভারির কত দিন আগে ট্রায়াল")}</Label>
              <Input id="st-trial-days" name="trial_days_before" inputMode="numeric" defaultValue={customization.trialDaysBefore} className="num" />
              <p className="text-[13px] text-stone">
                {t("নতুন অর্ডারে ট্রায়ালের তারিখ এই হিসাবেই আগে থেকে বসবে।")}
              </p>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="st-receipt-footer">{t("রসিদের নিচের বিশেষ লেখা")}</Label>
            <Textarea id="st-receipt-footer" name="receipt_footer" rows={2} placeholder={t("খালি রাখলে ওপরের ইনভয়েসের লেখাটাই ছাপা হবে")} defaultValue={customization.receiptFooter} />
          </div>
          <SubmitButton size="lg">{t("নিয়ম সেভ করুন")}</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
