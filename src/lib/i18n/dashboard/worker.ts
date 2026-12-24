/** English dictionary — worker area (v30). Bengali source string is the key. */
export const workerEn: Record<string, string> = {
  // Stages, roles, statuses (src/lib/worker-flow.ts values)
  "কাটিং": "Cutting",
  "সেলাই": "Stitching",
  "ফিনিশিং": "Finishing",
  "বোতাম": "Buttons",
  "সংশোধন": "Alteration",
  "কাটার কারিগর": "Cutting worker",
  "সেলাই কারিগর": "Stitching worker",
  "ফিনিশিং কারিগর": "Finishing worker",
  "কারিগর": "Worker",
  "শুরু করার অপেক্ষায়": "Waiting to start",
  "রিওয়ার্ক — আবার করুন": "Rework — do it again",
  "চলছে": "In progress",
  "শেষ — QC বাকি": "Finished — waiting for QC",
  "✓ QC পাস": "✓ QC passed",
  "বাতিল": "Cancelled",

  // Task groups (titles + explanations)
  "করার বাকি": "To do",
  "এই কাজগুলো আপনার নামে দেওয়া হয়েছে — শুরু করলেই “চলছে”-তে যাবে।":
    "These jobs are given to you — tap start and they move to “In progress”.",
  "আপনি শুরু করেছেন — শেষ হলে “শেষ করলাম” চাপুন, ম্যানেজার দেখতে পাবেন।":
    "You have started these — when done, tap “Finish work” and the manager will see it.",
  "QC বাকি": "Waiting for QC",
  "আপনি শেষ করেছেন — এখন ম্যানেজার যাচাই (QC) করবেন। আপনার কিছু করার নেই।":
    "You have finished these — now the manager will check (QC). You have nothing to do.",
  "সম্পন্ন": "Done",
  "QC পাস হয়েছে — মজুরি আপনার আয়ে জমা হয়েছে।":
    "QC passed — the wage has been added to your earnings.",

  // Who does what next (whoUpdatesNext)
  "আপনার কাজ: “শুরু করলাম” চাপুন। ম্যানেজার দেখতে পাবেন কাজ চলছে।":
    "Your job: tap “Start work”. The manager will see the work is in progress.",
  "আপনার কাজ: কারণ দেখে ঠিক করে আবার “শুরু করলাম” চাপুন।":
    "Your job: read the reason, fix it, then tap “Start work” again.",
  "আপনার কাজ: শেষ হলে “শেষ করলাম” চাপুন — তারপর ম্যানেজার QC করবেন।":
    "Your job: when finished, tap “Finish work” — then the manager will do QC.",
  "ম্যানেজারের কাজ: QC যাচাই। পাস হলে মজুরি জমা হবে, সমস্যা হলে কারণসহ ফিরবে।":
    "Manager's job: QC check. If it passes, your wage is added; if there is a problem, it comes back with a reason.",
  "শেষ — QC পাস, মজুরি জমা হয়েছে। অর্ডার পরের ধাপে গেছে।":
    "Finished — QC passed, wage added. The order has moved to the next stage.",

  // Elapsed / delivery lines (placeholder patterns)
  "এইমাত্র শুরু": "Just started",
  "{n} মিনিট ধরে চলছে": "Working for {n} minutes",
  "১ মিনিট ধরে চলছে": "Working for 1 minute",
  "{h} ঘণ্টা {m} মিনিট ধরে চলছে": "Working for {h} hours {m} minutes",
  "{h} ঘণ্টা ধরে চলছে": "Working for {h} hours",
  "১ ঘণ্টা ধরে চলছে": "Working for 1 hour",
  "{n} দিন ধরে চলছে": "Working for {n} days",
  "১ দিন ধরে চলছে": "Working for 1 day",
  "আজ ডেলিভারি": "Delivery today",
  "কাল ডেলিভারি": "Delivery tomorrow",
  "{n} দিন বাকি": "{n} days left",
  "{n} দিন দেরি": "{n} days late",
  "১ দিন দেরি": "1 day late",

  // Shared words / buttons
  "আমার কাজ": "My work",
  "আমার আয়": "My earnings",
  "শুরু করলাম": "Start work",
  "শেষ করলাম": "Finish work",
  "শুরু হচ্ছে…": "Starting…",
  "জমা হচ্ছে…": "Sending…",
  "মজুরি": "Wage",
  "অর্ডার": "Order",
  "ডেলিভারি": "Delivery",
  "ম্যানেজারের কারণ": "Manager's reason",
  "বিশেষ নোট": "Special note",
  "মোট": "Total",
  "টি কাজ": " jobs",
  "টি বাদে": " not counted",

  // Worker home
  "কোনো সক্রিয় কারিগর পাওয়া যায়নি — ম্যানেজারকে জানান।":
    "No active worker found — please tell the manager.",
  "ডেলিভারির তারিখ অনুযায়ী সাজানো, জরুরিটা আগে।":
    "sorted by delivery date, most urgent first.",
  "টি — প্রতিটি কাজ ঠিক এক দলেই আছে।": " — each job is in exactly one group.",
  "নতুন খবর": "New updates",
  "এখন আপনার কাজ": "Work to do now",
  "করার মতো কোনো কাজ বাকি নেই।": "No work left to do.",
  "নতুন কাজ বণ্টন হলে এখানেই দেখা যাবে। আয় দেখতে উপরে “আয়” চাপুন।":
    "New work will show here when it is given to you. Tap “Earnings” at the top to see your earnings.",
  "এই দলে কোনো কাজ নেই।": "No jobs in this group.",
  "উপরে “এখন আপনার কাজ”-এ দেখানো হয়েছে।": "Shown above in “Work to do now”.",
  "মজুরির হিসাব দেখুন": "See your wages on the",
  "পাতায়।": " page.",

  // Earnings
  "QC পাস হলেই মজুরি জমা হয়": "Wages are added after QC passes",
  "আজ জমা": "Added today",
  "এ সপ্তাহে জমা": "Added this week",
  "এ মাসে জমা": "Added this month",
  "মোট জমা মজুরি": "Total wages added",
  "জমা হয়েছে:": "Added:",
  "টি কাজ QC পাস। টাকা নেওয়ার হিসাব মালিকের মজুরি খাতায় থাকে।":
    " jobs passed QC. Cash payments are recorded in the owner's wage book.",
  "যোগ হওয়ার অপেক্ষায়:": "Waiting to be added:",
  "চলমান ও QC বাকি কাজের মজুরি, QC পাস হলেই জমায় যোগ হবে।":
    "wages for work in progress and waiting for QC; added once QC passes.",
  "কাজ অনুযায়ী মজুরি": "Wages by job",
  "সাম্প্রতিক কাজ আগে। হিসাব ভুল মনে হলে ম্যানেজারকে জানান।":
    "Recent jobs first. If a wage looks wrong, tell the manager.",
  "কোনো কাজ নেই।": "No jobs yet.",

  // Task detail
  "ডেডলাইন": "Deadline",
  "মাপ": "Measurement",
  "অনির্ধারিত": "Not assigned",
  "নোট": "Note",
  "যাচাইয়ের অপেক্ষায়": "Waiting for QC check",
  "ডিজাইন ও স্টাইল": "Design and style",
  "বিশেষ স্টাইল নেই।": "No special style.",
  "কাপড়": "Fabric",
  "কাস্টমারের নিজের": "Customer's own",
  "দোকানের স্টক": "Shop stock",
  "গজ": "yards",
  "মাপ (বড় হরফে)": "Measurements (large print)",
  "সংস্করণ": "Version",
  "এই আইটেমে মাপ সংযুক্ত নেই — ম্যানেজারকে জানান।":
    "No measurements attached to this item — please tell the manager.",
  "সংশোধনের নোট": "Correction note",
  "মাস্টারের নোট": "Master's note",

  // Task card / stage strip
  "মাপ ও বিস্তারিত": "Measurements and details",
  "কাজের ধাপ": "Work stages",
  "আপনার ধাপ": "Your stage",
  "পাস": "Passed",
  "রিওয়ার্ক": "Rework",
  "বাকি": "Waiting",

  // Problem note
  "সমস্যা জানান": "Report a problem",
  "কাপড় কম, মাপে গরমিল বা অন্য সমস্যা হলে লিখে পাঠান — ম্যানেজার কাজের বোর্ডে দেখতে পাবেন।":
    "If fabric is short, measurements do not match, or there is any other problem, write and send it — the manager will see it on the work board.",
  "সমস্যার বিবরণ": "Problem details",
  "যেমন: কাপড় এক গজ কম আছে…": "Example: fabric is one yard short…",
  "পাঠানো হচ্ছে…": "Sending…",
  "ম্যানেজারকে পাঠান": "Send to manager",
  "দোকানে কল": "Call the shop",
  "নোট পাঠানো যায়নি — আবার চেষ্টা করুন": "The note could not be sent — please try again",
  "সমস্যার নোট ম্যানেজারের কাছে পৌঁছেছে।": "Your problem note has reached the manager.",
};
