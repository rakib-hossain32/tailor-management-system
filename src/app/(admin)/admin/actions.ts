"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { AuthError, requireAdmin, requireOwnerOrManager, requireStaff, type StaffSession } from "@/lib/access";
import { ApiError } from "@/lib/api-route";
import { getAppointmentPersonId } from "@/server/queries/appointments";
import { createExpense } from "@/server/services/expenses";
import { adjustStock, createFabric } from "@/server/services/inventory";
import { createCustomer } from "@/server/services/customers";
import { createAppointment as createBooking, changeAppointmentStatus } from "@/server/services/appointments";
import { autoDistributeTasks as distribute, moveTask as transitionTask, updateAssignmentPolicy as savePolicy } from "@/server/services/tasks";
import { resolveProblemNote } from "@/server/services/worker-dashboard";
import { getAdminSiteContent, saveSiteContent } from "@/server/cms/admin";
import { parseMoneyInput } from "@/lib/units";
import { saveCustomization } from "@/server/services/customization";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";

function returnPath(form: FormData, fallback: string) {
  const path = String(form.get("return_path") ?? "");
  return /^\/(admin|worker)(\/|\?|$)/.test(path) && !path.includes("\\") ? path : fallback;
}
function flash(path: string, key: "ok" | "error", message: string): never {
  redirect(path + (path.includes("?") ? "&" : "?") + key + "=" + encodeURIComponent(message));
}
async function perform(form: FormData, fallback: string, guard: () => Promise<StaffSession>, work: (actor: StaffSession) => Promise<unknown>, message: string) {
  const t = makeDt(await getLocale());
  const path = returnPath(form, fallback);
  try {
    const actor = await guard();
    await work(actor);
  } catch (error) {
    if (error instanceof AuthError && error.status === 401) redirect("/staff-login");
    if (error instanceof AuthError || error instanceof ApiError) flash(path, "error", t(error.message));
    console.error("Admin action failed", error);
    flash(path, "error", t("তথ্য সংরক্ষণ করা যায়নি — আবার চেষ্টা করুন"));
  }
  revalidatePath("/admin", "layout"); revalidatePath("/worker", "layout"); revalidatePath("/account", "layout");
  flash(path, "ok", t(message));
}
const value = (form: FormData, key: string) => String(form.get(key) ?? "");

export async function addExpense(form: FormData): Promise<void> {
  await perform(form, "/admin/expenses", requireOwnerOrManager, (actor) => createExpense(actor, { category: value(form, "category"), amount: parseMoneyInput(form.get("amount")), date: value(form, "date"), method: value(form, "method") || "cash", note: value(form, "note") }), "খরচ সংরক্ষিত হয়েছে");
}
export async function addStockMovement(form: FormData): Promise<void> {
  await perform(form, "/admin/inventory", requireAdmin, (actor) => adjustStock(actor, value(form, "fabric_id"), parseMoneyInput(form.get("qty")), value(form, "note")), "স্টক লেজারে পরিবর্তন সংরক্ষিত হয়েছে");
}
export async function addFabric(form: FormData): Promise<void> {
  await perform(form, "/admin/inventory", requireOwnerOrManager, (actor) => createFabric(actor, {
    code: value(form, "code"), name: value(form, "name"), type: value(form, "type") || "cotton",
    color: value(form, "color"), unit: value(form, "unit") || "yard",
    costPrice: parseMoneyInput(form.get("cost_price")), sellPrice: parseMoneyInput(form.get("sell_price")),
    reorderLevel: parseMoneyInput(form.get("reorder_level")), supplier: value(form, "supplier"),
    openingStock: parseMoneyInput(form.get("opening_stock")) || 0,
  }), "নতুন কাপড় মজুতে যোগ হয়েছে");
}
export async function updateShopInfo(form: FormData): Promise<void> {
  await perform(form, "/admin/settings", requireOwnerOrManager, async (actor) => {
    const { shop } = await getAdminSiteContent(actor);
    const foundedRaw = value(form, "founded_year").trim();
    await saveSiteContent("shop", {
      ...shop,
      nameBn: value(form, "name_bn"),
      nameEn: value(form, "name_en") || value(form, "name_bn"),
      tagline: value(form, "tagline"),
      address: value(form, "address"),
      phone: value(form, "phone"),
      invoiceFooter: value(form, "invoice_footer"),
      email: value(form, "email"),
      whatsapp: value(form, "whatsapp"),
      facebookUrl: value(form, "facebook_url"),
      foundedYear: foundedRaw ? Math.round(parseMoneyInput(foundedRaw)) || null : null,
    }, actor);
    revalidatePath("/", "layout");
  }, "দোকানের তথ্য সংরক্ষিত হয়েছে — ওয়েবসাইট, সাইডবার ও রসিদে নতুন তথ্যই দেখাবে");
}

/** Weekly opening hours + holiday — drives public booking slots. */
export async function updateShopHours(form: FormData): Promise<void> {
  await perform(form, "/admin/settings", requireOwnerOrManager, async (actor) => {
    const rows = Array.from({ length: 7 }, (_, weekday) => {
      const toMinute = (raw: string, fallback: number) => {
        const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(raw);
        return match ? Number(match[1]) * 60 + Number(match[2]) : fallback;
      };
      return {
        weekday,
        closed: form.get(`closed_${weekday}`) === "on",
        opensAtMinute: toMinute(value(form, `opens_${weekday}`), 600),
        closesAtMinute: toMinute(value(form, `closes_${weekday}`), 1260),
        slotMinutes: Math.round(parseMoneyInput(form.get(`slot_${weekday}`))) || 30,
      };
    });
    await saveSiteContent("hours", rows, actor);
    revalidatePath("/", "layout");
  }, "খোলার সময় ও ছুটির দিন সংরক্ষিত হয়েছে — বুকিংয়ের স্লট এখন এ অনুযায়ী হবে");
}

/** Accent colour, logo, order defaults, receipt footer. */
export async function updateCustomization(form: FormData): Promise<void> {
  await perform(form, "/admin/settings", requireOwnerOrManager, async (actor) => {
    await saveCustomization(actor, {
      accentColor: value(form, "accent_color") || undefined,
      logoUrl: value(form, "logo_url").trim(),
      defaultDeliveryDays: Math.round(parseMoneyInput(form.get("default_delivery_days"))) || undefined,
      trialDaysBefore: Math.round(parseMoneyInput(form.get("trial_days_before"))),
      receiptFooter: value(form, "receipt_footer"),
    });
    revalidatePath("/", "layout");
  }, "চেহারা ও নিয়ম সংরক্ষিত হয়েছে — পুরো ওয়েবসাইটে প্রয়োগ হয়েছে");
}

/** SMS on/off + the four message templates. */
export async function updateSmsSettings(form: FormData): Promise<void> {
  await perform(form, "/admin/settings", requireOwnerOrManager, async (actor) => {
    await saveCustomization(actor, {
      smsEnabled: form.get("sms_enabled") === "on",
      smsTemplates: {
        orderConfirmed: value(form, "tpl_order_confirmed"),
        orderReady: value(form, "tpl_order_ready"),
        orderDelivered: value(form, "tpl_order_delivered"),
        appointmentConfirmed: value(form, "tpl_appointment_confirmed"),
      },
    });
  }, "SMS বার্তা সংরক্ষিত হয়েছে — পরের অর্ডার থেকেই নতুন লেখা যাবে");
}
export async function createAppointment(form: FormData): Promise<void> {
  await perform(form, "/admin/appointments", requireAdmin, (actor) => createBooking(actor, { name: value(form, "name"), phone: value(form, "phone"), purpose: value(form, "purpose"), garments: form.getAll("garments").map(String), date: value(form, "date"), slot: value(form, "time"), notes: value(form, "notes"), status: "confirmed" }), "অ্যাপয়েন্টমেন্ট তৈরি হয়েছে");
}
const APPOINTMENT_STATUS_MSG: Record<string, string> = {
  confirmed: "বুকিং নিশ্চিত হয়েছে — অবস্থা এখন “নিশ্চিত”।",
  done: "অ্যাপয়েন্টমেন্ট সম্পন্ন হিসেবে চিহ্নিত হয়েছে।",
  no_show: "কাস্টমার আসেননি হিসেবে চিহ্নিত হয়েছে।",
  cancelled: "বুকিং বাতিল করা হয়েছে।",
  booked: "বুকিং আবার “বুকড” অবস্থায় ফেরানো হয়েছে।",
};
export async function setAppointmentStatus(form: FormData): Promise<void> {
  const status = value(form, "status");
  await perform(
    form,
    "/admin/appointments",
    requireAdmin,
    (actor) => changeAppointmentStatus(actor, value(form, "id"), status),
    APPOINTMENT_STATUS_MSG[status] ?? "অ্যাপয়েন্টমেন্টের অবস্থা সংরক্ষিত হয়েছে",
  );
}
/**
 * One click from a booking to the customer's measurement page. The
 * booking already carries the person's name + phone, so the customer
 * record is created (or found) from the booking's person alone — the
 * admin never re-types what the customer already submitted. The
 * appointment then links itself: appointment_details joins customers
 * on person_id, so this booking (and every other booking by the same
 * person) shows the customer from now on.
 */
export async function openCustomerFromAppointment(form: FormData): Promise<void> {
  const t = makeDt(await getLocale());
  const path = returnPath(form, "/admin/appointments");
  let customerId = "";
  try {
    const actor = await requireAdmin();
    const appt = await getAppointmentPersonId(value(form, "id"));
    if (!appt) flash(path, "error", t("অ্যাপয়েন্টমেন্ট পাওয়া যায়নি"));
    const result = await createCustomer(actor, { personId: appt!.personId });
    customerId = result.id;
  } catch (error) {
    if (error instanceof AuthError && error.status === 401) redirect("/staff-login");
    if (error instanceof AuthError || error instanceof ApiError) flash(path, "error", t(error.message));
    console.error("Admin action failed", error);
    flash(path, "error", t("কাস্টমার খাতা খোলা যায়নি — আবার চেষ্টা করুন"));
  }
  revalidatePath("/admin", "layout");
  // Guided chain: booking → customer book → straight to step 2
  // (মাপ), where reuse/new measurement leads automatically to the
  // order page. No hunting through the profile tabs.
  redirect(`/admin/start/measurement?customer=${customerId}`);
}
export async function autoDistributeTasks(form: FormData): Promise<void> {
  await perform(form, "/admin/tasks", requireAdmin, (actor) => distribute(actor, value(form, "task_id") || undefined), "কাজের বণ্টন সংরক্ষিত হয়েছে");
}
export async function updateAssignmentPolicy(form: FormData): Promise<void> {
  await perform(form, "/admin", requireOwnerOrManager, (actor) => savePolicy(actor, value(form, "mode")), "কাজ বণ্টনের নীতি সংরক্ষিত হয়েছে");
}
const TASK_ACTION_MSG: Record<string, string> = {
  assign: "কারিগর বণ্টন সংরক্ষিত হয়েছে।",
  unassign: "কাজটি বণ্টন ছাড়া রাখা হয়েছে।",
  start: "কাজ শুরু হয়েছে।",
  done: "কাজ শেষ — এখন QC বাকি।",
  qc: "✓ QC পাস হয়েছে — অর্ডার পরের ধাপে এগিয়ে গেছে।",
  rework: "কাজ রিওয়ার্কে ফেরানো হয়েছে — অর্ডার ওই ধাপে ফিরে গেছে।",
  cancel: "কাজ বাতিল করা হয়েছে।",
};
export async function moveTask(form: FormData): Promise<void> {
  const action = value(form, "action");
  await perform(
    form,
    "/worker",
    requireStaff,
    (actor) => transitionTask(actor, value(form, "id"), { action, workerId: value(form, "worker_id"), note: value(form, "note") }),
    TASK_ACTION_MSG[action] ?? "কাজের পরিবর্তন সংরক্ষিত হয়েছে",
  );
}

/** Manager marks a worker problem resolved (board strip + problems page). */
export async function resolveProblem(form: FormData): Promise<void> {
  await perform(
    form,
    "/admin/problems",
    requireOwnerOrManager,
    (actor) => resolveProblemNote(actor, value(form, "id")),
    "সমস্যাটা সমাধান হিসেবে চিহ্নিত হয়েছে",
  );
}
