"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useMutationFeedback } from "@/components/feedback/FeedbackProvider";
import { useDictionary, useLocale } from "@/components/public/LocaleContext";

export function LoginForm() {
  const locale = useLocale();
  const t = useDictionary();
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useMutationFeedback();

  // Server messages are Bengali; in English view map by error code so
  // no Bengali leaks into the English page (and vice versa).
  function errorText(data: { error?: { code?: string; message?: string } }, fallback: string) {
    if (locale === "bn") return data?.error?.message ?? fallback;
    switch (data?.error?.code) {
      case "SMS_NOT_CONFIGURED":
      case "SMS_FAILED":
      case "SERVICE_UNAVAILABLE":
      case "SERVICE_BUSY":
        return t.login.smsOff;
      case "PORTAL_UNAVAILABLE":
        return t.login.portalOff;
      case "EXPIRED":
        return t.login.expired;
      case "VALIDATION_ERROR":
        return t.login.invalidPhone;
      case "RATE_LIMITED":
        return t.errors.api.RATE_LIMITED;
      default:
        return fallback;
    }
  }

  async function requestOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/v1/auth/otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "request", phone }),
      });
      const data = await res.json();
      if (!res.ok) setMsg({ ok: false, title: t.login.codeFailed, text: errorText(data, t.login.tryAgain) });
      else {
        setSent(true);
        setCode("");
        setMsg({ ok: true, text: t.login.codeAccepted });
      }
    } catch {
      setMsg({ ok: false, title: t.login.networkTitle, text: t.login.tryAgain });
    } finally {
      setBusy(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch("/api/v1/auth/otp", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "verify", phone, code }),
      });
      const data = await res.json();
      if (!res.ok) setMsg({ ok: false, title: t.login.verifyFailed, text: errorText(data, t.login.codeMismatch) });
      else {
        setMsg({ ok: true, text: `${t.login.welcome}, ${data.name} — ${t.login.goingToPortal}` });
        router.push("/account");
        router.refresh();
      }
    } catch {
      setMsg({ ok: false, title: t.login.networkTitle, text: t.login.tryAgain });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={requestOtp} className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="lg-phone">{t.login.phone}</Label>
          <Input
            id="lg-phone"
            value={phone}
            onChange={(e) => { setPhone(e.target.value); setSent(false); setCode(""); }}
            inputMode="tel"
            placeholder="01XXXXXXXXX"
            className="num text-[19px]"
            autoComplete="tel"
          />
        </div>
        <Button type="submit" size="lg" className="w-full" disabled={busy || phone.trim().length < 11}>
          {busy ? t.login.sending : t.login.requestCode}
        </Button>
      </form>

      {sent && (
        <form onSubmit={verify} className="rise space-y-3">
          <Separator />
          <div className="space-y-1.5">
            <Label htmlFor="lg-code">{t.login.codeLabel}</Label>
            <Input
              id="lg-code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="------"
              className="code text-[26px] tracking-[0.4em]"
            />
          </div>
          <Button type="submit" variant="gold" size="lg" className="w-full" disabled={busy || code.length !== 6}>
            {busy ? t.login.verifying : t.login.signIn}
          </Button>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-[14px]">
            <button type="button" disabled={busy} onClick={() => requestOtp()} className="chalk-link font-medium text-gold-dark disabled:opacity-50">
              {t.login.resend}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => { setSent(false); setCode(""); setMsg(null); }}
              className="chalk-link text-ink-3 disabled:opacity-50"
            >
              {t.login.changePhone}
            </button>
          </div>
        </form>
      )}

      {msg && (
        <Alert variant={msg.ok ? "success" : "destructive"}>
          {msg.title && <AlertTitle>{msg.title}</AlertTitle>}
          <AlertDescription>{msg.text}</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
