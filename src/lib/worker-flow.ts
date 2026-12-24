/**
 * The managed work flow, in one place — shared by the three views
 * (worker / manager / customer tracking) so every screen tells the
 * same story:
 *
 *   কারিগর:  শুরু করলাম → শেষ করলাম        (মাত্র দুই ট্যাপ)
 *   ম্যানেজার: QC পাস / রিওয়ার্ক (কারণসহ)
 *   QC পাস হলে মজুরি জমা হয়, অর্ডার পরের ধাপে এগোয়।
 *   রিওয়ার্ক হলে কাজ কারণসহ কারিগরের কাছে ফিরে আসে।
 */
import { bnNumber } from "./format";

export const STAGE_BN: Record<string, string> = {
  cutting: "কাটিং",
  stitching: "সেলাই",
  finishing: "ফিনিশিং",
  buttoning: "বোতাম",
  alteration: "সংশোধন",
};

export const WORKER_ROLE_BN: Record<string, string> = {
  cutting: "কাটার কারিগর",
  stitching: "সেলাই কারিগর",
  finishing: "ফিনিশিং কারিগর",
};

/** The three production stages, in order, for the stage strip. */
export const FLOW_STAGES = ["cutting", "stitching", "finishing"] as const;

export type TaskGroupKey = "todo" | "progress" | "qc" | "done";

/**
 * Worker task groups. Every non-cancelled task belongs to exactly
 * one group, so the four counts always add up to the total shown.
 */
export const TASK_GROUPS: {
  key: TaskGroupKey;
  title: string;
  explain: string;
  statuses: string[];
}[] = [
  {
    key: "todo",
    title: "করার বাকি",
    explain: "এই কাজগুলো আপনার নামে দেওয়া হয়েছে — শুরু করলেই “চলছে”-তে যাবে।",
    statuses: ["assigned", "rework"],
  },
  {
    key: "progress",
    title: "চলছে",
    explain: "আপনি শুরু করেছেন — শেষ হলে “শেষ করলাম” চাপুন, ম্যানেজার দেখতে পাবেন।",
    statuses: ["in_progress"],
  },
  {
    key: "qc",
    title: "QC বাকি",
    explain: "আপনি শেষ করেছেন — এখন ম্যানেজার যাচাই (QC) করবেন। আপনার কিছু করার নেই।",
    statuses: ["done"],
  },
  {
    key: "done",
    title: "সম্পন্ন",
    explain: "QC পাস হয়েছে — মজুরি আপনার আয়ে জমা হয়েছে।",
    statuses: ["qc_passed"],
  },
];

export function groupOf(status: string): TaskGroupKey | null {
  return TASK_GROUPS.find((g) => g.statuses.includes(status))?.key ?? null;
}

export const TASK_STATUS_BN: Record<string, { label: string; cls: string }> = {
  assigned: { label: "শুরু করার অপেক্ষায়", cls: "bg-paper-3 text-ink-3" },
  rework: { label: "রিওয়ার্ক — আবার করুন", cls: "bg-chalk-light text-chalk" },
  in_progress: { label: "চলছে", cls: "bg-[#FCE4CC] text-[#8A4B08]" },
  done: { label: "শেষ — QC বাকি", cls: "bg-[#DCE9F8] text-[#1B4F8F]" },
  qc_passed: { label: "✓ QC পাস", cls: "bg-[#D9F0E1] text-[#1D6B3F]" },
  cancelled: { label: "বাতিল", cls: "bg-paper-3 text-stone" },
};

/**
 * One line on every card saying who does what next — the owner
 * asked that a worker never has to guess whose turn it is.
 */
export function whoUpdatesNext(status: string): string {
  switch (status) {
    case "assigned":
      return "আপনার কাজ: “শুরু করলাম” চাপুন। ম্যানেজার দেখতে পাবেন কাজ চলছে।";
    case "rework":
      return "আপনার কাজ: কারণ দেখে ঠিক করে আবার “শুরু করলাম” চাপুন।";
    case "in_progress":
      return "আপনার কাজ: শেষ হলে “শেষ করলাম” চাপুন — তারপর ম্যানেজার QC করবেন।";
    case "done":
      return "ম্যানেজারের কাজ: QC যাচাই। পাস হলে মজুরি জমা হবে, সমস্যা হলে কারণসহ ফিরবে।";
    case "qc_passed":
      return "শেষ — QC পাস, মজুরি জমা হয়েছে। অর্ডার পরের ধাপে গেছে।";
    default:
      return "";
  }
}

/** "২ ঘণ্টা ১৫ মিনিট আগে শুরু" style elapsed label, Bengali digits. */
export function elapsedBn(from: Date | string | null | undefined, now = new Date()): string {
  if (!from) return "";
  const start = from instanceof Date ? from : new Date(from);
  const mins = Math.max(0, Math.floor((now.getTime() - start.getTime()) / 60_000));
  if (mins < 1) return "এইমাত্র শুরু";
  if (mins < 60) return `${bnNumber(mins)} মিনিট ধরে চলছে`;
  const hours = Math.floor(mins / 60);
  const rest = mins % 60;
  if (hours < 24)
    return rest
      ? `${bnNumber(hours)} ঘণ্টা ${bnNumber(rest)} মিনিট ধরে চলছে`
      : `${bnNumber(hours)} ঘণ্টা ধরে চলছে`;
  const days = Math.floor(hours / 24);
  return `${bnNumber(days)} দিন ধরে চলছে`;
}

/** Delivery urgency line: আজ / কাল / ৩ দিন বাকি / ২ দিন দেরি (Bengali digits). */
export function deliveryLineBn(days: number | null): { text: string; late: boolean } {
  if (days === null) return { text: "—", late: false };
  if (days < 0) return { text: `${bnNumber(Math.abs(days))} দিন দেরি`, late: true };
  if (days === 0) return { text: "আজ ডেলিভারি", late: false };
  if (days === 1) return { text: "কাল ডেলিভারি", late: false };
  return { text: `${bnNumber(days)} দিন বাকি`, late: false };
}
