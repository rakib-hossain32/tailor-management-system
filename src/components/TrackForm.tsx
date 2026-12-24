"use client";

import { useState } from "react";
import { SearchCheck } from "lucide-react";
import { toast } from "sonner";
import { useMutationError } from "@/components/feedback/FeedbackProvider";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useDictionary, useLocale } from "@/components/public/LocaleContext";
import { dateLong, money } from "@/lib/i18n/format";

interface TrackResult {
  order_no: string;
  status: string;
  status_label_bn: string;
  progress_step: number;
  steps: string[];
  delivery_date: string;
  trial_date: string | null;
  due_amount: number;
  urgent: boolean;
}

export function TrackForm({ compact = false }: { compact?: boolean }) {
  const locale = useLocale();
  const t = useDictionary();
  const [phone, setPhone] = useState("");
  const [orderNo, setOrderNo] = useState("");
  const [result, setResult] = useState<TrackResult | null>(null);
  const [error, setError] = useMutationError();
  const [busy, setBusy] = useState(false);

  async function runTrack(p: string, o: string) {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/v1/public/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ phone: p, order_no: o }),
      });
      const data = await res.json();
      if (!res.ok) setError(t.errors.api[data?.error?.code ?? ""] ?? (locale === "bn" ? data?.error?.message : undefined) ?? t.track.notFound);
      else { setResult(data as TrackResult); toast.success(t.track.found); }
    } catch {
      setError(t.track.network);
    } finally {
      setBusy(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    await runTrack(phone, orderNo);
  }

  return (
    <div className={compact ? "" : "luxe p-5 sm:p-6"}>
      {/* v26: both inputs and the button are exactly the same
          height/radius and the two fields equal width — one was
          h-12, the other the default h-11, which read as a small
          box beside a big one on /track and the home section. */}
      <form onSubmit={submit} className="grid gap-3.5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="tr-phone">{t.track.mobile}</Label>
          <Input
            id="tr-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            placeholder="01XXXXXXXXX"
            className="num h-12 rounded-xl text-base"
          />
        </div>
        <div className="min-w-0 space-y-1.5">
          <Label htmlFor="tr-order">{t.track.orderNo}</Label>
          <Input
            id="tr-order"
            value={orderNo}
            onChange={(e) => setOrderNo(e.target.value.toUpperCase())}
            placeholder={t.track.orderNoHint}
            className="num h-12 rounded-xl text-base uppercase"
          />
        </div>
        <Button
          type="submit"
          variant="gold"
          disabled={busy}
          className="h-12 w-full whitespace-nowrap rounded-xl px-7 text-base sm:w-auto"
        >
          <SearchCheck className="size-4" />
          {busy ? t.track.searching : t.track.track}
        </Button>
      </form>

      {error && (
        <div className="mt-4">
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-lg border border-gold/40 bg-paper/70 p-5 rise">
          <div className="flex flex-wrap items-center gap-3">
            <span className="code text-[21px] font-semibold text-ink">{result.order_no}</span>
            <Badge variant="gold" className="text-[14px]">
              {t.track.status[result.status] ?? result.status_label_bn}
            </Badge>
            {result.urgent && <Badge variant="destructive">{t.track.urgent}</Badge>}
          </div>

          <ol className="mt-5 grid grid-cols-4 gap-2">
            {t.track.steps.map((s, i) => {
              const done = i <= result.progress_step;
              const current = i === result.progress_step;
              return (
                <li key={s}>
                  <div
                    className={`h-2.5 rounded-full transition-colors ${
                      done ? "bg-gold" : "bg-ink/12"
                    } ${current ? "ring-2 ring-gold/40" : ""}`}
                  />
                  <div
                    className={`mt-2 text-[13px] leading-snug ${
                      current ? "font-semibold text-ink" : done ? "text-ink-3" : "text-stone"
                    }`}
                  >
                    {s}
                  </div>
                </li>
              );
            })}
          </ol>

          <dl className={`mt-5 grid gap-4 border-t border-dashed border-ink/15 pt-4 ${result.trial_date ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            <div>
              <dt className="smallcaps text-stone">{t.track.deliveryDate}</dt>
              <dd className="num mt-0.5 text-[17px] font-medium">{dateLong(locale, result.delivery_date)}</dd>
            </div>
            {result.trial_date && (
              <div>
                <dt className="smallcaps text-stone">{t.track.trialDate}</dt>
                <dd className="num mt-0.5 text-[17px] font-medium">{dateLong(locale, result.trial_date)}</dd>
              </div>
            )}
            <div>
              <dt className="smallcaps text-stone">{t.track.due}</dt>
              <dd
                className={`num mt-0.5 text-[17px] font-semibold ${
                  result.due_amount > 0 ? "text-chalk" : "text-[#1D6B3F]"
                }`}
              >
                {money(locale, result.due_amount)}
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-[12.5px] text-stone">
            {t.track.privacyNote}
          </p>
        </div>
      )}
    </div>
  );
}
