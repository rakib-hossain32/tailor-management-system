"use client";

import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ComponentProps } from "react";
import { useDt } from "@/components/i18n/DashboardLocale";

/**
 * Submit button for server-action forms: shows a spinner + Bengali
 * pending text and disables itself while the action runs, so a slow
 * phone connection can never double-submit (double payment, double
 * expense…). Drop-in replacement for <Button type="submit">.
 */
export function SubmitButton({
  children,
  pendingText = "সংরক্ষণ হচ্ছে…",
  disabled,
  ...props
}: ComponentProps<typeof Button> & { pendingText?: string }) {
  const { pending } = useFormStatus();
  const t = useDt();
  return (
    <Button type="submit" disabled={disabled || pending} aria-busy={pending} {...props}>
      {pending ? (
        <>
          <Loader2 className="animate-spin" aria-hidden />
          {t(pendingText)}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
