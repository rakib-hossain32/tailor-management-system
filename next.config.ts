import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }] },
  // pdfkit reads its standard-font metrics from disk at runtime; it must
  // run from node_modules, not from the bundled server output.
  serverExternalPackages: ["pdfkit"],
  // Industry-standard security headers (v18 test pass). CSP is limited to
  // frame-ancestors so it cannot break inline styles/scripts the app uses;
  // camera stays allowed for the staff barcode scanner.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
