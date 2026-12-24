import { ImageResponse } from "next/og";
import { getPublicSiteSnapshot } from "@/server/cms/service";
import { getCustomization } from "@/server/services/customization";
import { shopName } from "@/lib/seo";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Home-screen icon: shop initial on the owner's accent colour. */
export default async function AppleIcon() {
  const [{ shop }, customization] = await Promise.all([getPublicSiteSnapshot(), getCustomization()]);
  const initial = shopName(shop).trim().charAt(0) || "ট";
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: customization.accentColor,
          color: "#fffaf0",
          fontSize: 104,
          fontWeight: 700,
        }}
      >
        {initial}
      </div>
    ),
    size,
  );
}
