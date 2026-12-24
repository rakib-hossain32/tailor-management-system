import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { ShopLogo } from "@/components/ShopBrand";
import { Reveal } from "@/components/public/motion/Reveal";

/**
 * Shared premium shell for customer login, registration guidance and
 * staff login (v24). One compact panel — woven-ink brand side with the
 * hero/footer stitch motif, form side beside it on tablet/desktop and
 * immediately below a slim brand strip on phone, so the form is never
 * pushed off the first screen. Light motion only (Reveal + a slowly
 * sewing dashed seam, both reduced-motion safe in globals.css).
 */
export function AuthShell({
  shopName,
  eyebrow,
  heading,
  sub,
  points,
  children,
  footer,
}: {
  shopName: string;
  eyebrow: string;
  heading: string;
  sub: string;
  points: string[];
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section className="mx-auto w-full max-w-[920px] px-4 py-8 sm:px-6 sm:py-12">
      <Reveal variant="scale">
        <div className="overflow-hidden rounded-[1.4rem] bg-[#fffefb] shadow-[0_2px_6px_rgba(15,26,44,0.05),0_30px_60px_-32px_rgba(15,26,44,0.45)] ring-1 ring-ink/10 md:grid md:grid-cols-[0.92fr_1.08fr]">
          {/* Brand side — woven fabric, stitched gold seam, chalk ring */}
          <div className="hero-fabric relative overflow-hidden px-5 py-5 text-paper sm:px-7 md:flex md:flex-col md:justify-center md:py-9">
            <svg
              aria-hidden
              viewBox="0 0 200 200"
              className="pointer-events-none absolute -right-14 -top-14 size-48 opacity-50 md:-bottom-16 md:-right-16 md:top-auto md:size-64"
            >
              <circle cx="100" cy="100" r="78" fill="none" stroke="rgba(248,245,239,0.35)" strokeWidth="1.6" strokeDasharray="3 7" className="auth-ring" />
              <circle cx="100" cy="100" r="56" fill="none" stroke="rgba(232,200,119,0.5)" strokeWidth="1.4" strokeDasharray="2 6" className="auth-ring-rev" />
            </svg>
            <div className="relative flex items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-white/8 ring-1 ring-gold/50">
                <ShopLogo size={26} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[17px] font-semibold leading-snug">{shopName}</p>
                <p className="smallcaps text-gold">{eyebrow}</p>
              </div>
            </div>
            <h1 className="relative mt-4 text-[25px] font-semibold leading-[1.3] sm:text-[29px] md:mt-6">{heading}</h1>
            <p className="relative mt-2 text-[14.5px] leading-relaxed text-paper/78">{sub}</p>
            <ul className="relative mt-4 hidden space-y-2 md:block">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-2 text-[14px] text-paper/85">
                  <span className="mt-0.5 grid size-4.5 shrink-0 place-items-center rounded-full bg-gold/20 text-gold">
                    <Check className="size-3" strokeWidth={3} />
                  </span>
                  {point}
                </li>
              ))}
            </ul>
            {/* stitched seam along the bottom edge, sewing itself */}
            <svg aria-hidden viewBox="0 0 400 12" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3 w-full">
              <line x1="0" y1="6" x2="400" y2="6" stroke="rgba(232,200,119,0.85)" strokeWidth="2" strokeDasharray="7 6" className="auth-seam" />
            </svg>
          </div>

          {/* Form side */}
          <div className="px-5 py-6 sm:px-7 sm:py-8">
            {children}
            {footer && <div className="mt-6 border-t border-dashed border-ink/15 pt-4">{footer}</div>}
          </div>
        </div>
      </Reveal>
    </section>
  );
}
