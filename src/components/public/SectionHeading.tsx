import { Reveal } from "./motion/Reveal";

/**
 * Shared public-site section heading: hairline rule + small-caps eyebrow,
 * confident title, quiet sub-line. One component so every section and
 * page speaks the same premium language.
 */
export function SectionHeading({
  eyebrow,
  title,
  sub,
  align = "left",
  dark = false,
}: {
  eyebrow?: string;
  title?: string;
  sub?: string;
  align?: "left" | "center";
  dark?: boolean;
}) {
  if (!eyebrow && !title && !sub) return null;
  const centered = align === "center";
  return (
    <Reveal variant="rise" className={centered ? "text-center" : ""}>
      {eyebrow && (
        <div
          className={`flex items-center gap-3 ${centered ? "justify-center" : ""}`}
        >
          <span
            className="reveal reveal-line h-px w-10 bg-gold"
            aria-hidden
          />
          <span
            className={`smallcaps ${dark ? "text-gold" : "text-gold-dark"}`}
          >
            {eyebrow}
          </span>
          {centered && (
            <span
              className="reveal reveal-line h-px w-10 bg-gold"
              aria-hidden
            />
          )}
        </div>
      )}
      {title && (
        <h2
          className={`mt-3 whitespace-pre-line text-[30px] font-semibold leading-[1.18] tracking-tight sm:text-[40px] ${
            dark ? "text-paper" : "text-ink"
          }`}
        >
          {title}
        </h2>
      )}
      {sub && (
        <p
          className={`mt-3 max-w-2xl whitespace-pre-line text-[16px] leading-relaxed ${
            centered ? "mx-auto" : ""
          } ${dark ? "text-paper/75" : "text-ink-3"}`}
        >
          {sub}
        </p>
      )}
    </Reveal>
  );
}
