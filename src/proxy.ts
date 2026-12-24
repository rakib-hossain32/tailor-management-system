import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, parseLocale } from "@/lib/i18n/locale";

/**
 * Language deep-links (v19): ?lang=en / ?lang=bn stores the visitor's
 * choice in the same cookie the header switch uses, so shared and
 * search-engine (hreflang) links open in that language. Everything
 * else passes through untouched.
 */
export function proxy(request: NextRequest) {
  const lang = request.nextUrl.searchParams.get("lang");
  if (lang !== "bn" && lang !== "en") return NextResponse.next();
  const locale = parseLocale(lang);
  const headers = new Headers(request.headers);
  const existing = headers.get("cookie") ?? "";
  const kept = existing
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part && !part.startsWith(`${LOCALE_COOKIE}=`));
  kept.push(`${LOCALE_COOKIE}=${locale}`);
  headers.set("cookie", kept.join("; "));
  const response = NextResponse.next({ request: { headers } });
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  return response;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
