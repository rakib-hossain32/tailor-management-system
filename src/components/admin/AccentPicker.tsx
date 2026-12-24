"use client";

import { useState } from "react";
import { useDt } from "@/components/i18n/DashboardLocale";

const PRESETS: { name: string; value: string }[] = [
  { name: "সোনালি", value: "#c9961a" },
  { name: "গভীর সবুজ", value: "#1e7a4f" },
  { name: "নীল", value: "#2563eb" },
  { name: "বেগুনি", value: "#7c3aed" },
  { name: "মেরুন", value: "#9f1239" },
  { name: "টিল", value: "#0f766e" },
  { name: "কমলা", value: "#ea580c" },
  { name: "কালো", value: "#1f2937" },
];

/**
 * Accent colour chooser: preset swatches or any custom colour, with a
 * live mini-preview. Submits one hidden `accent_color` field.
 */
export function AccentPicker({ initial }: { initial: string }) {
  const t = useDt();
  const [value, setValue] = useState(initial);

  return (
    <div className="space-y-3">
      <input type="hidden" name="accent_color" value={value} />
      <div className="flex flex-wrap gap-2.5">
        {PRESETS.map((preset) => (
          <button
            key={preset.value}
            type="button"
            onClick={() => setValue(preset.value)}
            aria-pressed={value === preset.value}
            className={`flex min-h-11 items-center gap-2 rounded-full border bg-white py-1.5 pr-3.5 pl-1.5 text-[13.5px] font-medium transition-all ${
              value === preset.value
                ? "border-ink ring-2 ring-ink/70"
                : "border-ink/12 hover:border-ink/35"
            }`}
          >
            <span
              className="size-6 rounded-full ring-1 ring-ink/15"
              style={{ backgroundColor: preset.value }}
              aria-hidden
            />
            {t(preset.name)}
          </button>
        ))}
        <label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-full border border-ink/12 bg-white py-1.5 pr-3.5 pl-2.5 text-[13.5px] font-medium">
          {t("নিজের রং")}
          <input
            type="color"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            className="size-7 cursor-pointer rounded-full border-0 bg-transparent p-0"
            aria-label={t("নিজের পছন্দের রং বাছুন")}
          />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-ink/8 bg-paper/60 px-3.5 py-3">
        <span className="smallcaps text-stone">{t("ঝলক")}</span>
        <span
          className="rounded-lg px-3.5 py-1.5 text-[13.5px] font-semibold text-white"
          style={{ backgroundColor: value }}
        >
          {t("প্রধান বাটন")}
        </span>
        <span className="text-[14px] font-medium" style={{ color: value }}>
          {t("রঙিন লেখা")}
        </span>
        <span
          className="rounded-full px-2.5 py-0.5 text-[12.5px] font-medium"
          style={{ backgroundColor: `${value}22`, color: value }}
        >
          {t("ব্যাজ")}
        </span>
      </div>
    </div>
  );
}
