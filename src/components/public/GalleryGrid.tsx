"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { Reveal } from "./motion/Reveal";
import { useDictionary, useLocale } from "./LocaleContext";
import { digits } from "@/lib/i18n/format";

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  category: string;
  imageUrl: string;
}

/**
 * গ্যালারি (v20) — masonry photos you can actually touch: tap opens a
 * full-screen lightbox with prev/next, keyboard arrows, swipe,
 * captions and a counter. Hover gently zooms the photo and reveals
 * the expand chip. Transform/opacity motion only.
 */
export function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const t = useDictionary();
  const locale = useLocale();
  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);

  const step = useCallback(
    (delta: number) =>
      setOpen((current) =>
        current === null ? current : (current + delta + items.length) % items.length,
      ),
    [items.length],
  );

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, step]);

  const current = open === null ? null : items[open];

  return (
    <>
      <div className="columns-2 gap-3 sm:gap-4 lg:columns-3">
        {items.map((item, index) => (
          <Reveal key={item.id} variant="curtain" index={index % 3} className="mb-3 break-inside-avoid sm:mb-4">
            <button
              type="button"
              onClick={() => setOpen(index)}
              aria-label={`${t.gallery.openPhoto}: ${item.title}`}
              className="img-zoom group relative block w-full overflow-hidden rounded-2xl border border-ink/10 bg-ink text-left shadow-[0_16px_36px_-24px_rgba(15,26,44,0.5)]"
            >
              <Image
                src={item.imageUrl}
                alt={item.title}
                width={1200}
                height={900}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 50vw, 33vw"
                loading={index === 0 ? "eager" : "lazy"}
                className={`w-full object-cover ${
                  index % 3 === 0 ? "aspect-[4/5]" : index % 3 === 1 ? "aspect-[4/3]" : "aspect-square"
                }`}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent opacity-90 transition-opacity duration-300 group-hover:opacity-100" aria-hidden />
              <span
                className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-ink/55 text-gold-light backdrop-blur-sm transition-transform duration-300 group-hover:scale-110"
                aria-hidden
              >
                <Expand className="size-4" />
              </span>
              <span className="absolute inset-x-0 bottom-0 p-3.5 text-paper sm:p-4">
                {item.category && (
                  <span className="smallcaps mb-1 block text-gold-light">{item.category}</span>
                )}
                <span className="block text-[16px] font-semibold leading-snug sm:text-[18px]">
                  {item.title}
                </span>
                {item.caption && (
                  <span className="mt-0.5 line-clamp-2 block whitespace-pre-line text-[13px] leading-snug text-paper/80">
                    {item.caption}
                  </span>
                )}
              </span>
            </button>
          </Reveal>
        ))}
      </div>

      {current && open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={current.title}
          className="lightbox-backdrop fixed inset-0 z-[70] flex flex-col bg-ink/95 backdrop-blur-md"
          onClick={() => setOpen(null)}
          onTouchStart={(e) => {
            touchX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="flex items-center justify-between px-4 py-3 text-paper sm:px-6">
            <span className="num text-sm text-paper/70">
              {digits(locale, open + 1)} / {digits(locale, items.length)}
            </span>
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label={t.gallery.closePhoto}
              className="press flex size-11 items-center justify-center rounded-full bg-white/10 text-paper transition hover:bg-gold hover:text-ink"
            >
              <X className="size-5" />
            </button>
          </div>
          <figure
            key={current.id}
            className="lightbox-figure relative mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 pb-6 sm:px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={current.imageUrl}
              alt={current.title}
              width={1600}
              height={1200}
              sizes="(max-width: 1024px) 100vw, 896px"
              className="max-h-[68svh] w-full rounded-2xl object-contain"
            />
            <figcaption className="mt-4 text-center text-paper">
              {current.category && (
                <div className="smallcaps mb-1 text-gold">{current.category}</div>
              )}
              <div className="text-[20px] font-semibold leading-snug">{current.title}</div>
              {current.caption && (
                <p className="mx-auto mt-1 max-w-xl whitespace-pre-line text-[14.5px] leading-relaxed text-paper/75">
                  {current.caption}
                </p>
              )}
            </figcaption>
            {items.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label={t.gallery.prevPhoto}
                  className="press absolute left-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-paper backdrop-blur-sm transition hover:bg-gold hover:text-ink sm:-left-4"
                >
                  <ChevronLeft className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label={t.gallery.nextPhoto}
                  className="press absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-paper backdrop-blur-sm transition hover:bg-gold hover:text-ink sm:-right-4"
                >
                  <ChevronRight className="size-5" />
                </button>
              </>
            )}
          </figure>
        </div>
      )}
    </>
  );
}
