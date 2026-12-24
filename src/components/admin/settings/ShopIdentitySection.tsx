import { Store } from "lucide-react";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { getAdminSiteContent } from "@/server/cms/admin";
import { updateShopInfo } from "@/app/(admin)/admin/actions";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";

type Shop = Awaited<ReturnType<typeof getAdminSiteContent>>["shop"];

/** দোকানের পরিচয় — name/contact shown in sidebar, public site and PDFs. */
export async function ShopIdentitySection({ shop }: { shop: Shop }) {
  const t = makeDt(await getLocale());
  return (
    <Card id="settings-shop" className="scroll-mt-24">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Store className="size-5 text-gold-dark" aria-hidden />
          {t("দোকানের পরিচয়")}
        </CardTitle>
        <CardDescription>
          {t("নাম বদলালে সাইডবার, পাবলিক ওয়েবসাইট, ইনভয়েস আর মাপের কার্ড — সব জায়গায় নতুন নামই দেখাবে।")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form action={updateShopInfo} className="space-y-4">
          <input type="hidden" name="return_path" value="/admin/settings#settings-shop" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="st-name-bn">{t("দোকানের নাম (বাংলা) *")}</Label>
              <Input id="st-name-bn" name="name_bn" defaultValue={shop?.nameBn ?? ""} required />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-name-en">{t("দোকানের নাম (ইংরেজি)")}</Label>
              <Input id="st-name-en" name="name_en" defaultValue={shop?.nameEn ?? ""} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="st-tagline">{t("ট্যাগলাইন (ওয়েবসাইটের প্রথম পেজে দেখায়)")}</Label>
            <Input id="st-tagline" name="tagline" defaultValue={shop?.tagline ?? ""} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="st-address">{t("ঠিকানা")}</Label>
              <Input id="st-address" name="address" defaultValue={shop?.address ?? ""} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-phone">{t("ফোন নম্বর")}</Label>
              <Input id="st-phone" name="phone" inputMode="tel" defaultValue={shop?.phone ?? ""} className="num" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-whatsapp">{t("WhatsApp নম্বর")}</Label>
              <Input id="st-whatsapp" name="whatsapp" inputMode="tel" defaultValue={shop?.whatsapp ?? ""} className="num" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-email">{t("ইমেইল")}</Label>
              <Input id="st-email" name="email" type="email" defaultValue={shop?.email ?? ""} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-facebook">{t("Facebook পেজের লিংক")}</Label>
              <Input id="st-facebook" name="facebook_url" inputMode="url" placeholder="https://facebook.com/…" defaultValue={shop?.facebookUrl ?? ""} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="st-founded">{t("প্রতিষ্ঠার সাল")}</Label>
              <Input id="st-founded" name="founded_year" inputMode="numeric" placeholder={t("যেমন ২০১৫")} defaultValue={shop?.foundedYear ?? ""} className="num" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="st-footer">{t("ইনভয়েসের নিচের লেখা")}</Label>
            <Textarea id="st-footer" name="invoice_footer" rows={2} defaultValue={shop?.invoiceFooter ?? ""} />
            <p className="text-[13px] text-stone">
              {t("যেমন: “মাপের ভুল থাকলে ডেলিভারির ৭ দিনের মধ্যে জানান।”")}
            </p>
          </div>
          <SubmitButton size="lg">{t("দোকানের তথ্য সেভ করুন")}</SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}
