"use client";

import { useState } from "react";
import { Logo } from "@/components/Logo";
import { useShop } from "@/components/ShopContext";

/**
 * Owner logo with a safe fallback (v34): if the settings logo URL is
 * dead, the broken-image icon and its alt text must never show in the
 * header chip (the alt used to wrap outside the beige box on phone) —
 * fall back to the built-in Logo mark instead. The shop name always
 * sits beside the chip, so the img itself is decorative (alt="").
 */
export function BrandMark({ logoUrl, name, size = 28, className = "" }: { logoUrl?: string | null; name?: string; size?: number; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  if (!logoUrl || failedSrc === logoUrl) {
    return <Logo size={size} className={className} label={name || "লোগো"} />;
  }
  return (
    // Owner-supplied logo from settings; plain img so any URL works and a
    // non-Cloudinary host can never crash the page (v18 test pass).
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={logoUrl}
      alt=""
      aria-hidden
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`block shrink-0 object-contain ${className}`}
      onError={() => setFailedSrc(logoUrl)}
      ref={(node) => {
        // The error can fire before hydration; catch an already-dead
        // cached image here so the fallback still takes over.
        if (node && node.complete && node.naturalWidth === 0) setFailedSrc(logoUrl);
      }}
    />
  );
}

export function ShopLogo({ size = 28, className = "" }: { size?: number; className?: string }) {
  const shop = useShop();
  return <BrandMark logoUrl={shop.logoUrl} name={shop.nameBn || shop.nameEn || "লোগো"} size={size} className={className} />;
}

export function ShopName() {
  const shop = useShop();
  return <>{shop.nameBn || shop.nameEn}</>;
}

export function ShopContactLine({ className = "" }: { className?: string }) {
  const shop = useShop();
  return shop.phone ? <a href={`tel:${shop.phone}`} className={className}>{shop.phone}</a> : null;
}

export function ShopPrintDetails({ footer = false }: { footer?: boolean }) {
  const shop = useShop();
  return <span className="whitespace-pre-line">{footer ? shop.invoiceFooter : [shop.address, shop.phone, shop.email].filter(Boolean).join(" · ")}</span>;
}
