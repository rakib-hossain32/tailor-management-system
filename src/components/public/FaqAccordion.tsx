"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

/**
 * সাধারণ প্রশ্ন — single-open accordion (v20). Opening one answer
 * closes the others, and the panel animates its height smoothly
 * (grid-rows transition in globals.css) instead of the whole grid
 * jumping/growing the way the old per-card FAQ did.
 */
export function FaqAccordion({
  items,
}: {
  items: { id: string; heading: string; body: string }[];
}) {
  const [open, setOpen] = useState<string | null>(items[0]?.id ?? null);
  if (!items.length) return null;
  return (
    <div className="luxe divide-y divide-ink/8 overflow-hidden">
      {items.map((item) => {
        const isOpen = open === item.id;
        return (
          <div key={item.id}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpen(isOpen ? null : item.id)}
              className="press flex min-h-12 w-full items-center justify-between gap-3 px-4 py-3.5 text-left sm:px-5"
            >
              <span className={`text-[15.5px] font-medium leading-snug transition-colors ${isOpen ? "text-gold-dark" : "text-ink"}`}>
                {item.heading}
              </span>
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                  isOpen ? "rotate-180 bg-gold text-ink" : "bg-paper-2 text-gold-dark"
                }`}
                aria-hidden
              >
                <ChevronDown className="size-4" />
              </span>
            </button>
            <div className="accordion-panel" data-open={isOpen}>
              <div>
                <p className="whitespace-pre-line px-4 pb-4 text-[14.5px] leading-relaxed text-ink-3 sm:px-5">
                  {item.body}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
