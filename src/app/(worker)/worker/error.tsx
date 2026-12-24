"use client";

import { AdminError } from "@/components/admin/AdminError";

export default function WorkerRouteError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return <AdminError error={error} retry={retry} />;
}
