import "server-only";
import type { SectionEn } from "@/lib/i18n/content-en";

/**
 * Prepared English for the shipped seed content (v19) — translated by
 * Muse, never auto-translated at runtime. Applied only while the
 * Bengali text still matches the seed exactly; the moment the owner
 * edits a field, his own English field (admin editor) or his Bengali
 * text is what shows. Owner-entered English always wins over these.
 */

export const DEFAULT_SHOP_EN = {
  bnTagline: "নিখুঁত মাপ, যত্নের সেলাই",
  tagline: "Perfect measurements, careful stitching",
};

type PageEn = { title: string; intro: string; seoTitle: string; seoDescription: string };

export const DEFAULT_PAGES_EN: Record<string, { bnTitle: string; en: PageEn }> = {
  home: {
    bnTitle: "মাপ হোক নিখুঁত,\nফিট হোক রাজকীয়।",
    en: {
      title: "Perfect Measurements,\nA Royal Fit.",
      intro: "The handcraft of experienced masters, united with digital measurement records. Measurements taken with your build and posture in mind, precise cutting, and three stages of quality control — a step ahead in every garment.",
      seoTitle: "Rahman Tailors — Premium Bespoke Tailoring",
      seoDescription: "Perfect measurements, a royal fit. Bespoke tailoring, digital measurements, live order tracking and appointments at Rahman Tailors.",
    },
  },
  about: {
    bnTitle: "নিখুঁত হাতের কাজ, এখন ডিজিটাল বিশ্বস্ততায়",
    en: {
      title: "Precise Handcraft, Now with Digital Trust",
      intro: "Rahman Tailors — a name for care and trust in custom tailoring.",
      seoTitle: "About Us | Rahman Tailors",
      seoDescription: "Bespoke tailoring, experienced masters and digital measurement records.",
    },
  },
  services: {
    bnTitle: "আমাদের কারুশিল্প, সেলাই মজুরি ও সময়কাল",
    en: {
      title: "Our Craft, Stitching Charges and Timelines",
      intro: "The price of every garment depends on the fabric, lining and complexity of the work. The final price is given in writing on the memo before the order is confirmed — no hidden charges.",
      seoTitle: "Services and Price List",
      seoDescription: "Garments, stitching charges, delivery times and measurement details at Rahman Tailors.",
    },
  },
  gallery: {
    bnTitle: "কাজের ছবি",
    en: {
      title: "Photos of Our Work",
      intro: "Moments of shop work, fabric and trials — the everyday life of the business.",
      seoTitle: "Gallery | Rahman Tailors",
      seoDescription: "Photos of panjabis, trials, fabric, cutting and measurement taking.",
    },
  },
  contact: {
    bnTitle: "দোকানে আসুন বা এখনই কল করুন",
    en: {
      title: "Visit the Shop or Call Us Now",
      intro: "Book a time before coming for your measurement and you will not have to wait — take an appointment.",
      seoTitle: "Contact | Rahman Tailors",
      seoDescription: "Shop address, phone, WhatsApp, email and opening hours.",
    },
  },
  "how-it-works": {
    bnTitle: "অ্যাপয়েন্টমেন্ট থেকে ডেলিভারি — ছয় ধাপ",
    en: {
      title: "From Appointment to Delivery — Six Steps",
      intro: "What happens at each step, who is responsible, and what you will see — clearly explained.",
      seoTitle: "How It Works | Rahman Tailors",
      seoDescription: "Learn the steps: appointment, measurement, order, stitching, trial and delivery.",
    },
  },
  terms: {
    bnTitle: "সেবা ও লেনদেনের শর্তাবলি",
    en: {
      title: "Terms of Service and Transactions",
      intro: "Please learn the rules on price, timelines, trials and cancellation before confirming an order.",
      seoTitle: "Terms | Rahman Tailors",
      seoDescription: "Policies on price, advance, delivery, trials, cancellation and customer fabric.",
    },
  },
  privacy: {
    bnTitle: "আপনার মাপ ও ব্যক্তিগত তথ্যের গোপনীয়তা",
    en: {
      title: "Privacy of Your Measurements and Personal Information",
      intro: "Learn here how your information is used and kept safe.",
      seoTitle: "Privacy Policy | Rahman Tailors",
      seoDescription: "Policy on the use of customer measurements, contact, order and payment information.",
    },
  },
};

const S = (bnHeading: string, en: SectionEn) => ({ bnHeading, en });

export const DEFAULT_SECTIONS_EN: Record<string, { bnHeading: string; en: SectionEn }> = {
  "home|hero|0": S("মাপ হোক নিখুঁত,\nফিট হোক রাজকীয়।", {
    label: "Perfect measurements, careful stitching",
    heading: "Perfect Measurements,\nA Royal Fit.",
    subtitle: "Our Shop",
    body: "The handcraft of experienced masters, united with digital measurement records. Measurements taken with your build and posture in mind, precise cutting, and three stages of quality control — a step ahead in every garment.",
    data: {
      promises: [
        { value: "100%", label: "Fitting Guarantee" },
        { value: "7 days", label: "Free Alteration" },
        { value: "4–8 days", label: "On-Time Delivery" },
      ],
      measurementCard: {
        name: "Rahimuddin Ahmed",
        profile: "Profile: Self · Panjabi",
        version: "v3",
        date: "19/11/2026",
        measurements: [
          { label: "Chest", value: "42″", change: "+½" },
          { label: "Waist", value: "38″", change: "+1″" },
          { label: "Shoulder", value: "18″", change: "—" },
          { label: "Sleeve", value: "24½″", change: "—" },
          { label: "Neck", value: "16″", change: "+¼" },
        ],
        note: "Corrected at trial — saved as a new version",
        brand: "Rahman Tailors",
      },
    },
  }),
  "home|statistic|1": S("কারুশিল্পের ঐতিহ্য", { heading: "Heritage of Craftsmanship" }),
  "home|statistic|2": S("সংরক্ষিত মাপ", { heading: "Measurements on Record" }),
  "home|statistic|3": S("৩ ধাপের কোয়ালিটি চেক", { heading: "3-Stage Quality Check" }),
  "home|statistic|4": S("দৈনিক অর্ডার", { heading: "Daily Orders" }),
  "home|tracking|5": S("“আমার পোশাকটি কোন পর্যায়ে আছে?”", {
    label: "Live Order Tracking",
    heading: "“What stage is my garment at?”",
    body: "No need to phone the shop. Enter your mobile number and the order number on your memo to see in a moment whether your garment is in cutting, stitching, trial, or ready for delivery.",
    data: {
      benefits: [
        "No login or password needed",
        "Your personal measurements and address stay completely private",
        "See the delivery date and amount due instantly",
      ],
    },
  }),
  "home|benefit|6": S("সিনিয়র মাস্টারের হাতে নিখুঁত মাপ", {
    heading: "Precise Measurement by a Senior Master",
    data: { badge: "Bespoke Standard" },
    body: "An experienced master does not only measure with a tape — he reads your posture, shoulder slope and comfort in movement to set the measurement.",
  }),
  "home|benefit|7": S("আজীবন ডিজিটাল মাপ সংরক্ষণ", {
    heading: "Lifetime Digital Measurement Records",
    data: { badge: "Bespoke Standard" },
    body: "No fear of a lost notebook. Measurements for you and your whole family stay in a digital vault with versions — ready in one click on your next order.",
  }),
  "home|benefit|8": S("ট্রায়াল ও পারফেক্ট ফিট গ্যারান্টি", {
    heading: "Trial and Perfect-Fit Guarantee",
    data: { badge: "Bespoke Standard" },
    body: "A trial before finishing. Even the smallest change is saved as a new version so the next garment is even more precise.",
  }),
  "home|benefit|9": S("স্বচ্ছ হিসাব ও লাইভ ট্র্যাকিং", {
    heading: "Transparent Accounts and Live Tracking",
    data: { badge: "Bespoke Standard" },
    body: "Cutting, stitching or finishing — see live from your phone whose table your garment is on and when it will be delivered.",
  }),
  "home|service|10": S("বেসপোক ফরমাল ও ক্যাজুয়াল শার্ট", {
    label: "Gents Signature",
    heading: "Bespoke Formal and Casual Shirts",
    body: "Mandarin, cutaway or button-down collar; made to 10 precise body measurements.",
    data: { days: "4 days", fabric: "2.25 yards", features: ["Collar and cuff customisation", "Slim or regular fit", "Premium interlining"] },
  }),
  "home|service|11": S("রাজকীয় পাঞ্জাবি ও কুর্তা", {
    label: "Festive and Eid Special",
    heading: "Royal Panjabi and Kurta",
    body: "Perfect balance of shoulder and flare in indigo cotton, Rajshahi silk or khadi fabric.",
    data: { days: "7 days", fabric: "2.50 yards", features: ["Band and classic collars", "Fine hand embroidery", "Matching pajama option"] },
  }),
  "home|service|12": S("ফরমাল ট্রাউজার ও প্যান্ট", {
    label: "Corporate Fit",
    heading: "Formal Trousers and Pants",
    body: "Comfortable proportions at crotch, thigh and knee — no creasing or pulling even worn all day.",
    data: { days: "6 days", fabric: "1.75 yards", features: ["Single/double pleat or flat front", "Gripper waistband", "Italian bottom fold"] },
  }),
  "home|service|13": S("বেসপোক স্যুট, ব্লেজার ও শেরওয়ানি", {
    label: "Wedding and Executive",
    heading: "Bespoke Suits, Blazers and Sherwanis",
    body: "For the wedding stage or the corporate boardroom — canvas construction and personalised lining.",
    data: { days: "10 days", fabric: "3.50 yards", features: ["At least 2 trial fittings", "Hand-stitched lapel", "Custom monogram available"] },
  }),
  "home|service|14": S("লেডিস কামিজ ও সালোয়ার স্যুট", {
    label: "Ladies Atelier",
    heading: "Ladies Kameez and Salwar Suits",
    body: "Precise finishing at armhole, neck and slit — full lining and custom neckline designs.",
    data: { days: "8 days", fabric: "3.25 yards", features: ["Sweetheart, boat or V-neck", "Silk and cotton lining", "Free fit alteration"] },
  }),
  "home|service|15": S("ডিজাইনার শাড়ির ব্লাউজ", {
    label: "Bridal and Party",
    heading: "Designer Saree Blouses",
    body: "Bridal and traditional blouses made to precise dart-point and underbust measurements.",
    data: { days: "5 days", fabric: "1.25 yards", features: ["Padded and non-padded options", "Back design customisation", "Piping and tassel finish"] },
  }),
  "home|process|16": S("অ্যাপয়েন্টমেন্ট বা শোরুমে আগমন", {
    label: "01",
    heading: "Appointment or Visit the Shop",
    body: "Book a 30-minute slot online or come straight to our shop. No waiting.",
  }),
  "home|process|17": S("মাস্টারের পরামর্শ ও ডিজিটাল মাপ", {
    label: "02",
    heading: "Master's Advice and Digital Measurement",
    body: "After choosing fabric and design, the master takes precise measurements, saved at once to your digital measurement card.",
  }),
  "home|process|18": S("কাটিং, সেলাই ও ট্রায়াল ফিটিং", {
    label: "03",
    heading: "Cutting, Stitching and Trial Fitting",
    body: "Skilled cutters and stitching craftsmen make the garment. A trial confirms the fit 100% when needed.",
  }),
  "home|process|19": S("কোয়ালিটি চেক ও সময়মতো ডেলিভারি", {
    label: "04",
    heading: "Quality Check and On-Time Delivery",
    body: "After ironing and finishing, a ready SMS comes to your phone. Collect your garment and printed cash memo at the shop.",
  }),
  "home|testimonial|20": S("কাস্টমারের মতামত", {
    heading: "Customer's Words",
    subtitle: "Regular Customer",
    label: "Regular customer · 12 years",
    body: "For the last 12 years I have had all my corporate shirts and Eid panjabis made at Rahman Tailors. The biggest convenience is that my measurements stay saved in their system — I just drop off the fabric and receive a perfectly fitting garment on the promised day.",
  }),
  "home|testimonial|21": S("কাস্টমারের মতামত", {
    heading: "Customer's Words",
    subtitle: "Customer",
    label: "Family and wedding order",
    body: "I ordered my wedding sherwani and panjabis for 8 family members together. They took measurements in separate profiles for each person and delivered 2 days ahead of schedule. The stitching finish is, in one word, impeccable.",
  }),
  "home|testimonial|22": S("কাস্টমারের মতামত", {
    heading: "Customer's Words",
    subtitle: "Customer",
    label: "Ladies bespoke client",
    body: "I am very particular about the fitting of ladies kameez and blouses. Their master made such a fine fit correction at the first trial that I have never needed a second alteration since.",
  }),
  "home|cta|23": S("আপনার পরবর্তী পোশাকটির জন্য নিখুঁত মাপ দিতে প্রস্তুত?", {
    label: "Visit Us Today",
    heading: "Ready to be measured precisely for your next garment?",
    body: "Book a 30-minute slot online and you will not wait a single moment at the shop. Our senior master will be ready for you.",
    data: { button: "Book an Appointment Online" },
  }),
  "home|paragraph|24": S("আভিজাত্য, বিশ্বাস ও নিখুঁত কারুশিল্পের প্রতিশ্রুতি", {
    label: "Why Rahman Tailors Is Unique",
    heading: "A Promise of Elegance, Trust and Precise Craftsmanship",
    body: "A beautiful garment does not depend on fabric alone — it depends on the right measurement, precise cutting and an experienced craftsman's hand.",
  }),
  "home|paragraph|25": S("আমাদের বেসপোক সার্ভিস ও মূল্য তালিকা", {
    label: "Signature Collection and Charges",
    heading: "Our Bespoke Services and Price List",
    body: "Bring your own fabric or choose from our shop's premium fabric collection. No hidden charges.",
  }),
  "home|paragraph|26": S("৪টি সহজ ধাপে আপনার স্বপ্নের পোশাক", {
    label: "How It Works",
    heading: "Your Dream Garment in 4 Easy Steps",
  }),
  "home|paragraph|27": S("আমাদের সম্মানিত গ্রাহকদের অভিজ্ঞতা", {
    label: "Our Customers' Trust",
    heading: "The Experience of Our Valued Customers",
    body: "The long-standing satisfaction of thousands of customers is the greatest recognition of our work.",
  }),
  "about|paragraph|0": S("আমাদের মূল দর্শন", {
    label: "Our Heritage and Philosophy",
    heading: "Our Core Philosophy",
    body: "Our philosophy is very clear: “A wrong measurement is not just wasted fabric, it is a loss of a customer's trust.” So even in this age of technology we never leave measurement to guesswork — at the shop, our experienced master measures you directly, seeing your build and posture.",
  }),
  "about|paragraph|1": S("ডিজিটাল মাপের ভল্ট", {
    heading: "The Digital Measurement Vault",
    body: "But we have overcome the limits of the old notebook with modern technology. Every measurement of yours is kept with versions in our digital vault. If even half an inch changes at trial, it is saved as a new version — so on your next visit your 'perfect fit' measurement is one click away.",
  }),
  "about|paragraph|2": S("প্রতিটি ধাপে মান যাচাই", {
    heading: "Quality Checked at Every Stage",
    body: "Cutting, stitching and finishing — our own skilled craftsmen work at every stage, and no garment reaches the delivery rack without the manager's quality check (QC).",
  }),
  "about|statistic|3": S("প্রতিষ্ঠাকাল", { heading: "Established" }),
  "about|statistic|4": S("সংরক্ষিত মাপ প্রোফাইল", { heading: "Measurement Profiles on Record" }),
  "about|statistic|5": S("ট্রায়াল ও ফিট নিশ্চয়তা", { heading: "Trial and Fit Assurance" }),
  "about|milestone|6": S("যাত্রা শুরু", {
    heading: "The Journey Begins",
    body: "Rahman Tailors began with two experienced craftsmen and one cutting table, with a pledge of perfect fitting.",
  }),
  "about|milestone|7": S("জেন্টস ও লেডিস বেসপোক সম্প্রসারণ", {
    heading: "Expansion into Gents and Ladies Bespoke",
    body: "Separate specialist craftsman teams formed for wedding sherwanis, suits, and ladies bespoke kameez and blouses.",
  }),
  "about|milestone|8": S("আধুনিক কাটিং ও ফিনিশিং ইউনিট", {
    heading: "Modern Cutting and Finishing Unit",
    body: "Three-stage quality control (cutting, stitching and finishing QC) and our own fabric studio launched.",
  }),
  "about|milestone|9": S("ডিজিটাল মাপ আর্কাইভ ও লাইভ ট্র্যাকিং", {
    heading: "Digital Measurement Archive and Live Tracking",
    body: "Immutable digital measurement cards, online appointments and live order tracking added in place of the paper notebook.",
  }),
  "about|team|10": S("মোঃ সাইফুল ইসলাম", {
    heading: "Md. Saiful Islam",
    subtitle: "Founder and Head Master",
    body: "Specialist in precise pattern cutting for bespoke suits, sherwanis and complex builds.",
  }),
  "about|team|11": S("হাবিব মিয়া", {
    heading: "Habib Mia",
    subtitle: "Senior Master (Measurement and Trial) · 22 years of experience",
    body: "In charge of customer measurement, fit correction and trial verification.",
  }),
  "about|team|12": S("নাজমুল হক", {
    heading: "Nazmul Haque",
    subtitle: "Shop Manager · 14 years of experience",
    body: "Manages delivery deadlines, craftsman work distribution and final quality control (QC).",
  }),
  "about|team|13": S("রুবেল হোসেন", {
    heading: "Rubel Hossain",
    subtitle: "Customer Relations and Reception · 9 years of experience",
    body: "Looks after customer reception, fabric advice, invoices and appointment coordination.",
  }),
  "about|paragraph|14": S("আমাদের মাইলফলক", {
    label: "Our Journey",
    heading: "Our Milestones",
  }),
  "about|paragraph|15": S("যাঁদের হাতে তৈরি হয় আপনার পোশাক", {
    label: "Our Craftsmen and Leadership",
    heading: "The Hands That Make Your Garment",
  }),
  "how-it-works|process|0": S("অ্যাপয়েন্টমেন্ট", {
    label: "01",
    heading: "Appointment",
    body: "Choose a time by phone or on the website. Each slot is 30 minutes — no waiting. Tell us the purpose: new measurement, trial, delivery or consultation.",
  }),
  "how-it-works|process|1": S("মাপ গ্রহণ", {
    label: "02",
    heading: "Measurement Taking",
    body: "The master measures with a tape and writes it on a tablet at once. If an old measurement exists, differences are highlighted beside it. Measurements are never deleted — a new version is created every time.",
  }),
  "how-it-works|process|2": S("অর্ডার ও অ্যাডভান্স", {
    label: "03",
    heading: "Order and Advance",
    body: "Garment, fabric, style options, delivery date and price are confirmed. On paying the advance, an SMS goes out with the cash memo and order number.",
  }),
  "how-it-works|process|3": S("কাটিং → সেলাই → ফিনিশিং", {
    label: "04",
    heading: "Cutting → Stitching → Finishing",
    body: "Craftsmen update the status at every stage, so on the tracking page you can see which stage your garment is at.",
  }),
  "how-it-works|process|4": S("ট্রায়াল (প্রয়োজনে)", {
    label: "05",
    heading: "Trial (If Needed)",
    body: "After stitching you are called to check the fit. If it is not right, a new measurement version is created from the correction note — no fabric is wasted.",
  }),
  "how-it-works|process|5": S("ডেলিভারি", {
    label: "06",
    heading: "Delivery",
    body: "An SMS when ready. Pay the balance and collect your garment, with the invoice and a copy of your measurements.",
  }),
  "how-it-works|policy|6": S("মাপ কেন দোকানে নেওয়া হয়", {
    heading: "Why Measurements Are Taken at the Shop",
    body: "Judging posture, shoulder slope and belly shape to set a measurement is human experience. Self-measurement has a higher error rate, and a wrong measurement means wasted fabric. So a person takes the measurement, and the system keeps the record.",
  }),
  "how-it-works|policy|7": S("দূরে থাকলে", {
    heading: "If You Live Far Away",
    body: "The master will guide you on a video call, or bring a well-fitting garment and we will measure that. Until verified, this measurement stays marked “unverified”.",
  }),
  "how-it-works|policy|8": S("ট্রায়াল ও সংশোধন", {
    heading: "Trial and Correction",
    body: "If the fit is not right at trial, correction is free within 7 days. The correction is saved as a new measurement version and used on the next order.",
  }),
  "how-it-works|policy|9": S("বকেয়া ও ডেলিভারি", {
    heading: "Balance and Delivery",
    body: "The balance must be cleared before delivery. In special circumstances, with the owner's approval, “delivery with balance” is possible and is logged.",
  }),
  "how-it-works|faq|10": S("মাপ কি অনলাইনে দিতে পারি?", {
    heading: "Can I give measurements online?",
    body: "No. The master takes measurements at the shop — that is the guarantee of an error-free fit. Online you can only book an appointment, view measurements and track your order.",
  }),
  "how-it-works|faq|11": S("পুরনো মাপ কি আবার নিতে হবে?", {
    heading: "Do I need to be measured again?",
    body: "No. Once saved, your measurement loads automatically on the next order. If it is more than a year old, a re-measurement suggestion is shown.",
  }),
  "how-it-works|faq|12": S("কাস্টমারের নিজের কাপড় দিলে?", {
    heading: "What if I bring my own fabric?",
    body: "Yes, you can. The fabric is recorded with a receipt, marked “customer's fabric” on the order, and not cut from stock.",
  }),
  "how-it-works|faq|13": S("কত দিনে পাব?", {
    heading: "How many days will it take?",
    body: "Usually a shirt takes 4 days, a panjabi 7 days, a kameez 8 days. In Eid or wedding season bookings are taken early — if capacity is full, the next possible date is given.",
  }),
  "how-it-works|faq|14": S("মূল্য কীভাবে নির্ধারিত হয়?", {
    heading: "How is the price set?",
    body: "Garment type + complexity of work (detailing, embroidery, lining) + fabric. The price is given in writing before the order is confirmed.",
  }),
  "how-it-works|paragraph|15": S("নীতিমালা, সংক্ষেপে", {
    label: "Policies",
    heading: "Policies in Brief",
  }),
  "how-it-works|paragraph|16": S("সাধারণ প্রশ্ন", {
    label: "Common Questions",
    heading: "Common Questions",
  }),
  "services|benefit|0": S("কাস্টম ও ভিআইপি টেইলরিং", {
    label: "Special Services",
    heading: "Custom and VIP Tailoring",
    body: "Custom bespoke garments (precise cutting to your build)\nCompletely free fit alteration within 7 days of delivery\nWedding and family group orders (everyone in one theme)\nCorporate and institutional executive uniforms\nExact copies made from the measurements of a favourite old garment",
  }),
  "services|policy|1": S("স্বচ্ছ ও নিরাপদ লেনদেন", {
    label: "Payment and Booking Policy",
    heading: "Transparent and Safe Transactions",
    body: "A minimum 50% advance is taken when the order is confirmed, with a printed memo and confirmation SMS at once.",
    data: { payments: ["Cash", "bKash", "Nagad", "Rocket", "Card/Bank"] },
  }),
  "services|paragraph|2": S("সিগনেচার পোশাক ও আনুমানিক সময়", {
    label: "Stitching Charges",
    heading: "Signature Garments and Estimated Times",
    body: "Bring your own fabric or choose from the shop's fabric collection. The final price is given in writing before the order.",
  }),
  "services|service|3": S("বেসপোক ফরমাল ও ক্যাজুয়াল শার্ট", {
    label: "Gents Signature",
    heading: "Bespoke Formal and Casual Shirts",
    body: "Mandarin, cutaway or button-down collar; made to 10 precise body measurements.",
    data: { days: "4 days", fabric: "2.25 yards", features: ["Collar and cuff customisation", "Slim or regular fit", "Premium interlining"] },
  }),
  "services|service|4": S("রাজকীয় পাঞ্জাবি ও কুর্তা", {
    label: "Festive and Eid Special",
    heading: "Royal Panjabi and Kurta",
    body: "Perfect balance of shoulder and flare in indigo cotton, Rajshahi silk or khadi fabric.",
    data: { days: "7 days", fabric: "2.50 yards", features: ["Band and classic collars", "Fine hand embroidery", "Matching pajama option"] },
  }),
  "services|service|5": S("ফরমাল ট্রাউজার ও প্যান্ট", {
    label: "Corporate Fit",
    heading: "Formal Trousers and Pants",
    body: "Comfortable proportions at crotch, thigh and knee — no creasing or pulling even worn all day.",
    data: { days: "6 days", fabric: "1.75 yards", features: ["Single/double pleat or flat front", "Gripper waistband", "Italian bottom fold"] },
  }),
  "services|service|6": S("বেসপোক স্যুট, ব্লেজার ও শেরওয়ানি", {
    label: "Wedding and Executive",
    heading: "Bespoke Suits, Blazers and Sherwanis",
    body: "For the wedding stage or the corporate boardroom — canvas construction and personalised lining.",
    data: { days: "10 days", fabric: "3.50 yards", features: ["At least 2 trial fittings", "Hand-stitched lapel", "Custom monogram available"] },
  }),
  "services|service|7": S("লেডিস কামিজ ও সালোয়ার স্যুট", {
    label: "Ladies Atelier",
    heading: "Ladies Kameez and Salwar Suits",
    body: "Precise finishing at armhole, neck and slit — full lining and custom neckline designs.",
    data: { days: "8 days", fabric: "3.25 yards", features: ["Sweetheart, boat or V-neck", "Silk and cotton lining", "Free fit alteration"] },
  }),
  "services|service|8": S("ডিজাইনার শাড়ির ব্লাউজ", {
    label: "Bridal and Party",
    heading: "Designer Saree Blouses",
    body: "Bridal and traditional blouses made to precise dart-point and underbust measurements.",
    data: { days: "5 days", fabric: "1.25 yards", features: ["Padded and non-padded options", "Back design customisation", "Piping and tassel finish"] },
  }),
  "contact|showroom|0": S("দোকান", { label: "Contact", heading: "The Shop", body: "Rahman Tailors" }),
  "contact|benefit|1": S("", {
    label: "Phone",
    body: "Fastest — for appointments and order updates",
  }),
  "contact|benefit|2": S("", {
    label: "WhatsApp",
    body: "Send photos and get a quick reply",
  }),
  "contact|benefit|3": S("", {
    label: "Email",
    body: "Corporate and bulk orders",
  }),
  "contact|benefit|4": S("", {
    label: "Facebook",
    body: "New collections and offers",
  }),
  "contact|paragraph|5": S("শনিবার – বৃহস্পতিবার", {
    label: "Opening Hours",
    heading: "Saturday – Thursday",
    body: "10:00 AM – 9:00 PM\nFriday: Closed\nEid day: 10:00 AM – 2:00 PM",
  }),
  "contact|paragraph|6": S("অ্যাপয়েন্টমেন্ট ও সেবা", {
    label: "Quick Information",
    heading: "Appointments and Services",
    body: "Appointment slots: 30 minutes each\nAdvance: minimum 50% of the order\nAlteration: free up to 7 days after delivery\nSMS: on order, trial and ready",
  }),
  "terms|policy|0": S("মূল্য ও অ্যাডভান্স", {
    heading: "Price and Advance",
    body: "The final price is given when the order is confirmed. A minimum 50% advance is required to start the order; the rest is due at delivery.",
  }),
  "terms|policy|1": S("ডেলিভারি সময়", {
    heading: "Delivery Time",
    body: "Usually a shirt takes 4 days, pants 6 days, a panjabi 7 days, a kameez 8 days. Seasonal pressure may extend times — you will be told in advance.",
  }),
  "terms|policy|2": S("ট্রায়াল ও সংশোধন", {
    heading: "Trial and Correction",
    body: "If the fit is not right at trial, one correction is free within 7 days of delivery. Changes that are the customer's own responsibility are accounted separately.",
  }),
  "terms|policy|3": S("বাতিল ও ফেরত", {
    heading: "Cancellation and Refunds",
    body: "Cancelling before cutting starts makes the advance refundable (with a cashbook log). After cutting, accounts are settled after deducting fabric cost. Sold/cut goods are not taken back.",
  }),
  "terms|policy|4": S("কাস্টমারের কাপড়", {
    heading: "Customer's Fabric",
    body: "If you bring your own fabric, it is recorded with a receipt. Delays from fabric quality defects or insufficient quantity are the customer's responsibility.",
  }),
  "terms|policy|5": S("মাপের দায়িত্ব", {
    heading: "Measurement Responsibility",
    body: "The master takes measurements offline. If a customer's self-measurement or an unverified measurement is used, a trial is mandatory and a separate correction policy applies.",
  }),
  "terms|policy|6": S("গোপনীয়তা", {
    heading: "Privacy",
    body: "Measurement and contact information is used only to complete the order. See the privacy policy for details.",
  }),
  "terms|policy|7": S("যোগাযোগ", {
    heading: "Contact",
    body: "Rahman Tailors.",
  }),
  "privacy|policy|0": S("আমরা যা সংগ্রহ করি", {
    heading: "What We Collect",
    body: "Contact information: name, phone number, address — to complete orders and appointments.\nMeasurements: body measurements and build notes — only to make garments, never given to third parties.\nOrder and money information: order number, price, payments and balance — for accounts and legal records.\nContact history: SMS logs and call records.",
  }),
  "privacy|policy|1": S("আমরা যা করি না", {
    heading: "What We Do Not Do",
    body: "We do not share measurements or personal information with any advertising network or third party.\nCraftsmen and general staff cannot see your phone number or money information — they see only their own work.\nWe never send marketing SMS without your consent (sms_opt_in).",
  }),
  "privacy|policy|2": S("আপনার অধিকার", {
    heading: "Your Rights",
    body: "You may request deletion of your measurements and profile at any time — please call the shop.\nWhere financial records must be kept by law, they are kept anonymised.\nYou have the right to know any information about your own measurements and orders.",
  }),
  "privacy|policy|3": S("নিরাপত্তা", {
    heading: "Security",
    body: "All information is stored and sent over HTTPS.\nPortal access is impossible without an OTP on your phone number.\nDaily backups are taken and restore is tested regularly.",
  }),
};

/** Gallery defaults keyed by the seed Bengali title. */
export const DEFAULT_GALLERY_EN: Record<string, { title: string; caption: string; category: string }> = {
  "ঈদের সংগ্রহ — ব্যান্ড কলার পাঞ্জাবি": {
    title: "Eid Collection — Band Collar Panjabi",
    caption: "12 orders, one design, each with its own measurements",
    category: "Panjabi",
  },
  "ট্রায়ালে ফিট যাচাই": {
    title: "Checking the Fit at Trial",
    caption: "Shoulder fit corrected; a new measurement version",
    category: "Trial",
  },
  "সেলাইয়ের কাজ": {
    title: "Stitching at Work",
    caption: "Craftsmen update the status at every stage",
    category: "Work",
  },
  "মৌসুমি কাপড়ের সংগ্রহ": {
    title: "Seasonal Fabric Collection",
    caption: "Cotton, khadi, linen and silk — accounted per yard",
    category: "Fabric",
  },
  "কাটিং টেবিল": {
    title: "The Cutting Table",
    caption: "Chalk, scissors and pattern — checked twice before cutting",
    category: "Cutting",
  },
  "মাপ নেওয়া ও এন্ট্রি": {
    title: "Measurement Taking and Entry",
    caption: "The master measures; reception enters it into the system at once",
    category: "Measurement",
  },
};

/**
 * Prepared English for garment service cards (v39), keyed by garment
 * code. Applied while the Bengali summary still matches the seed
 * section body exactly; owner-entered English (contentEn.services)
 * always wins, and owner-edited Bengali falls back as before.
 * Pajama has no editorial section, so its card text lives only here
 * (both languages) until the owner writes his own.
 */
export const DEFAULT_SERVICES_EN: Record<
  string,
  { bnSummary: string; bnFeatures: string[]; summary: string; features: string[] }
> = {
  shirt: {
    bnSummary: "ম্যান্ডারিন, কাটওয়ে বা বাটন-ডাউন কলার; ১০টি নিখুঁত শারীরিক মাপে তৈরি।",
    bnFeatures: ["কলার ও কাফ কাস্টমাইজেশন", "স্লিম বা রেগুলার ফিট", "প্রিমিয়াম ইন্টারলাইনিং"],
    summary: "Mandarin, cutaway or button-down collar; made to 10 precise body measurements.",
    features: ["Collar and cuff customisation", "Slim or regular fit", "Premium interlining"],
  },
  panjabi: {
    bnSummary: "ইন্ডিগো সুতি, রাজশাহী সিল্ক বা খাদি কাপড়ে নিখুঁত কাঁধ ও ঘেরের ব্যালেন্স।",
    bnFeatures: ["ব্যান্ড ও ক্লাসিক কলার", "হাতের সূক্ষ্ম এমব্রয়ডারি", "ম্যাচিং পায়জামা অপশন"],
    summary: "Perfect balance of shoulder and flare in indigo cotton, Rajshahi silk or khadi fabric.",
    features: ["Band and classic collars", "Fine hand embroidery", "Matching pajama option"],
  },
  pant: {
    bnSummary: "ক্রচ, থাই ও হাঁটুর আরামদায়ক অনুপাত — সারাদিন পরলেও ভাঁজ বা টান পড়ে না।",
    bnFeatures: ["সিঙ্গেল/ডাবল প্লিট বা ফ্ল্যাট ফ্রন্ট", "গ্রিপার ওয়েস্টব্যান্ড", "ইতালিয়ান বটম ফোল্ড"],
    summary: "Comfortable proportions at crotch, thigh and knee — no creasing or pulling even worn all day.",
    features: ["Single/double pleat or flat front", "Gripper waistband", "Italian bottom fold"],
  },
  pajama: {
    bnSummary: "পাঞ্জাবির সঙ্গে মানানসই আরামদায়ক পায়জামা — কোমর ও ঘেরের নিখুঁত মাপে সেলাই।",
    bnFeatures: ["ইলাস্টিক বা ফিতা কোমর", "সোজা বা চুড়িদার ঘের", "পাঞ্জাবির সঙ্গে ম্যাচিং"],
    summary: "Comfortable pajama to match your panjabi — stitched to exact waist and flare measurements.",
    features: ["Elastic or drawstring waist", "Straight or churidar flare", "Matched with your panjabi"],
  },
  kameez: {
    bnSummary: "আর্মহোল, গলা ও স্লিটের নিখুঁত ফিনিশিং — ফুল লাইনিং ও কাস্টম নেকলাইন ডিজাইন।",
    bnFeatures: ["সুইটহার্ট, বোট বা ভি-নেক", "সিল্ক ও কটন লাইনিং", "ফ্রি ফিট অল্টারেশন"],
    summary: "Precise finishing at armhole, neck and slit — full lining and custom neckline designs.",
    features: ["Sweetheart, boat or V-neck", "Silk and cotton lining", "Free fit alteration"],
  },
  blouse: {
    bnSummary: "ডার্ট পয়েন্ট ও আন্ডারবাস্টের নিখুঁত হিসেবে তৈরি ব্রাইডাল ও ট্র্যাডিশনাল ব্লাউজ।",
    bnFeatures: ["প্যাডেড ও নন-প্যাডেড অপশন", "ব্যাক ডিজাইন কাস্টমাইজেশন", "পাইপিং ও ট্যাসেল ফিনিশ"],
    summary: "Bridal and traditional blouses made to precise dart-point and underbust measurements.",
    features: ["Padded and non-padded options", "Back design customisation", "Piping and tassel finish"],
  },
};
