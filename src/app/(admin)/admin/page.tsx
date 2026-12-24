import { SubmitButton } from "@/components/admin/SubmitButton";
import { requireAdminPage } from "@/lib/page-auth";
import Link from "next/link";
import { Sparkles, Scissors, CheckCircle2, Clock, Users } from "lucide-react";
import { QuickActions } from "@/components/QuickActions";
import { BarcodeScanner } from "@/components/BarcodeScanner";
import {
  countNewBookings,
  getAssignmentPolicySetting,
  listExpenseAmountsOn,
  listActiveWorkers,
  listAllFabrics,
  listDashboardOrderItems,
  listDashboardOrders,
  listOpenDashboardTasks,
  listPaymentAmountsSince,
} from "@/server/queries/dashboard";
import { StatusBadge, DueBadge, UrgentBadge } from "@/components/StatusBadge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { dateShort, daysUntil, isoDate, startOfToday } from "@/lib/format";
import { getLocale } from "@/lib/i18n/server";
import { makeDt } from "@/lib/i18n/dashboard";
import { dateLong, digits, money, relativeDay } from "@/lib/i18n/format";
import { listUpcomingAppointments } from "@/server/services/appointment-lists";
import { countProblemNotes, listLiveWork, listProblemNotes } from "@/server/services/worker-dashboard";
import { dhakaDate, dhakaDayRange } from "@/lib/appointments";
import { isOverdue } from "@/lib/order-status";
import { autoDistributeTasks, moveTask, updateAssignmentPolicy } from "./actions";

export const dynamic = "force-dynamic";

const STAGE_BN: Record<string, string> = {
  cutting: "কাটিং",
  stitching: "সেলাই",
  finishing: "ফিনিশিং",
  buttoning: "বোতাম",
  alteration: "সংশোধন",
};

const ROLE_BN: Record<string, string> = {
  cutting: "কাটার",
  stitching: "সেলাই কারিগর",
  finishing: "ফিনিশার",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  await requireAdminPage();
  const locale = await getLocale();
  const tr = makeDt(locale);
  const sp = await searchParams;
  const today = startOfToday();
  const todayISO = isoDate(today);
  const in3 = isoDate(new Date(today.getTime() + 3 * 86_400_000));

  const [
    rows,
    itemRows,
    todayPayments,
    apptRows,
    fabricRows,
    allWorkers,
    openTasks,
    policySetting,
    todayExpenses,
    problemTotal,
    latestProblems,
    liveWork,
    newBookingCount,
  ] = await Promise.all([
    listDashboardOrders(),
    listDashboardOrderItems(),
    listPaymentAmountsSince(today),
    // Upcoming (today onward), NOT today-only: customers book for
    // future days, and a today-only list made fresh bookings invisible.
    listUpcomingAppointments(8),
    listAllFabrics(),
    listActiveWorkers(),
    listOpenDashboardTasks(),
    getAssignmentPolicySetting(),
    listExpenseAmountsOn(todayISO),
    countProblemNotes(),
    listProblemNotes({ limit: 3 }),
    listLiveWork(),
    countNewBookings(dhakaDayRange(dhakaDate()).start),
  ]);

  const savedPolicy = ((policySetting?.value as { mode?: string } | undefined)?.mode ?? "auto") as
    | "auto"
    | "manual"
    | "unassigned";

  const itemsByOrder = new Map<string, typeof itemRows>();
  for (const it of itemRows) {
    const key = it.oi.orderId;
    if (!itemsByOrder.has(key)) itemsByOrder.set(key, []);
    itemsByOrder.get(key)!.push(it);
  }

  const active = rows.filter((r) => !["delivered", "cancelled"].includes(r.o.status));
  const newToday = rows.filter((r) => r.o.orderDate === todayISO);
  const dueToday = active.filter((r) => r.o.deliveryDate === todayISO);
  const overdue = active.filter((r) => isOverdue(r.o.status, r.o.deliveryDate));
  const incomeToday = todayPayments.reduce((s, p) => s + Number(p.amount), 0);
  const expenseToday = todayExpenses.reduce((s, e) => s + Number(e.amount), 0);
  const totalDue = active.reduce((s, r) => s + Number(r.o.dueAmount), 0);

  const ledger = [
    ...overdue.sort((a, b) => a.o.deliveryDate.localeCompare(b.o.deliveryDate)),
    ...active
      .filter((r) => !overdue.includes(r))
      .filter((r) => r.o.deliveryDate <= in3)
      .sort((a, b) => a.o.deliveryDate.localeCompare(b.o.deliveryDate)),
    ...active
      .filter((r) => r.o.deliveryDate > in3)
      .sort((a, b) => a.o.deliveryDate.localeCompare(b.o.deliveryDate)),
  ].slice(0, 12);

  const lowStock = fabricRows
    .filter((f) => Number(f.stockQty) <= Number(f.reorderLevel))
    .sort((a, b) => Number(a.stockQty) - Number(b.stockQty));

  const workerById = new Map(allWorkers.map((w) => [w.id, w]));
  const loadByWorkerId = new Map<string, number>();
  for (const w of allWorkers) loadByWorkerId.set(w.id, 0);
  for (const row of openTasks) {
    if (row.t.status === "done") continue;
    if (row.t.workerId && loadByWorkerId.has(row.t.workerId)) {
      loadByWorkerId.set(row.t.workerId, (loadByWorkerId.get(row.t.workerId) ?? 0) + 1);
    }
  }

  const assignableTasks = openTasks.filter((r) => r.t.status !== "done");
  const unassignedTasks = assignableTasks.filter((r) => !r.t.workerId);
  const displayTasks = [
    ...unassignedTasks,
    ...assignableTasks.filter((r) => Boolean(r.t.workerId)),
  ].slice(0, 8);

  // ---- আজকের কাজ: one tap from the dashboard to the right page ----
  const todayAppts = apptRows.filter(
    (a) => isoDate(new Date(a.startsAt)) === todayISO && !["done", "cancelled", "no_show"].includes(a.status),
  );
  const trialToday = active.filter(
    (r) => r.o.status === "trial_ready" || (r.o.trialDate === todayISO && r.o.status !== "ready"),
  );
  const qcWaiting = openTasks.filter((r) => r.t.status === "done");
  const dueOrders = active
    .filter((r) => Number(r.o.dueAmount) > 0)
    .sort((a, b) => a.o.deliveryDate.localeCompare(b.o.deliveryDate))
    .slice(0, 5);
  const newBookings = apptRows.filter((a) => a.status === "booked").slice(0, 5);
  const newOrders = [...newToday]
    .sort((a, b) => new Date(b.o.createdAt).getTime() - new Date(a.o.createdAt).getTime())
    .slice(0, 5);
  const overdueRows = [...overdue]
    .sort((a, b) => a.o.deliveryDate.localeCompare(b.o.deliveryDate))
    .slice(0, 5);
  const todayWorkCount =
    newBookings.length +
    newOrders.length +
    todayAppts.length +
    trialToday.length +
    dueToday.length +
    qcWaiting.length +
    latestProblems.length +
    overdueRows.length +
    dueOrders.length;

  const kpis = [
    { label: tr("আজকের নতুন অর্ডার"), value: digits(locale, newToday.length), sub: tr("নতুন এন্ট্রি"), href: "/admin/orders" },
    { label: tr("নতুন বুকিং"), value: digits(locale, newBookingCount), sub: tr("নিশ্চিত করা বাকি"), href: "/admin/appointments", alert: newBookingCount > 0 },
    { label: tr("আজ ডেলিভারি"), value: digits(locale, dueToday.length), sub: tr("হাতে দিতে হবে"), href: "/admin/orders" },
    { label: tr("দেরি হওয়া অর্ডার"), value: digits(locale, overdue.length), sub: tr("দেরি হয়েছে"), href: "/admin/orders/overdue", alert: overdue.length > 0 },
    { label: tr("QC বাকি"), value: digits(locale, qcWaiting.length), sub: tr("যাচাই বাকি"), href: "/admin/tasks", alert: qcWaiting.length > 0 },
    { label: tr("কারিগরের সমস্যা"), value: digits(locale, problemTotal), sub: tr("সমাধান বাকি"), href: "/admin/problems", alert: problemTotal > 0 },
    { label: tr("এখন কাজ চলছে"), value: digits(locale, liveWork.length), sub: tr("কারিগর কাজে আছেন"), href: "/admin/tasks" },
    { label: tr("আজকের আয়"), value: money(locale, incomeToday), sub: tr("ক্যাশ + ডিজিটাল"), href: "/admin/payments" },
    { label: tr("আজকের খরচ"), value: money(locale, expenseToday), sub: tr("দৈনন্দিন খরচ"), href: "/admin/expenses" },
    { label: tr("মোট বকেয়া"), value: money(locale, totalDue), sub: tr("{n}টি খোলা অর্ডার", { n: digits(locale, active.length) }), href: "/admin/payments" },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="smallcaps text-stone">{tr("ড্যাশবোর্ড")}</div>
          <h1 className="mt-1 text-3xl sm:text-4xl">{tr("আজকের কাজ")}</h1>
          <p className="mt-1 text-[15px] text-ink-3">
            {digits(locale, dateShort(today))} · {tr("শুক্রবার ছুটি বাদে প্রতিদিন সকাল ১০টা – রাত ৯টা")}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <BarcodeScanner />
          <Button asChild size="default">
            <Link href="/admin/start">{tr("+ নতুন অর্ডার নিন")}</Link>
          </Button>
          <Button asChild variant="outline" size="default">
            <Link href="/admin/tasks">{tr("কাজ বণ্টন ও QC")}</Link>
          </Button>
          <QuickActions />
        </div>
      </header>

      {(sp.ok || sp.error) && (
        <Alert variant={sp.error ? "destructive" : "success"}>
          <AlertDescription>{sp.error ?? sp.ok}</AlertDescription>
        </Alert>
      )}

      {/* KPI Strip */}
      <Card className="overflow-hidden">
        <div className="ticks-h h-1.5" />
        <div className="kpi-strip grid grid-cols-2 divide-ink/10 sm:grid-cols-3 lg:grid-cols-5">
          {kpis.map((k) => (
            <Link key={k.label} href={k.href} className="border-b border-ink/10 bg-white px-5 py-4 transition-colors hover:bg-gold-light/30">
              <div className="smallcaps text-stone">{k.label}</div>
              <div
                className={`num mt-1.5 leading-none ${
                  k.alert ? "text-chalk" : "text-ink"
                }`}
              >
                {k.value}
              </div>
              <div className="mt-1.5 text-[13px] text-ink-3">{k.sub}</div>
            </Link>
          ))}
        </div>
      </Card>

      {/* ==================== আজকের কাজ — one tap to the right page ==================== */}
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-3.5">
          <div>
            <CardTitle className="text-xl">{tr("আজকের কাজ")}</CardTitle>
            <CardDescription>
              {todayWorkCount > 0
                ? tr("প্রতিটা সারিতে চাপ দিলেই ঠিক পেজে যাবেন — খুঁজতে হবে না।")
                : tr("আজকের জন্য জরুরি কিছু নেই।")}
            </CardDescription>
          </div>
          <Button asChild variant="gold">
            <Link href="/admin/start">{tr("+ নতুন অর্ডার নিন করুন")}</Link>
          </Button>
        </CardHeader>
        <CardContent className="pt-3">
          {todayWorkCount === 0 ? (
            <p className="py-4 text-[14.5px] text-ink-3">
              {tr("আজ কোনো বুকিং, ট্রায়াল, ডেলিভারি বা QC বাকি নেই।")}
            </p>
          ) : (
            <ul className="divide-y divide-ink/10">
              {newBookings.map((a) => (
                <li key={`newbook-${a.id}`}>
                  <Link
                    href="/admin/appointments"
                    className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 py-2.5 hover:bg-gold-light/30"
                  >
                    <Badge variant="gold">{tr("নতুন বুকিং")}</Badge>
                    <span className="font-medium">{a.name}</span>
                    <span className="text-[13.5px] text-ink-3">
                      <span className="num">{digits(locale, dateShort(a.startsAt))}</span>
                      {" · "}
                      <span className="num">
                        {digits(locale, new Date(a.startsAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }))}
                      </span>
                      {" · "}
                      {tr(a.purpose)}
                    </span>
                    <span className="ml-auto text-[14px] font-medium text-gold-dark">{tr("নিশ্চিত করুন →")}</span>
                  </Link>
                </li>
              ))}
              {newOrders.map(({ o, c }) => (
                <li key={`neworder-${o.id}`}>
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 py-2.5 hover:bg-gold-light/30"
                  >
                    <Badge variant="info">{tr("নতুন অর্ডার")}</Badge>
                    <span className="code font-medium">{o.orderNo}</span>
                    <span className="text-[13.5px] text-ink-3">
                      {c.name} · {tr("ডেলিভারি")} <span className="num">{digits(locale, dateShort(o.deliveryDate))}</span>
                    </span>
                    <span className="num ml-auto font-medium">{money(locale, o.total)}</span>
                  </Link>
                </li>
              ))}
              {latestProblems.map((n) => (
                <li key={`problem-${n.id}`}>
                  <Link
                    href="/admin/problems"
                    className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 py-2.5 hover:bg-gold-light/30"
                  >
                    <Badge variant="destructive">{tr("কারিগরের সমস্যা")}</Badge>
                    <span className="min-w-0 flex-1 truncate font-medium">{n.note}</span>
                    <span className="text-[13.5px] text-ink-3">
                      {n.workerName ?? ""}
                      {n.orderNo && <> · <span className="code">{n.orderNo}</span></>}
                    </span>
                    <span className="ml-auto text-[14px] font-medium text-gold-dark">{tr("সব সমস্যা দেখুন →")}</span>
                  </Link>
                </li>
              ))}
              {overdueRows.map(({ o, c }) => (
                <li key={`overdue-${o.id}`}>
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 py-2.5 hover:bg-gold-light/30"
                  >
                    <Badge variant="destructive">{tr("দেরি হয়েছে")}</Badge>
                    <span className="code font-medium">{o.orderNo}</span>
                    <span className="text-[13.5px] text-ink-3">
                      {c.name} · {tr("ডেলিভারি ছিল")} <span className="num">{digits(locale, dateShort(o.deliveryDate))}</span>
                    </span>
                    <span className="ml-auto text-[14px] font-medium text-gold-dark">{tr("অর্ডার খুলুন →")}</span>
                  </Link>
                </li>
              ))}
              {todayAppts.map((a) => (
                <li key={`appt-${a.id}`}>
                  <Link
                    href={a.customerId ? `/admin/start/measurement?customer=${a.customerId}` : "/admin/start"}
                    className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 py-2.5 hover:bg-gold-light/30"
                  >
                    <Badge variant="gold">{tr("আজকের বুকিং")}</Badge>
                    <span className="font-medium">{a.name}</span>
                    <span className="text-[13.5px] text-ink-3">
                      <span className="num">
                        {digits(locale, new Date(a.startsAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Dhaka" }))}
                      </span>
                      {" · "}
                      {tr(a.purpose)}
                    </span>
                    <span className="ml-auto text-[14px] font-medium text-gold-dark">{tr("মাপ ও অর্ডার →")}</span>
                  </Link>
                </li>
              ))}
              {qcWaiting.map(({ t, orderId, orderNo, garment }) => (
                <li key={`qc-${t.id}`}>
                  <Link
                    href={`/admin/orders/${orderId}#work`}
                    className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 py-2.5 hover:bg-gold-light/30"
                  >
                    <Badge variant="warning">{tr("QC বাকি")}</Badge>
                    <span className="code font-medium">{orderNo}</span>
                    <span className="text-[13.5px] text-ink-3">
                      {tr("{garment} — {stage} শেষ, যাচাই বাকি", { garment, stage: tr(STAGE_BN[t.stage] ?? t.stage) })}
                    </span>
                    <span className="ml-auto text-[14px] font-medium text-gold-dark">{tr("QC করুন →")}</span>
                  </Link>
                </li>
              ))}
              {trialToday.map(({ o, c }) => (
                <li key={`trial-${o.id}`}>
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 py-2.5 hover:bg-gold-light/30"
                  >
                    <Badge variant="info">{tr("ট্রায়াল")}</Badge>
                    <span className="code font-medium">{o.orderNo}</span>
                    <span className="text-[13.5px] text-ink-3">{c.name}</span>
                    <span className="ml-auto text-[14px] font-medium text-gold-dark">{tr("অর্ডার খুলুন →")}</span>
                  </Link>
                </li>
              ))}
              {dueToday.map(({ o, c }) => (
                <li key={`del-${o.id}`}>
                  <Link
                    href={`/admin/orders/${o.id}#payment`}
                    className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 py-2.5 hover:bg-gold-light/30"
                  >
                    <Badge variant="success">{tr("আজ ডেলিভারি")}</Badge>
                    <span className="code font-medium">{o.orderNo}</span>
                    <span className="text-[13.5px] text-ink-3">
                      {c.name}
                      {Number(o.dueAmount) > 0 && (
                        <>
                          {tr(" · বকেয়া ")}
                          <span className="num font-medium text-chalk">{money(locale, o.dueAmount)}</span>
                        </>
                      )}
                    </span>
                    <span className="ml-auto text-[14px] font-medium text-gold-dark">{tr("পেমেন্ট ও ডেলিভারি →")}</span>
                  </Link>
                </li>
              ))}
              {dueOrders
                .filter((r) => r.o.deliveryDate !== todayISO)
                .map(({ o, c }) => (
                  <li key={`due-${o.id}`}>
                    <Link
                      href={`/admin/orders/${o.id}#payment`}
                      className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 py-2.5 hover:bg-gold-light/30"
                    >
                      <Badge variant="destructive">{tr("বকেয়া")}</Badge>
                      <span className="code font-medium">{o.orderNo}</span>
                      <span className="text-[13.5px] text-ink-3">
                        {tr("{name} · ডেলিভারি", { name: c.name })} <span className="num">{digits(locale, dateShort(o.deliveryDate))}</span>
                      </span>
                      <span className="num ml-auto font-medium text-chalk">{money(locale, o.dueAmount)}</span>
                    </Link>
                  </li>
                ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* ==================== WORKER TASK ASSIGNMENT & AUTO-DISTRIBUTION HUB ==================== */}
      <Card className="border-gold/40 bg-gradient-to-b from-white to-paper/60">
        <CardHeader className="border-b border-ink/10 pb-4">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Scissors className="size-4 text-gold-dark" />
                <span className="smallcaps text-gold-dark">{tr("কারিগর কাজ বণ্টন ও অটো-অ্যাসাইনমেন্ট")}</span>
              </div>
              <CardTitle className="mt-1 text-2xl">
                {tr("কারিগরকে দায়িত্ব বণ্টন (স্বয়ংক্রিয় একটার পর একটা / ম্যানুয়াল / ঐচ্ছিক)")}
              </CardTitle>
              <CardDescription className="mt-1">
                {tr("চাইলে এক ক্লিকে কাজের চাপ অনুযায়ী একটার পর একটা কারিগরকে স্বয়ংক্রিয়ভাবে কাজ বণ্টন করতে পারেন, নিজে পছন্দমতো কারিগর বেছে দিতে পারেন, অথবা বণ্টন ছাড়া রাখতে পারেন।")}
              </CardDescription>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {/* 1-Click Auto Distribute All Unassigned Tasks */}
              <form action={autoDistributeTasks}>
                <input type="hidden" name="return_path" value="/admin" />
                <SubmitButton variant="gold">
                  <Sparkles className="size-4" />
                  {tr("স্বয়ংক্রিয়ভাবে সব কাজ বণ্টন করুন")}
                </SubmitButton>
              </form>

              {/* Default Policy Switcher */}
              <form action={updateAssignmentPolicy} className="flex items-center gap-2">
                <input type="hidden" name="return_path" value="/admin" />
                <Select name="mode" defaultValue={savedPolicy}>
                  <SelectTrigger className="w-[230px]" aria-label={tr("ডিফল্ট কাজ বণ্টন নীতি")}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">{tr("নীতি: স্বয়ংক্রিয় (একটার পর একটা)")}</SelectItem>
                    <SelectItem value="manual">{tr("নীতি: ম্যানুয়াল (নিজে বেছে দেওয়া)")}</SelectItem>
                    <SelectItem value="unassigned">{tr("নীতি: বণ্টন ছাড়া রাখা")}</SelectItem>
                  </SelectContent>
                </Select>
                <SubmitButton variant="outline">
                  {tr("নীতি সেভ")}
                </SubmitButton>
              </form>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-5 pt-5">
          {/* Worker live queue summary chips */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {allWorkers.map((w) => {
              const count = loadByWorkerId.get(w.id) ?? 0;
              return (
                <Link
                  key={w.id}
                  href={`/admin/workers/${w.id}`}
                  className="flex items-center justify-between rounded-md border border-ink/12 bg-white px-3.5 py-2.5 transition-colors hover:border-gold"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[14.5px] font-medium text-ink">{w.name}</div>
                    <div className="text-[12px] text-stone">{tr(ROLE_BN[w.role] ?? w.role)}</div>
                  </div>
                  <Badge variant={count > 3 ? "destructive" : count > 0 ? "gold" : "secondary"} className="num">
                    {tr("{n}টি কাজ", { n: digits(locale, count) })}
                  </Badge>
                </Link>
              );
            })}
          </div>

          {/* Interactive Task Assignment Table */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{tr("অর্ডার ও পোশাক")}</TableHead>
                <TableHead>{tr("কাজের ধাপ")}</TableHead>
                <TableHead>{tr("ডেলিভারি")}</TableHead>
                <TableHead>{tr("বর্তমান কারিগর")}</TableHead>
                <TableHead className="text-right">{tr("কারিগর নির্বাচন / বণ্টন পরিবর্তন")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {displayTasks.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-ink-3">
                    {tr("বর্তমানে কোনো চলমান টাস্ক নেই। উপরের “স্বয়ংক্রিয়ভাবে সব কাজ বণ্টন করুন” বাটনে ক্লিক করলে খোলা অর্ডারের টাস্ক তৈরি ও বণ্টন হবে।")}
                  </TableCell>
                </TableRow>
              )}
              {displayTasks.map(({ t, orderId, orderNo, delivery, orderStatus, garment, qty }) => {
                const currentWorker = t.workerId ? workerById.get(t.workerId) : undefined;
                const roleWorkers = allWorkers.filter((w) => w.role === t.stage);
                const candidateWorkers = roleWorkers.length > 0 ? roleWorkers : allWorkers;
                const late = isOverdue(orderStatus, delivery);

                return (
                  <TableRow key={t.id}>
                    <TableCell>
                      <Link href={`/admin/orders/${orderId}`} className="chalk-link code font-medium">
                        {orderNo}
                      </Link>
                      <span className="ml-2 text-ink-3">
                        {garment} <span className="num text-stone">×{digits(locale, qty)}</span>
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{tr(STAGE_BN[t.stage] ?? t.stage)}</Badge>
                    </TableCell>
                    <TableCell className={`num ${late ? "font-semibold text-chalk" : "text-ink-3"}`}>
                      {digits(locale, dateShort(delivery))}
                    </TableCell>
                    <TableCell>
                      {currentWorker ? (
                        <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                          <CheckCircle2 className="size-3.5 text-[#1D6B3F]" />
                          {currentWorker.name}
                        </span>
                      ) : (
                        <Badge variant="warning">
                          <Clock className="size-3" /> {tr("বণ্টন করা হয়নি")}
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        {/* Manual select or unassign */}
                        <form action={moveTask} className="flex items-center gap-2">
                          <input type="hidden" name="id" value={t.id} />
                          <input type="hidden" name="action" value="assign" />
                          <input type="hidden" name="return_path" value="/admin" />
                          <Select name="worker_id" defaultValue={t.workerId ?? "unassigned"}>
                            <SelectTrigger className="w-[190px]" aria-label={tr("কারিগর বাছুন")}>
                              <SelectValue placeholder={tr("কারিগর বাছুন")} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="unassigned">{tr("— বণ্টন ছাড়া রাখুন —")}</SelectItem>
                              {candidateWorkers.map((w) => (
                                <SelectItem key={w.id} value={w.id}>
                                  {w.name} ({digits(locale, loadByWorkerId.get(w.id) ?? 0)})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <SubmitButton size="default" variant="default">
                            {tr("বণ্টন করুন")}
                          </SubmitButton>
                        </form>

                        {/* 1-click Auto for this single task */}
                        {!t.workerId && (
                          <form action={autoDistributeTasks}>
                            <input type="hidden" name="task_id" value={t.id} />
                            <input type="hidden" name="return_path" value="/admin" />
                            <SubmitButton variant="gold" size="default" title={tr("স্বয়ংক্রিয়ভাবে কম চাপের কারিগরকে দিন")}>
                              <Sparkles className="size-3.5" />
                              {tr("অটো")}
                            </SubmitButton>
                          </form>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* ==================== LEDGER + SIDE COLUMN ==================== */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(320px,1fr)]">
        {/* Open Orders Ledger */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between border-b border-ink/10 pb-3.5">
            <div>
              <CardTitle className="text-xl">{tr("খোলা অর্ডার — ডেডলাইন অনুযায়ী")}</CardTitle>
              <CardDescription>{tr("দেরি হওয়া ও আসন্ন ডেলিভারি সবার উপরে")}</CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/orders">{tr("সব অর্ডার →")}</Link>
            </Button>
          </CardHeader>
          <CardContent className="pt-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{tr("অর্ডার নং")}</TableHead>
                  <TableHead>{tr("কাস্টমার")}</TableHead>
                  <TableHead>{tr("পোশাক")}</TableHead>
                  <TableHead>{tr("স্ট্যাটাস")}</TableHead>
                  <TableHead>{tr("ডেলিভারি")}</TableHead>
                  <TableHead className="text-right">{tr("বকেয়া")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ledger.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="py-10 text-center text-ink-3">
                      {tr("এখন কোনো খোলা অর্ডার নেই।")}
                    </TableCell>
                  </TableRow>
                )}
                {ledger.map(({ o, c }) => {
                  const its = itemsByOrder.get(o.id) ?? [];
                  const late = isOverdue(o.status, o.deliveryDate);
                  const days = daysUntil(o.deliveryDate);
                  return (
                    <TableRow key={o.id}>
                      <TableCell>
                        <Link href={`/admin/orders/${o.id}`} className="chalk-link code font-medium text-ink">
                          {o.orderNo}
                        </Link>
                        <div className="mt-1 flex gap-1.5">
                          {o.priority === "urgent" && <UrgentBadge />}
                          {o.source === "online" && <Badge variant="gold">{tr("অনলাইন")}</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>{c.name}</div>
                        <div className="num text-[12.5px] text-stone">{digits(locale, c.phone.replace("+88", ""))}</div>
                      </TableCell>
                      <TableCell className="text-ink-3">
                        {its.length === 0 ? "—" : its.map((i) => i.g.nameBn).join(", ")}
                        {its.length > 0 && (
                          <span className="num ml-1.5 text-[12px] text-stone">×{digits(locale, its[0].oi.quantity)}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={o.status} />
                      </TableCell>
                      <TableCell>
                        <div className={`num ${late ? "font-semibold text-chalk" : ""}`}>
                          {digits(locale, dateShort(o.deliveryDate))}
                        </div>
                        <div className={`text-[12.5px] ${late ? "text-chalk" : "text-stone"}`}>
                          {late ? tr("{n} দিন দেরি", { n: digits(locale, Math.abs(days ?? 0)) }) : relativeDay(locale, o.deliveryDate)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        {Number(o.dueAmount) > 0 ? (
                          <DueBadge due={o.dueAmount} />
                        ) : (
                          <Badge variant="success">{tr("✓ পরিশোধিত")}</Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Side Column */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b border-ink/10 pb-3.5">
              <CardTitle className="text-xl">{tr("আসন্ন অ্যাপয়েন্টমেন্ট")}</CardTitle>
              <Link href="/admin/appointments" className="chalk-link text-[13.5px] text-gold-dark">
                {tr("ক্যালেন্ডার →")}
              </Link>
            </CardHeader>
            <CardContent className="pt-3">
              <ul className="divide-y divide-ink/10">
                {apptRows.length === 0 && (
                  <li className="py-5 text-[14.5px] text-ink-3">{tr("কোনো আসন্ন অ্যাপয়েন্টমেন্ট নেই।")}</li>
                )}
                {apptRows.map((a) => (
                  <li key={a.id} className="flex items-center gap-3 py-3">
                    <span className="num rounded-md bg-ink px-2.5 py-1 text-[13px] text-paper">
                      {digits(
                        locale,
                        new Date(a.startsAt).toLocaleTimeString("en-GB", {
                          hour: "2-digit",
                          minute: "2-digit",
                          timeZone: "Asia/Dhaka",
                        }),
                      )}
                    </span>
                    <span className="flex-1 text-[14.5px]">
                      {a.name}
                      <span className="block text-[12.5px] text-stone">
                        <span className="num">{dateLong(locale, a.startsAt)}</span> · {tr(a.purpose)}
                      </span>
                    </span>
                    <StatusBadge status={a.status === "confirmed" ? "confirmed" : "draft"} />
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between border-b border-ink/10 pb-3.5">
              <CardTitle className="text-xl">{tr("লো-স্টক কাপড়ের সতর্কতা")}</CardTitle>
              <Link href="/admin/inventory" className="chalk-link text-[13.5px] text-gold-dark">
                {tr("স্টক দেখুন →")}
              </Link>
            </CardHeader>
            <CardContent className="pt-3">
              <ul className="divide-y divide-ink/10">
                {lowStock.length === 0 && (
                  <li className="py-5 text-[14.5px] text-ink-3">{tr("সব কাপড়ের স্টক যথেষ্ট আছে।")}</li>
                )}
                {lowStock.map((f) => (
                  <li key={f.id} className="flex items-center gap-3 py-2.5 text-[14.5px]">
                    <span className="flex-1">
                      {f.name}
                      <span className="code ml-2 text-[12.5px] text-stone">{f.code}</span>
                    </span>
                    <Badge variant="destructive" className="num">
                      {digits(locale, Number(f.stockQty))} {tr(f.unit === "yard" ? "গজ" : "মিটার")}
                    </Badge>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
