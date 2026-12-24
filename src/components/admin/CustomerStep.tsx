"use client";

/**
 * Step 1 of the guided order chain (কাস্টমার): get to a customer
 * without hunting through menus — search the book (Bengali digits
 * are normalized server-side), scan a barcode, or quick-create a
 * walk-in with just name + phone. Every path automatically moves
 * to step 2, the measurement page. (Today's appointments are
 * rendered server-side by the start page itself.)
 */

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Search, UserPlus } from "lucide-react";
import { BarcodeScanner, type BarcodeHit } from "@/components/BarcodeScanner";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useDt, useDashboardLocale } from "@/components/i18n/DashboardLocale";
import { digits } from "@/lib/i18n/format";

interface CustomerHit {
  id: string;
  name: string;
  phone: string;
  order_count: number;
  open_due: number;
}

export function CustomerStep() {
  const router = useRouter();
  const t = useDt();
  const locale = useDashboardLocale();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<CustomerHit[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goCustomer = (customerId: string) =>
    router.push(`/admin/start/measurement?customer=${customerId}`);

  // Live search with visible state — a silent empty box reads as broken.
  useEffect(() => {
    if (query.trim().length < 2) return;
    const controller = new AbortController();
    let alive = true;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/v1/customers?q=${encodeURIComponent(query.trim())}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        if (alive) {
          setHits(data.customers ?? []);
          setSearched(true);
        }
      } catch {
        if (alive) {
          setHits([]);
          setSearched(true);
        }
      } finally {
        if (alive) setSearching(false);
      }
    }, 220);
    return () => {
      alive = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function onScan(hit: BarcodeHit) {
    if (hit.type === "customer") return goCustomer(hit.id);
    // Appointment slip: if that person is already in the book go
    // straight to step 2, otherwise the appointments page resolves
    // the booking (খাতায় নিন) with the booking pinned at the top.
    if (hit.customerId) return goCustomer(hit.customerId);
    router.push(`/admin/appointments?focus=${hit.id}`);
  }

  async function createWalkIn() {
    setError(null);
    if (newName.trim().length < 2) return setError(t("কাস্টমারের নাম লিখুন"));
    if (!/^[0-9+\-\s]{11,17}$/.test(newPhone.trim()))
      return setError(t("সঠিক ফোন নম্বর দিন (01XXXXXXXXX)"));
    setBusy(true);
    try {
      const res = await fetch("/api/v1/customers", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name: newName.trim(), phone: newPhone.trim() }),
      });
      const data = await res.json();
      if (!res.ok && data?.error?.customer_id && data.customer) {
        toast.success(t("এই ফোনে {name} ইতিমধ্যে খাতায় আছেন — তাঁকেই নেওয়া হলো।", { name: data.customer.name }));
        return goCustomer(data.customer.id);
      }
      if (!res.ok) return setError(data?.error?.message ? t(data.error.message) : t("কাস্টমার তৈরি হয়নি"));
      toast.success(t("কাস্টমার খাতায় যোগ হয়েছে। এখন মাপ নিন।"));
      goCustomer(data.id);
    } catch {
      setError(t("নেটওয়ার্ক সমস্যা — আবার চেষ্টা করুন"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* search the book */}
      <div className="space-y-2.5">
        <Label htmlFor="flow-customer-search" className="flex items-center gap-1.5 text-[15px]">
          <Search className="size-4" /> {t("খাতায় থাকা কাস্টমার খুঁজুন (নাম বা ফোন)")}
        </Label>
        <div className="flex flex-wrap gap-2">
          <Input
            id="flow-customer-search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSearched(false);
            }}
            placeholder={t("যেমন: রহিম বা ০১৭১২…")}
            className="h-12 min-w-[200px] flex-1 text-[16px]"
            autoComplete="off"
          />
          <BarcodeScanner onResolve={onScan} />
        </div>
        {searching && <p className="text-[14px] text-stone">{t("খোঁজা হচ্ছে…")}</p>}
        {!searching && searched && hits.length === 0 && (
          <p className="text-[14px] text-stone">
            {t("এই নাম/ফোনে খাতায় কেউ নেই — নিচে নতুন কাস্টমার তৈরি করুন।")}
          </p>
        )}
        {hits.length > 0 && (
          <ul className="divide-y divide-ink/10 rounded-md border border-ink/12">
            {hits.map((c) => (
              <li key={c.id}>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => goCustomer(c.id)}
                  className="h-auto min-h-14 w-full flex-wrap justify-start gap-x-3 gap-y-1 rounded-none px-4 py-3 text-left hover:bg-gold-light/40"
                >
                  <span className="text-[16px] font-medium">{c.name}</span>
                  <span className="num text-[14px] text-ink-3">{digits(locale, c.phone.replace("+88", ""))}</span>
                  {c.order_count > 0 && (
                    <Badge variant="secondary">
                      {t("আগের অর্ডার {n}টি", { n: digits(locale, c.order_count) })}
                    </Badge>
                  )}
                  {Number(c.open_due) > 0 && (
                    <Badge variant="destructive">
                      {t("বকেয়া {amount}", { amount: digits(locale, `৳${Number(c.open_due).toLocaleString("en-US")}`) })}
                    </Badge>
                  )}
                  <span className="ml-auto text-[14px] font-medium text-gold-dark">
                    {t("এই কাস্টমার দিয়ে শুরু করুন →")}
                  </span>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Separator />

      {/* walk-in quick create */}
      <div className="space-y-2.5">
        <Label className="flex items-center gap-1.5 text-[15px]">
          <UserPlus className="size-4" /> {t("সরাসরি দোকানে এসেছেন (বুকিং নেই) — নতুন কাস্টমার")}
        </Label>
        <div className="grid gap-2.5 sm:grid-cols-[1fr_1fr_auto]">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={t("কাস্টমারের নাম")}
            aria-label={t("নতুন কাস্টমারের নাম")}
            className="h-12 text-[16px]"
          />
          <Input
            value={newPhone}
            onChange={(e) => setNewPhone(e.target.value)}
            placeholder={t("ফোন 01XXXXXXXXX")}
            inputMode="tel"
            className="num h-12 text-[16px]"
            aria-label={t("নতুন কাস্টমারের ফোন")}
          />
          <Button type="button" size="lg" className="h-12" disabled={busy} onClick={() => void createWalkIn()}>
            {busy ? t("হচ্ছে…") : t("খাতায় যোগ করে এগিয়ে যান →")}
          </Button>
        </div>
        <p className="text-[13.5px] text-stone">
          {t("শুধু নাম আর ফোনই যথেষ্ট — এরপর নিজে নিজেই মাপের পেজে চলে যাবেন।")}
        </p>
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}
