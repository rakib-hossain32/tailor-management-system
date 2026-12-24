"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toast } from "sonner";
import type { getAdminSiteContent } from "@/server/cms/admin";
import { requestJson } from "@/lib/client-api";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PAGE_BN, SECTION_KIND_BN, pageBn, sectionKindBn } from "./content-labels";
import { useDt } from "@/components/i18n/DashboardLocale";

type Dt = ReturnType<typeof useDt>;

type ContentState = Awaited<ReturnType<typeof getAdminSiteContent>>;
type Kind = "shop" | "hours" | "pages" | "sections" | "services" | "gallery" | "media";
type Field = { name: string; label: string; en?: string; type?: "text" | "email" | "number" | "textarea" | "boolean" | "media" | "select" | "lines"; required?: boolean; nullable?: boolean; options?: { value: string; label: string }[] };
const PAGES = ["home", "about", "services", "gallery", "contact", "how-it-works", "terms", "privacy"];
const KINDS: [Kind, string, string][] = [
  ["shop", "দোকানের পরিচয়", "ওয়েবসাইটে দেখানো দোকানের নাম, পরিচিতি, ঠিকানা, ফোন, লোগো ও হোম পাতার ছবি। সেটিংসের “দোকানের পরিচয়”-এর সাথে একই তথ্য — যেকোনো এক জায়গা থেকে বদলালেই হবে।"],
  ["hours", "খোলার সময়", "কোন দিন কখন খোলা/বন্ধ আর অ্যাপয়েন্টমেন্টের স্লট কত মিনিটের — ওয়েবসাইটের সময় আর বুকিং স্লট এখান থেকেই তৈরি হয়।"],
  ["pages", "পাতার শিরোনাম", "প্রতিটা পাতার (হোম, আমাদের সম্পর্কে, যোগাযোগ…) বড় শিরোনাম, ভূমিকা আর Google-এ দেখানো শিরোনাম/বিবরণ।"],
  ["sections", "পাতার লেখা", "পাতার ভিতরের সব লেখা — হিরো, সংখ্যা/পরিসংখ্যান, মতামত, সুবিধা, ধাপ, প্রশ্নোত্তর। খুঁজে বেছে সম্পাদনা করুন; প্রকাশ বন্ধ করলে ওয়েবসাইট থেকে সরে যাবে।"],
  ["services", "সার্ভিসের বিবরণ", "প্রতিটা পোশাকের কার্ডের বিবরণ, বৈশিষ্ট্যের তালিকা আর ছবি — হোম ও সার্ভিস পাতার কার্ডে ঠিক এটাই দেখায়।"],
  ["gallery", "গ্যালারি", "গ্যালারি পাতায় কোন ছবি, কী শিরোনাম/বিবরণে, কোন ক্রমে দেখাবে। ছবি আগে “ছবি” ট্যাব থেকে আপলোড করুন।"],
  ["media", "ছবি", "সব ছবির ভান্ডার — এখানে আপলোড করা ছবিই গ্যালারি, সার্ভিস কার্ড আর পাতার লেখায় বেছে নেওয়া যায়।"],
];
const DAYS = ["রবিবার", "সোমবার", "মঙ্গলবার", "বুধবার", "বৃহস্পতিবার", "শুক্রবার", "শনিবার"];
const option = (value: string, label = value) => ({ value, label });

const EN_HINT = " (English) — খালি রাখলে ইংরেজি পাতায় বাংলাটাই দেখাবে";
const enField = (t: Dt, name: string, en: string, label: string, type?: Field["type"]): Field => ({ name, en, label: t(label) + t(EN_HINT), type });
function enFieldsFor(kind: Kind, t: Dt): Field[] {
  const all: Partial<Record<Kind, Field[]>> = {
    shop: [enField(t, "enTagline", "tagline", "পরিচিতি", "textarea"), enField(t, "enAddress", "address", "ঠিকানা", "textarea")],
    pages: [enField(t, "enTitle", "title", "শিরোনাম"), enField(t, "enIntro", "intro", "ভূমিকা ", "textarea"), enField(t, "enSeoTitle", "seoTitle", "সার্চ শিরোনাম"), enField(t, "enSeoDescription", "seoDescription", "সার্চ বিবরণ", "textarea")],
    sections: [enField(t, "enHeading", "heading", "শিরোনাম"), enField(t, "enBody", "body", "মূল লেখা", "textarea"), enField(t, "enSubtitle", "subtitle", "সহশিরোনাম"), enField(t, "enLabel", "label", "ছোট লেবেল")],
    services: [enField(t, "enSummary", "summary", "বিবরণ", "textarea"), enField(t, "enFeatures", "features", "বৈশিষ্ট্য (প্রতি লাইনে একটি)", "lines")],
    gallery: [enField(t, "enTitle", "title", "শিরোনাম"), enField(t, "enCaption", "caption", "বিবরণ", "textarea"), enField(t, "enCategory", "category", "বিভাগ")],
  };
  return all[kind] ?? [];
}

function baseFieldsFor(kind: Kind, state: ContentState, t: Dt): Field[] {
  const media: Field = { name: "mediaAssetId", label: t("ছবি"), type: "media", nullable: true };
  if (kind === "shop") return [
    { name: "nameBn", label: t("দোকানের নাম (বাংলা)"), required: true }, { name: "nameEn", label: t("নাম (ইংরেজি)"), required: true },
    { name: "tagline", label: t("পরিচিতি"), type: "textarea" }, { name: "address", label: t("ঠিকানা"), type: "textarea" },
    { name: "phone", label: t("ফোন") }, { name: "email", label: t("ইমেইল"), type: "email" }, { name: "whatsapp", label: t("WhatsApp নম্বর") },
    { name: "facebookUrl", label: t("ফেসবুক লিংক") }, { name: "foundedYear", label: t("প্রতিষ্ঠার বছর"), type: "number", nullable: true },
    { name: "invoiceFooter", label: t("ইনভয়েসের নিচের লেখা"), type: "textarea" },
    { name: "logoAssetId", label: t("লোগো"), type: "media", nullable: true }, { name: "heroAssetId", label: t("হোম পাতার ছবি"), type: "media", nullable: true }, { name: "aboutAssetId", label: t("পরিচিতি পাতার ছবি"), type: "media", nullable: true },
  ];
  if (kind === "pages") return [{ name: "slug", label: t("পাতা"), type: "select", required: true, options: PAGES.map((value) => option(value, t(PAGE_BN[value] ?? value))) }, { name: "title", label: t("শিরোনাম"), required: true }, { name: "intro", label: t("ভূমিকা "), type: "textarea" }, { name: "seoTitle", label: t("সার্চ শিরোনাম") }, { name: "seoDescription", label: t("সার্চ বিবরণ"), type: "textarea" }, { name: "published", label: t("প্রকাশিত"), type: "boolean" }];
  if (kind === "sections") return [{ name: "pageSlug", label: t("পাতা"), type: "select", required: true, options: state.pages.map((page) => option(page.slug, t(pageBn(page.slug)))) }, { name: "kind", label: t("অংশের ধরন"), type: "select", required: true, options: Object.entries(SECTION_KIND_BN).map(([value, label]) => option(value, t(label))) }, { name: "heading", label: t("শিরোনাম") }, { name: "body", label: t("মূল লেখা"), type: "textarea" }, { name: "subtitle", label: t("সহশিরোনাম") }, { name: "label", label: t("ছোট লেবেল") }, { name: "position", label: t("ক্রম"), type: "number", required: true }, { name: "data", label: t("উন্নত তথ্য (সাধারণত বদলাতে হয় না)"), type: "textarea" }, media, { name: "personId", label: t("সংশ্লিষ্ট ব্যক্তি"), type: "select", nullable: true, options: state.people.map((person) => option(person.id, person.name)) }, { name: "published", label: t("প্রকাশিত"), type: "boolean" }];
  if (kind === "services") return [{ name: "garmentTypeId", label: t("পোশাক"), type: "select", required: true, options: state.garments.map((garment) => option(garment.id, garment.nameBn)) }, { name: "summary", label: t("বিবরণ"), type: "textarea" }, { name: "features", label: t("বৈশিষ্ট্য (প্রতি লাইনে একটি)"), type: "lines" }, media, { name: "featured", label: t("বিশেষ সার্ভিস হিসেবে চিহ্নিত"), type: "boolean" }];
  if (kind === "gallery") return [{ ...media, required: true, nullable: false }, { name: "title", label: t("শিরোনাম"), required: true }, { name: "caption", label: t("বিবরণ"), type: "textarea" }, { name: "category", label: t("বিভাগ") }, { name: "position", label: t("ক্রম"), type: "number", required: true }, { name: "published", label: t("প্রকাশিত"), type: "boolean" }];
  return [];
}

function fieldsFor(kind: Kind, state: ContentState, t: Dt): Field[] {
  return [...baseFieldsFor(kind, state, t), ...enFieldsFor(kind, t)];
}

function ContentForm({ kind, record = {}, state, saved }: { kind: Kind; record?: Record<string, unknown>; state: ContentState; saved: () => Promise<void> }) {
  const t = useDt();
  const [busy, setBusy] = useState(false);
  const fields = fieldsFor(kind, state, t);
  const existingId = kind === "pages" ? String(record.slug || "") : String(record.id || "");
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    const values = new FormData(event.currentTarget);
    const body: Record<string, unknown> = {};
    const en: Record<string, unknown> = {};
    for (const field of fields) {
      const value = String(values.get(field.name) ?? "");
      if (field.en) {
        en[field.en] = field.type === "lines" ? value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean) : value;
        continue;
      }
      if (kind === "sections" && field.name === "data") {
        try { body.data = JSON.parse(value || "{}"); }
        catch { toast.error(t("অতিরিক্ত তথ্যের JSON সঠিক নয়।")); setBusy(false); return; }
      } else {
        body[field.name] = field.type === "boolean" ? values.has(field.name) : field.type === "number" ? value === "" && field.nullable ? null : Number(value) : field.type === "lines" ? value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean) : value === "" && field.nullable ? null : value === "__none__" ? null : value;
      }
    }
    if (Object.keys(en).length) body.en = en;
    try {
      const update = !!existingId && ["sections", "gallery"].includes(kind);
      await requestJson(`/api/v1/admin/content/${kind}${update ? `/${encodeURIComponent(existingId)}` : ""}`, { method: update ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      toast.success(t("তথ্য সংরক্ষিত হয়েছে।")); await saved();
    } catch (error) { toast.error(error instanceof Error ? error.message : t("তথ্য সংরক্ষণ হয়নি।")); }
    finally { setBusy(false); }
  }
  async function remove() {
    if (!window.confirm(t("এই তথ্যটি সরাবেন?"))) return;
    setBusy(true);
    try { await requestJson(`/api/v1/admin/content/${kind}/${encodeURIComponent(existingId)}`, { method: "DELETE" }); toast.success(t("তথ্য সরানো হয়েছে।")); await saved(); }
    catch (error) { toast.error(error instanceof Error ? error.message : t("তথ্য সরানো যায়নি।")); }
    finally { setBusy(false); }
  }
  const enRecord: Record<string, unknown> = (kind === "shop" ? state.contentEn.shop : kind === "pages" ? state.contentEn.pages?.[String(record.slug ?? "")] : kind === "sections" ? state.contentEn.sections?.[String(record.id ?? "")] : kind === "services" ? state.contentEn.services?.[String(record.garmentTypeId ?? "")] : kind === "gallery" ? state.contentEn.gallery?.[String(record.id ?? "")] : undefined) ?? {};
  return <form onSubmit={submit} className="paper-card space-y-5 p-5 sm:p-7"><div className="grid gap-4 sm:grid-cols-2">{fields.map((field) => {
    const value = field.en ? enRecord[field.en] : kind === "sections" && field.name === "data" ? JSON.stringify(record.data ?? {}, null, 2) : record[field.name];
    if (field.type === "boolean") return <Label key={field.name} htmlFor={`cms-${field.name}`} className="flex cursor-pointer items-center gap-2"><Checkbox id={`cms-${field.name}`} name={field.name} defaultChecked={value === true} />{field.label}</Label>;
    const choices = field.type === "media" ? [{ value: "__none__", label: t("ছবি নেই (সরিয়ে দিন)") }, ...state.media.filter((asset) => asset.status === "ready").map((asset) => option(asset.id, asset.altText || asset.key))] : field.options;
    return <div key={field.name} className={`space-y-1.5 ${field.type === "textarea" || field.type === "lines" ? "sm:col-span-2" : ""}`}><Label htmlFor={`cms-${field.name}`}>{field.label}{field.required ? " *" : ""}</Label>{choices ? <Select name={field.name} required={field.required} defaultValue={String(value ?? "") || undefined}><SelectTrigger id={`cms-${field.name}`} className="w-full"><SelectValue placeholder={t("নির্বাচন করুন")} /></SelectTrigger><SelectContent>{choices.map((choice) => <SelectItem key={choice.value} value={choice.value}>{choice.label}</SelectItem>)}</SelectContent></Select> : field.type === "textarea" || field.type === "lines" ? <Textarea id={`cms-${field.name}`} name={field.name} rows={field.type === "textarea" ? 5 : 4} defaultValue={Array.isArray(value) ? value.join("\n") : String(value ?? "")} /> : <Input id={`cms-${field.name}`} name={field.name} type={field.type === "number" || field.type === "email" ? field.type : "text"} required={field.required} defaultValue={String(value ?? (field.type === "number" && !field.nullable ? 0 : ""))} />}</div>;
  })}</div><div className="flex flex-wrap gap-3"><Button type="submit" disabled={busy}>{busy ? t("সংরক্ষণ হচ্ছে…") : t("সংরক্ষণ করুন")}</Button>{existingId && ["pages", "sections", "gallery"].includes(kind) && <Button type="button" variant="destructive" disabled={busy} onClick={() => void remove()}>{kind === "pages" ? t("প্রকাশ বন্ধ করুন") : t("মুছুন")}</Button>}</div></form>;
}

const timeValue = (minute: number) => `${String(Math.floor((minute % 1440) / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
const toMinute = (value: FormDataEntryValue | null) => { const [hour, minute] = String(value).split(":").map(Number); return hour * 60 + minute; };
function HoursForm({ state, saved }: { state: ContentState; saved: () => Promise<void> }) {
  const t = useDt();
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); const values = new FormData(event.currentTarget);
    const body = DAYS.map((_, weekday) => ({ weekday, closed: values.has(`closed-${weekday}`), opensAtMinute: toMinute(values.get(`open-${weekday}`)), closesAtMinute: toMinute(values.get(`close-${weekday}`)) || 1440, slotMinutes: Number(values.get(`slot-${weekday}`)) }));
    try { await requestJson("/api/v1/admin/content/hours", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }); toast.success(t("কর্মঘণ্টা সংরক্ষিত হয়েছে।")); await saved(); }
    catch (error) { toast.error(error instanceof Error ? error.message : t("কর্মঘণ্টা সংরক্ষণ হয়নি।")); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="paper-card space-y-5 p-5"><p className="text-sm text-ink-3">{t("এই সময় অনুযায়ী অ্যাপয়েন্টমেন্টের স্লট তৈরি হবে। বন্ধের সময় 00:00 দিলে মধ্যরাত বোঝায়।")}</p>{DAYS.map((label, weekday) => { const row = state.hours.find((entry) => entry.weekday === weekday); return <fieldset key={weekday} className="grid gap-3 rounded-md border border-ink/10 p-4 sm:grid-cols-4"><legend className="px-2 font-medium">{t(label)}</legend><Label htmlFor={`closed-${weekday}`} className="flex cursor-pointer items-center gap-2"><Checkbox id={`closed-${weekday}`} name={`closed-${weekday}`} defaultChecked={row?.closed ?? true} />{t("বন্ধ")}</Label><div><Label htmlFor={`open-${weekday}`}>{t("খোলে")}</Label><Input id={`open-${weekday}`} name={`open-${weekday}`} type="time" required defaultValue={row ? timeValue(row.opensAtMinute) : ""} /></div><div><Label htmlFor={`close-${weekday}`}>{t("বন্ধ হয়")}</Label><Input id={`close-${weekday}`} name={`close-${weekday}`} type="time" required defaultValue={row ? timeValue(row.closesAtMinute) : ""} /></div><div><Label htmlFor={`slot-${weekday}`}>{t("স্লট (মিনিট)")}</Label><Input id={`slot-${weekday}`} name={`slot-${weekday}`} type="number" min={5} max={120} required defaultValue={row?.slotMinutes ?? ""} /></div></fieldset>; })}<Button disabled={busy}>{busy ? t("সংরক্ষণ হচ্ছে…") : t("কর্মঘণ্টা সংরক্ষণ করুন")}</Button></form>;
}

function MediaPanel({ state, saved }: { state: ContentState; saved: () => Promise<void> }) {
  const t = useDt();
  const [busy, setBusy] = useState(false);
  const assets = state.media.filter((asset) => asset.status !== "archived");
  async function upload(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; const data = new FormData(form);
    for (const key of ["key", "assetId"]) if (!data.get(key)) data.delete(key);
    setBusy(true);
    try { await requestJson("/api/v1/admin/media", { method: "POST", body: data }); toast.success(t("ছবি সংরক্ষিত হয়েছে।")); form.reset(); await saved(); }
    catch (error) { toast.error(error instanceof Error ? error.message : t("ছবি সংরক্ষণ হয়নি।")); }
    finally { setBusy(false); }
  }
  async function change(id: string, method: "PATCH" | "DELETE", body?: unknown) {
    if (method === "DELETE" && !window.confirm(t("এই ছবিটি মুছবেন?"))) return;
    setBusy(true);
    try { await requestJson(`/api/v1/admin/media/${id}`, { method, ...(body ? { headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : {}) }); toast.success(method === "DELETE" ? t("ছবি সরানো হয়েছে।") : t("বর্ণনা সংরক্ষিত হয়েছে।")); await saved(); }
    catch (error) { toast.error(error instanceof Error ? error.message : t("ছবির পরিবর্তন হয়নি।")); }
    finally { setBusy(false); }
  }
  return <div className="space-y-6"><form onSubmit={upload} className="paper-card space-y-4 p-5"><h2 className="text-xl">{t("ছবি আপলোড বা প্রতিস্থাপন")}</h2><div className="grid gap-4 sm:grid-cols-2"><div><Label htmlFor="media-file">{t("ছবি *")}</Label><Input id="media-file" type="file" name="file" accept="image/png,image/jpeg,image/webp" required /></div><div><Label htmlFor="media-asset">{t("প্রতিস্থাপন করুন")}</Label><Select name="assetId"><SelectTrigger id="media-asset" className="w-full"><SelectValue placeholder={t("নতুন ছবি")} /></SelectTrigger><SelectContent>{assets.map((asset) => <SelectItem key={asset.id} value={asset.id}>{asset.altText || asset.key}</SelectItem>)}</SelectContent></Select></div><div><Label htmlFor="media-key">{t("পরিচয় (ঐচ্ছিক)")}</Label><Input id="media-key" name="key" pattern="[a-z0-9][a-z0-9_-]{1,79}" /></div><div><Label htmlFor="media-alt">{t("ছবির বর্ণনা")}</Label><Input id="media-alt" name="altText" maxLength={500} /></div></div><Button disabled={busy}>{busy ? t("আপলোড হচ্ছে…") : t("ছবি আপলোড করুন")}</Button></form><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{assets.map((asset) => <article key={asset.id} className="paper-card overflow-hidden">{asset.secureUrl && <Image src={asset.secureUrl} width={800} height={600} alt={asset.altText || asset.key} sizes="(max-width: 640px) 100vw, 33vw" className="h-44 w-full object-cover" />}<div className="space-y-3 p-4"><div className="font-medium">{asset.key}</div><p className="break-all text-xs text-stone">{asset.originalFileName} · {asset.status}</p><form onSubmit={(event) => { event.preventDefault(); void change(asset.id, "PATCH", { altText: String(new FormData(event.currentTarget).get("altText") || "") }); }} className="space-y-2"><Label htmlFor={`asset-${asset.id}`}>{t("বর্ণনা")}</Label><Input id={`asset-${asset.id}`} name="altText" defaultValue={asset.altText} maxLength={500} /><div className="flex gap-2"><Button size="sm" disabled={busy}>{t("সংরক্ষণ")}</Button><Button type="button" size="sm" variant="destructive" disabled={busy} onClick={() => void change(asset.id, "DELETE")}>{t("মুছুন")}</Button></div></form></div></article>)}</div>{!assets.length && <p className="paper-card p-5 text-ink-3">{t("এখনো কোনো ছবি যোগ করা হয়নি।")}</p>}</div>;
}

export function ContentManager({ initial, initialKind = "shop" }: { initial: ContentState; initialKind?: Kind }) {
  const t = useDt();
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [kind, setKind] = useState<Kind>(initialKind);
  const [selected, setSelected] = useState("");
  const [version, setVersion] = useState(0);
  const [editorOpen, setEditorOpen] = useState(false);
  const [query, setQuery] = useState("");
  async function reload() { const result = await requestJson<{ data: ContentState }>("/api/v1/admin/content"); setState(result.data); setVersion((value) => value + 1); router.refresh(); }
  const records: { id: string; label: string; record: Record<string, unknown> }[] = kind === "pages" ? state.pages.map((row) => ({ id: row.slug, label: row.title, record: row })) : kind === "sections" ? state.sections.map((row) => ({ id: row.id, label: `${t(pageBn(row.pageSlug))} · ${t(sectionKindBn(row.kind))} — ${row.label || row.heading || row.body?.slice(0, 40) || ""}${row.published ? "" : t(" (প্রকাশ বন্ধ)")}`, record: row })) : kind === "services" ? state.services.map((row) => ({ id: row.garmentTypeId, label: state.garments.find((garment) => garment.id === row.garmentTypeId)?.nameBn || row.garmentTypeId, record: row })) : kind === "gallery" ? state.gallery.map((row) => ({ id: row.id, label: row.title, record: row })) : [];
  const record = kind === "shop" ? state.shop || {} : records.find((row) => row.id === selected)?.record || {};
  const recordKind = !["shop", "hours", "media"].includes(kind);
  const kindLabel = KINDS.find(([value]) => value === kind)?.[1] ?? "";
  const kindPurpose = KINDS.find(([value]) => value === kind)?.[2] ?? "";
  return <div className="space-y-6"><p className="rounded-xl bg-gold-light/40 px-4 py-3 text-[15px] leading-relaxed text-ink-2">{t("ওয়েবসাইটে যা যা দেখা যায় সবই এখান থেকে বদলানো যায় — কোনো লেখাই স্থির নয়। হোম পাতার সংখ্যা (যেমন “৩২+ বছর”) পাবেন")} <b>{t("পাতার লেখা → হোম পাতা · সংখ্যা/পরিসংখ্যান")}</b>{t("-এ, কাস্টমারের মতামত পাবেন")} <b>{t("কাস্টমারের মতামত")}</b>{t("-এ। যা দেখাতে চান না, সম্পাদনায় গিয়ে")} <b>{t("প্রকাশিত")}</b> {t("বন্ধ করে দিন বা মুছে ফেলুন। প্রতিটি লেখার পাশে")} <b>English</b> {t("ঘর আছে — ইংরেজি পাতায় ঠিক সেটাই দেখাবে, খালি রাখলে বাংলাটাই দেখাবে।")}</p><nav className="flex flex-wrap gap-2" aria-label={t("সাইটের তথ্য")}><>{KINDS.map(([value, label]) => <Button key={value} variant={kind === value ? "default" : "outline"} aria-pressed={kind === value} onClick={() => { setKind(value); setSelected(""); setEditorOpen(false); setQuery(""); }}>{t(label)}</Button>)}</></nav><p className="rounded-xl border border-gold/40 bg-gold-light/30 px-4 py-3 text-[15px] leading-relaxed text-ink-2"><b>{t(kindLabel)}:</b> {t(kindPurpose)}</p>{recordKind && <div className="flex flex-wrap items-end gap-3"><div className="min-w-0 flex-1"><Label htmlFor="content-search">{t("খুঁজুন (যেমন: মতামত, সংখ্যা, হোম)")}</Label><Input id="content-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("লেখা খুঁজুন…")} className="mb-2" /><Label htmlFor="content-record">{t("তথ্য নির্বাচন করুন")}</Label><Select value={selected === "" ? "__new__" : selected} onValueChange={(value) => { setSelected(value === "__new__" ? "" : value); setEditorOpen(true); }}><SelectTrigger id="content-record" className="w-full"><SelectValue placeholder={t("নতুন তথ্য")} /></SelectTrigger><SelectContent><SelectItem value="__new__">{t("নতুন তথ্য")}</SelectItem>{records.filter((row) => !query || row.label.includes(query)).map((row) => <SelectItem key={row.id} value={row.id}>{row.label}</SelectItem>)}</SelectContent></Select></div><Button variant="outline" onClick={() => { setSelected(""); setEditorOpen(true); }}>{t("নতুন যোগ করুন")}</Button>{selected !== "" && <Button onClick={() => setEditorOpen(true)}>{t("সম্পাদনা করুন")}</Button>}</div>}{kind === "media" ? <MediaPanel key={`media-${version}`} state={state} saved={reload} /> : kind === "hours" ? <HoursForm key={`hours-${version}`} state={state} saved={reload} /> : kind === "shop" ? <ContentForm key={`shop-${version}`} kind={kind} record={record} state={state} saved={reload} /> : <><p className="paper-card p-5 text-ink-3">{t("তালিকা থেকে একটি তথ্য বেছে নিলে বা “নতুন যোগ করুন” চাপলে সম্পাদনার মডাল খুলবে — পেজের নিচে আর কোনো ফর্ম খোলে না।")}</p><Dialog open={editorOpen} onOpenChange={setEditorOpen}><DialogContent className="max-h-[92vh] w-[94vw] max-w-2xl overflow-y-auto p-0"><DialogHeader className="px-6 pt-5"><DialogTitle>{t(selected ? "{kind} — সম্পাদনা" : "{kind} — নতুন যোগ", { kind: t(kindLabel) })}</DialogTitle><DialogDescription>{t("তথ্য পূরণ করে সংরক্ষণ করুন — সংরক্ষণ হলে মডাল নিজে থেকে বন্ধ হয়ে যাবে।")}</DialogDescription></DialogHeader><div className="px-2 pb-2"><ContentForm key={`${kind}-${selected}-${version}`} kind={kind} record={record} state={state} saved={async () => { await reload(); setEditorOpen(false); }} /></div></DialogContent></Dialog></>}</div>;
}
