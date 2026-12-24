import { Palette } from "lucide-react";
import { AccentPicker } from "@/components/admin/AccentPicker";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Customization } from "@/server/services/customization";
import { updateCustomization } from "@/app/(admin)/admin/actions";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";

/** রং, লোগো ও অর্ডারের নিয়ম — accent, logo, delivery/trial defaults, receipt footer. */
export async function LookAndRulesSection({ customization }: { customization: Customization }) {
  const t = makeDt(await getLocale());
  return (
    <Card id="settings-look" className="scroll-mt-24">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="size-5 text-gold-dark" aria-hidden />
          {t("রং, লোগো ও অর্ডারের নিয়ম")}
        </CardTitle>
        <CardDescription>
          {t("মূল রং বদলালে অ্যাডমিন প্যানেল আর পাবলিক ওয়েবসাইট দুটোই নতুন রঙে সাজবে।")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={updateCustomization} className="space-y-5">
          <input type="hidden" name="return_path" value="/admin/settings#settings-look" />
          <fieldset className="space-y-2.5">
            <legend className="text-[14.5px] font-medium">{t("ওয়েবসাইটের মূল রং")}</legend>
            <AccentPicker initial={customization.accentColor} />
            <p className="text-[13px] text-stone">
              {t("তৈরি রঙের একটা বাছুন, অথবা “নিজের রং” থেকে যেকোনো রং দিন — সেভ করলেই পুরো সাইটে প্রয়োগ হবে।")}
            </p>
          </fieldset>

          <div className="space-y-1.5">
            <Label htmlFor="st-logo">{t("লোগোর ছবির লিংক (URL)")}</Label>
            <div className="flex items-center gap-3">
              {customization.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={customization.logoUrl}
                  alt={t("বর্তমান লোগো")}
                  className="size-12 shrink-0 rounded-xl border border-ink/10 object-contain"
                />
              ) : null}
              <Input
                id="st-logo"
                name="logo_url"
                inputMode="url"
                placeholder="https://…/logo.png"
                defaultValue={customization.logoUrl}
              />
            </div>
            <p className="text-[13px] text-stone">
              {t("লিংক দিলে সাইডবার, ফোনের মেনু আর ওয়েবসাইটের মাথায় এই লোগোই দেখাবে। খালি রাখলে আগের লোগো থাকবে।")}
            </p>
          </div>

          <div id="settings-rules" className="grid scroll-mt-24 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="st-delivery-days">{t("সাধারণ ডেলিভারির সময় (দিন)")}</Label>
              <Input
                id="st-delivery-days"
                name="default_delivery_days"
                inputMode="numeric"
                defaultValue={customization.defaultDeliveryDays}
                className="num"
              />
              <p className="text-[13px] text-stone">
                {t("নতুন অর্ডারে ডেলিভারির তারিখ এই হিসাবেই বসবে (কোনো পোশাকের নিজস্ব সময় বেশি হলে সেটাই থাকবে)।")}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-trial-days">{t("ডেলিভারির কত দিন আগে ট্রায়াল")}</Label>
              <Input
                id="st-trial-days"
                name="trial_days_before"
                inputMode="numeric"
                defaultValue={customization.trialDaysBefore}
                className="num"
              />
              <p className="text-[13px] text-stone">
                {t("নতুন অর্ডারে ট্রায়ালের তারিখ এই হিসাবেই আগে থেকে বসবে।")}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="st-receipt-footer">{t("রসিদের নিচের বিশেষ লেখা")}</Label>
            <Textarea
              id="st-receipt-footer"
              name="receipt_footer"
              rows={2}
              placeholder={t("খালি রাখলে ওপরের ইনভয়েসের লেখাটাই ছাপা হবে")}
              defaultValue={customization.receiptFooter}
            />
          </div>

          <SubmitButton size="lg">{t("রং ও নিয়ম সেভ করুন")}</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
