"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginStaff } from "@/app/(public)/staff-login/actions";
import { useMutationFeedback } from "@/components/feedback/FeedbackProvider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary, useLocale } from "@/components/public/LocaleContext";

export function StaffLoginForm({ initialError }: { initialError?: string }) {
  const locale = useLocale();
  const t = useDictionary().login.staff;
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useMutationFeedback(initialError ? { ok: false, text: locale === "bn" ? initialError : t.network, title: t.required } : null);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/v1/auth/staff", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ identifier, password }) });
      const result = await response.json();
      if (!response.ok) { setMessage({ ok: false, title: t.failed, text: (locale === "bn" ? result?.error?.message : undefined) || t.network }); return; }
      setMessage({ ok: true, title: t.success, text: result.name || t.redirecting });
      router.push(result.redirect);
      router.refresh();
    } catch { setMessage({ ok: false, text: t.network }); }
    finally { setBusy(false); }
  }
  return <div className="space-y-4"><form action={loginStaff} onSubmit={submit} className="space-y-4"><div className="space-y-1.5"><Label htmlFor="sl-id">{t.identifier}</Label><Input id="sl-id" name="identifier" value={identifier} onChange={(event) => setIdentifier(event.target.value)} required autoComplete="username" placeholder={t.identifierPlaceholder} /></div><div className="space-y-1.5"><Label htmlFor="sl-pass">{t.password}</Label><Input id="sl-pass" name="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required autoComplete="current-password" /></div><Button type="submit" size="lg" className="w-full" disabled={busy}>{busy ? t.verifying : t.submit}</Button></form>{message && <Alert variant={message.ok ? "success" : "destructive"}>{message.title && <AlertTitle>{message.title}</AlertTitle>}<AlertDescription>{message.text}</AlertDescription></Alert>}</div>;
}