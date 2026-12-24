import { Palette } from "lucide-react";
import { AccentPicker } from "@/components/admin/AccentPicker";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Customization } from "@/server/services/customization";
import { updateCustomization } from "@/app/(admin)/admin/actions";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";

/** রং ও লোগো — its own small page. Order-rule fields ride along
 *  hidden so saving colour/logo never resets them. */
export async function LookSection({ customization }: { customization: Customization }) {
  const t = makeDt(await getLocale());
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="size-5 text-gold-dark" aria-hidden />
          {t("রং ও লোগো")}
        </CardTitle>
        <CardDescription>
          {t("মূল রং বদলালে অ্যাডমিন প্যানেল আর পাবলিক ওয়েবসাইট দুটোই নতুন রঙে সাজবে।")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={updateCustomization} className="space-y-5">
          <input type="hidden" name="return_path" value="/admin/settings/look" />
          <input type="hidden" name="default_delivery_days" value={customization.defaultDeliveryDays} />
          <input type="hidden" name="trial_days_before" value={customization.trialDaysBefore} />
          <input type="hidden" name="receipt_footer" value={customization.receiptFooter} />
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
                <img src={customization.logoUrl} alt={t("বর্তমান লোগো")} className="size-12 shrink-0 rounded-xl border border-ink/10 object-contain" />
              ) : null}
              <Input id="st-logo" name="logo_url" inputMode="url" placeholder="https://…/logo.png" defaultValue={customization.logoUrl} />
            </div>
            <p className="text-[13px] text-stone">
              {t("লিংক দিলে সাইডবার, ফোনের মেনু আর ওয়েবসাইটের মাথায় এই লোগোই দেখাবে। খালি রাখলে আগের লোগো থাকবে।")}
            </p>
          </div>
          <SubmitButton size="lg">{t("রং ও লোগো সেভ করুন")}</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
