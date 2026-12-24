import type { MetadataRoute } from "next";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { getCustomization } from "@/server/services/customization";
import { shopName } from "@/lib/seo";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const [{ shop }, customization] = await Promise.all([getPublicSiteSnapshot(), getCustomization()]);
  const name = shopName(shop);
  return {
    name,
    short_name: name,
    description: shop.tagline || undefined,
    start_url: "/",
    display: "standalone",
    lang: "bn",
    background_color: "#faf7f1",
    theme_color: customization.accentColor,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
}
