import { ImageResponse } from "next/og";
import { getCustomization } from "@/server/services/customization";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/**
 * Home-screen icon (v21): the needle-and-thread R mark on ink,
 * ringed with the owner's accent colour. Same mark as the header
 * logo and favicon — one identity everywhere.
 */
export default async function AppleIcon() {
  const customization = await getCustomization();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0f1a2c",
          border: `6px solid ${customization.accentColor}`,
          boxSizing: "border-box",
        }}
      >
        <svg width="132" height="132" viewBox="0 0 48 48">
          <g fill="none" strokeLinecap="round">
            <path d="M15 7 L15 41" stroke="#f8f5ef" strokeWidth="3.6" />
            <ellipse cx="15" cy="10.5" rx="2.1" ry="3.4" stroke="#f8f5ef" strokeWidth="1.7" />
            <path
              d="M15 9 C26 5.5 35.5 10 34.5 17.5 C33.6 24.5 25 27.5 15 26"
              stroke="#c9961a"
              strokeWidth="3.2"
            />
            <path
              d="M24.5 27.5 L36 41"
              stroke="#c9961a"
              strokeWidth="3.2"
              strokeDasharray="0.1 5.4"
            />
            <path d="M15 7 C10 3.5 6.5 6 5 10" stroke="#c9961a" strokeWidth="2" opacity="0.85" />
          </g>
        </svg>
      </div>
    ),
    size,
  );
}
