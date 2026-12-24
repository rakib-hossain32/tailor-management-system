import { SectionHeading } from "./SectionHeading";

/**
 * Public pages are wrapped by the `(public)` route-group layout, which
 * already renders the site header, footer and mobile action bar.
 */
export function PublicPage({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={className}>{children}</div>;
}

/** Page-level heading — same premium language as section headings. */
export function SectionHead({
  eyebrow,
  title,
  sub,
}: {
  eyebrow: string;
  title: string;
  sub?: string;
}) {
  return (
    <div className="mb-10 sm:mb-12">
      <SectionHeading eyebrow={eyebrow} title={title} sub={sub} />
    </div>
  );
}
