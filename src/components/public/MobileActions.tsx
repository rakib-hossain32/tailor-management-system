"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, PhoneCall } from "lucide-react";
import { useShop } from "@/components/ShopContext";
import { useDictionary } from "./LocaleContext";

/**
 * Always-visible mobile call/appointment bar — except on /book
 * itself (v22, owner: already booking there) and the auth pages
 * (v24: login/register/staff-login have their own actions).
 */
export function MobileActions() {
  const shop = useShop();
  const t = useDictionary();
  const pathname = usePathname();
  if (["/book", "/login", "/register", "/staff-login"].includes(pathname)) return null;
  return (
    <>
      <div
        className={`no-print fixed inset-x-0 bottom-0 z-40 grid ${
          shop.phone ? "grid-cols-2" : "grid-cols-1"
        } border-t border-gold/40 bg-ink text-paper shadow-2xl sm:hidden`}
      >
        {shop.phone && (
          <a href={`tel:${shop.phone}`} className="press sheen flex items-center justify-center gap-2 py-3 text-sm">
            <PhoneCall className="size-4 text-gold" />
            {t.nav.callNow}
          </a>
        )}
        <Link href="/book" className="press sheen flex items-center justify-center gap-2 bg-gold py-3 text-sm font-medium text-ink">
          <CalendarCheck className="size-4" />
          {t.nav.appointment}
        </Link>
      </div>
      <div className="h-12 sm:hidden" aria-hidden />
    </>
  );
}
