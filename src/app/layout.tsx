import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { getCustomization } from "@/server/services/customization";
import { ShopProvider } from "@/components/ShopContext";
import {
  FeedbackToaster,
  UrlFeedbackBridge,
} from "@/components/feedback/FeedbackProvider";
import { localBusinessJsonLd, pageMetadata, shopName, siteUrl } from "@/lib/seo";
import { getLocale } from "@/lib/i18n/server";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { shop } = await getPublicSiteSnapshot(locale);
  const name = shopName(shop, locale);
  return {
    ...pageMetadata(shop, { path: "/", locale }),
    title: { default: name, template: `%s · ${name}` },
    metadataBase: siteUrl(),
    manifest: "/manifest.webmanifest",
    icons: { icon: "/icon.svg", apple: "/apple-icon" },
    appleWebApp: { capable: true, title: name, statusBarStyle: "default" },
  };
}

const fontLinks = [
  // Three typefaces, by the owner's decision:
  //  - Hind Siliguri — all writing (headings, body, labels, UI).
  //  - Tiro Bangla — every displayed number (.num): Bengali digits,
  //    dates, prices, measurements, phone numbers.
  //  - IBM Plex Mono — English/Latin data only (.code): order numbers
  //    and other Latin alphanumeric codes.
  "https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@300;400;500;600;700&family=Tiro+Bangla:ital@0;1&family=IBM+Plex+Mono:wght@400;500;600&display=swap",
];

export default async function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  const locale = await getLocale();
  const [{ shop }, customization] = await Promise.all([
    getPublicSiteSnapshot(),
    getCustomization(),
  ]);
  const shopWithLogo = customization.logoUrl
    ? { ...shop, logoUrl: customization.logoUrl }
    : shop;
  return (
    <html
      lang={locale}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      style={{ "--color-gold": customization.accentColor } as React.CSSProperties}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {fontLinks.map((href) => (
          <link key={href} rel="stylesheet" href={href} />
        ))}
      </head>
      {/* suppressHydrationWarning: browser extensions inject attributes
          (e.g. __processed_*) into <body> before React loads — that is not
          a site bug, and this keeps the console clean of false warnings. */}
      <body className="antialiased" suppressHydrationWarning>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd(shopWithLogo, locale)) }}
        />
        <ShopProvider shop={shopWithLogo}>
          {children}
          <FeedbackToaster />
          <Suspense fallback={null}>
            <UrlFeedbackBridge />
          </Suspense>
        </ShopProvider>
      </body>
    </html>
  );
}
