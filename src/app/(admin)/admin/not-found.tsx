import Link from "next/link";
import { LayoutDashboard, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";

export default async function AdminNotFound() {
  const t = makeDt(await getLocale());
  return (
    <div className="mx-auto max-w-xl py-10 sm:py-16">
      <Card>
        <CardContent className="space-y-4 pt-8 pb-8 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-paper-2 text-stone">
            <SearchX className="size-7" aria-hidden />
          </span>
          <div className="space-y-1.5">
            <h1 className="text-2xl">{t("এই পেজ বা তথ্যটি পাওয়া যায়নি")}</h1>
            <p className="text-[15px] leading-relaxed text-ink-3">
              {t("হয়তো তথ্যটি মুছে ফেলা হয়েছে, অথবা লিংকটি পুরনো। আজকের কাজ থেকে আবার শুরু করুন, অথবা বাঁয়ের মেনু থেকে পেজ বেছে নিন।")}
            </p>
          </div>
          <Button asChild size="lg">
            <Link href="/admin">
              <LayoutDashboard aria-hidden />
              {t("আজকের কাজে ফিরুন")}
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
