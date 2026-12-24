# TailorPro — বাংলা-প্রথম টেইলর ব্যবস্থাপনা

**একটি দোকানের পুরো কাজ — বুকিং, মাপ, অর্ডার, কারিগরের কাজ ও QC, পেমেন্ট-বকেয়া, রিপোর্ট — এক জায়গায়, পুরোপুরি বাংলায়, ফোন ও ট্যাবলেট-প্রথম ডিজাইনে।**

TailorPro is a Bengali-first, single-shop tailor management system with a bilingual (বাংলা / English) public website, a guided order workflow for the owner, a minimal-tap dashboard for workers, and privacy-safe order tracking for customers. It is built to run a real shop: measurements are immutable versioned records, orders carry a measurement snapshot, work moves through a strict cutting → stitching → finishing → QC state machine, and money is tracked to the paisa.

---

## Features — যা যা আছে

### Public website — গ্রাহকের জন্য
- Premium, mobile/tablet-first public site: home, services & prices, about, gallery (tap-to-enlarge lightbox with swipe/keyboard), how-it-works (step thread, policy summary, single-open FAQ), contact, privacy, terms.
- **বাংলা / English, visitor's choice:** a stitched-label language pill in the header (বাংলা default, choice remembered for a year, `?lang=en|bn` deep links). Language is resolved **on the server** — only the chosen language is rendered and sent, so there is no double load, no translation widget and no performance cost. Digits, dates, prices, phone numbers and opening hours switch with the language; order numbers stay Latin. Booking and tracking are fully bilingual, including slot labels and error messages.
- **No invented information:** every public fact (shop name, address, phone, opening hours, prices, statistics, testimonials, page text, footer) is edited by the owner in the admin panel, stored in the backend, and rendered exactly as entered. English fields sit beside the Bengali ones in the content editor; an empty English field falls back to Bengali, never to a blank. Known placeholder/dummy text from early seed data is scrubbed at render time so it can never reach visitors.
- Online appointment booking with real slot availability (opening hours + weekly holiday from settings; time chosen from a dropdown, booked slots shown disabled), form first on mobile, and a downloadable appointment slip (PDF). Ten people booking the same slot at once: exactly one succeeds, the rest get a clear Bengali “slot taken” message — enforced by a database lock, not by luck.
- **Privacy-safe order tracking:** phone + order number shows only status, delivery/trial date and due amount — never measurements, address, phone or worker data.
- SEO/share ready per language: OpenGraph/Twitter share cards, canonical URLs, `hreflang` alternates, `sitemap.xml`, `robots.txt`, web manifest, and LocalBusiness structured data built from owner settings only.
- Customer login by phone + one-time code (when an SMS provider is configured), a registration page that explains the real account path (book or visit → the shop adds you to the customer book → log in with a code; there is no password signup to weaken security), and a bilingual staff login — all in one shared premium auth shell.

### Guided order chain — মালিকের জন্য
- Five separate pages with automatic page-to-page progression: **ধাপ ১ কাস্টমার → ২ মাপ → ৩ অর্ডার → ৪ কাজ ও QC → ৫ ট্রায়াল ও ডেলিভারি**, with a step strip on every page.
- Every entry case works: today's bookings, name/phone search (Bengali digits normalized), 12-digit barcode scan, and walk-in quick-add.
- A booking person is **not** a customer until taken into the customer book (কাস্টমার খাতায় নিন) — no re-typing name/phone.
- Previous measurements are reusable; new measurements are easy on small screens, fractions included (e.g. `38½`).
- An order **cannot be confirmed without a measurement** — blocked in the UI and again on the server (`422 MEASUREMENT_REQUIRED`).
- Dashboard “আজকের কাজ”: today's bookings, QC waiting, trials, deliveries and dues, each one tap from the right page.

### Measurements — মাপ
- Taken offline in-store, stored as **immutable, versioned records in centimetres**; a new measurement is a new version, never an overwrite.
- UI supports inch/cm, fraction glyphs and Bengali digits; every order links to the exact measurement snapshot it was placed with.
- Family profiles per customer, schema-driven garment types, printable measurement cards (server PDF).

### Worker flow & QC — কারিগর ও মান যাচাই
- Worker dashboard is phone-first: income in the header (today / this month / total), “এখন আপনার কাজ” hero task, reconciled task groups, stage strip (কাটিং → সেলাই → ফিনিশিং) and a who-updates-next line on every card.
- **Minimal taps:** the worker only presses শুরু করলাম and শেষ করলাম. The manager sees live who is making which garment, and for how long.
- QC/rework is owner/manager/master only; a rework returns to the worker with the manager's reason. QC pass advances the order and credits the piece-rate wage.
- Workers see only their own tasks — never customer phone, address or money. Problem notes go from the worker's card to the manager's board.

### Money — পেমেন্ট, বকেয়া, হিসাব
- Payments in cash, bKash, Nagad and Rocket (plus card/bank), partial payments, dues, reversals with reason, and idempotency keys so a double-tap never double-charges.
- **Delivered-with-due is blocked**; only the owner/manager can override, with a recorded reason.
- Expenses, fabric/stock with movement history, payroll, and an income–expense report with date-range selection and a matching one-page PDF download.
- Invoices, measurement cards, appointment slips and payroll are server-generated, black-and-white, exactly one page.

### Settings & customization — সবকিছু নিজের মতো
- Shop identity (name, logo, accent colour, phone, address), opening hours and weekly holiday (booking slots follow them), garment catalogue and prices, SMS templates, receipt footer, default delivery/trial days — all editable in admin, all taking effect across the public site, sidebar and PDFs.
- Public-site content is searchable and editable page by page (পাতার লেখা); publish/unpublish controls what visitors see.

### Design & language
- Bengali-first throughout; **Hind Siliguri** for writing, **Tiro Bangla** for every displayed number, **IBM Plex Mono** only for Latin data (order numbers, codes). The Bengali view is kept pure — stray English seed words are mapped to Bengali at render time.
- Quiet, premium, ultra-modern design; phone/tablet-first, desktop secondary; loading skeletons, Bengali error messages with retry, and pending states on submit buttons everywhere. Sparse content is kept compact and tidy in little space — paired panels share one equal-height frame, inputs and buttons in a set always match.
- **One woven-ink identity** across the site: dark woven fabric, a stitched gold seam and chalk rings (shared `WovenDecor`) on the login/register brand side, contact address and opening-hours blocks, services special-services panel and how-it-works call-to-action; a needle-and-thread “R” logo in header, footer, admin and worker views.
- **Hero — a tailor's cutting table, one unified scene** (never text-one-side/image-other-side): walnut table in perspective, cloth with chalk cutting lines, scissors, thread spools, buttons and pins, copy woven over the scene. A gold seam auto-stitches on load; a large metallic needle follows the cursor — or a finger on touch — sewing a dashed gold stitch trail that fades behind it. Transform/opacity only, no animation libraries, reduced-motion and no-JS visitors get the finished scene.
- Lightweight per-section scroll animations on the public site (IntersectionObserver reveals, count-up statistics centred on every device, scroll-drawn progress threads, zero animation libraries, reduced-motion safe), a shine sweep on every button variant, and a custom scrollbar.

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router), React 19 |
| Styling | Tailwind CSS 4, Radix UI primitives, lucide icons |
| Database | PostgreSQL + Drizzle ORM (checked-in SQL migrations) |
| Validation | Zod + server-side service validation |
| PDFs | PDFKit, server-generated via one shared foundation |
| Barcodes | 12-digit record codes (bwip-js), staff-only scanner — **no QR codes** |
| Images | Cloudinary (optional; checked-in images work without it) |
| Language | TypeScript throughout, modular services per concern |

## Architecture — module map

The codebase is modular, industry-standard style: one module per concern, schemas/types beside their module, shared components reused, no giant mixed files.

```text
src/
  app/
    (public)/        Public site: home, services, book, track, about, gallery,
                     contact, how-it-works, login, register, staff-login…
    (admin)/admin/   Owner panel: start (guided chain), orders, customers,
                     tasks, workers, payments, reports, settings, content…
    (worker)/worker/ Worker dashboard, task detail, earnings
    account/         Customer portal (OTP)
    scan/            Staff barcode landing
    api/v1/          JSON API (admin, public, auth, staff)
    sitemap.ts · robots.ts · manifest.ts · apple-icon.tsx
    error.tsx · global-error.tsx · not-found.tsx
  components/
    public/          Header, footer, LanguageSwitch, WovenDecor, ServiceCard,
                     ServiceDetails, GalleryGrid, FaqAccordion, hours
      home/          Hero (cutting-table scene + cursor needle), stats,
                     services, process, testimonials, tracking, visit CTA
      auth/          AuthShell (login / register / staff-login)
      motion/        Reveal, CountUp, ProgressLine
    admin/           FlowSteps, CustomerStep, MeasurementStep, settings sections
    worker/          StageStrip, TaskCard, ProblemNoteForm
    ui/              Shared primitives (Button carries the shine sweep)
  lib/               format (Bengali digits/phones), units, barcode, seo,
                     rate-limit, auth/session, order-status, worker-flow
    i18n/            locale, format, content-en (owner English fields)
      dictionaries/  Fixed public-site UI text: bn.ts (source of the
                     Dictionary type), en.ts, index.ts
                     (DICTIONARIES / getDictionary) — imported as
                     "@/lib/i18n/dictionaries"
  server/
    services/        Write-side business logic, one service per concern:
                     orders, tasks, payments, appointments, measurements,
                     customers, workers, customization, shop-profile,
                     notifications, financial-report, expenses,
                     inventory, garments…
    queries/         Read-side queries for pages/routes (added in v27):
                     account, auth, by-code, scan, tracking, worker…
    cms/             Public-site content: repository → presenter
                     (+ presenter-scrub text cleanup) → service
    pdf/             Shared one-page PDF foundation + builders
    repositories/    People/measurement-schema persistence helpers
  db/                Drizzle schema (tables + read views)
drizzle/             Checked-in SQL migrations
scripts/             setup, local-db, seed/initialize, demo accounts, integration checks
public/              Fonts, images
```

Layering rule: **pages and components are presentation only** — they render
and collect input, and call `src/server/services` (writes/business rules) or
`src/server/queries` (reads, layer added in v27) instead of querying the
database or holding business logic themselves. API routes are thin adapters
over the same services/queries. The CMS presenter shapes stored public-site
content for display (language choice, text scrubbing in
`cms/presenter-scrub.ts`); fixed interface wording lives in
`src/lib/i18n/dictionaries/`, never inline in components.

Key invariants the architecture protects:

- Measurements are immutable and versioned (stored in cm); orders pin a snapshot.
- Strict order state machine; stitching cannot start before cutting QC (`409`).
- Workers start/finish only their own tasks (foreign task `404`, worker QC `403`).
- Public tracking discloses status/delivery/due only. Barcodes are lookup keys, not credentials; resolution is staff-only and rate-limited.
- PDFs are built only through `src/server/pdf/receipt.ts` helpers (Bengali shaping safety), always one page, black-and-white.

---

## Local setup — লোকাল সেটআপ

Node.js 22 বা নতুন LTS version এবং প্রথম install-এর জন্য internet লাগবে। Windows x64-এ আলাদা PostgreSQL installer বা Docker প্রয়োজন নেই; npm dependency থেকেই PostgreSQL binaries আসে।

নতুন bundled local PostgreSQL তৈরি করে চালাতে:

```powershell
npm install
npm run setup
npm run dev
```

প্রজেক্টের `.env` বা `.env.local`-এ PostgreSQL সংযোগ আগে থেকেই থাকলে:

```powershell
npm install
npm run dev
```

- সাইট: **http://localhost:3000**
- Database readiness: **http://localhost:3000/api/health**
- Staff login: **http://localhost:3000/staff-login**
- Customer portal: **http://localhost:3000/login**

`setup` শুধু loopback PostgreSQL-এ চলে। `.env.local` না থাকলে এটি random database password ও session secret দিয়ে local config তৈরি করে, `127.0.0.1:5432`-এ PostgreSQL চালায়, `app_db` তৈরি করে এবং schema ও প্রাথমিক shop/catalog configuration বসায়। এটি কোনো demo customer, order, worker বা hard-coded login তৈরি করে না। আগে থেকে থাকা `.env` বা `.env.local` overwrite হয় না; existing `.env.local`-এ remote URL থাকলে setup থেমে যায়।

### Staff login ও owner account

প্রথম setup-এ তৈরি owner account-এর credentials `.local/admin-credentials.json`-এ থাকে; ফাইলটি Git-এ রাখা হয় না। `ADMIN_EMAIL`, `ADMIN_PASSWORD` (এবং ঐচ্ছিক `ADMIN_NAME`, `SHOP_NAME`) আগে থেকে environment-এ দিলে initialization সেগুলো ব্যবহার করে। কোনো demo worker বা customer account স্বয়ংক্রিয়ভাবে তৈরি হয় না। Staff login নতুন account নিজে থেকে বানায় না; admin/manager worker form-এর login fields দিয়ে account ও profile একসঙ্গে তৈরি করতে পারে।

### Demo accounts — শুধু লোকাল পরীক্ষার জন্য

```powershell
npm run db:demo-accounts
```

এটি local testing-এর জন্য demo admin ও worker account তৈরি করে। **Production-এ যাওয়ার আগে demo account অবশ্যই বন্ধ/মুছে দিতে হবে** এবং owner-এর নিজের শক্তিশালী password ব্যবহার করতে হবে। কোনো default production admin password এই প্রজেক্টে নেই।

### পরেরবার চালানো

```powershell
npm run db:start
npm run dev
```

অ্যাপ বন্ধ করতে তার terminal-এ Ctrl+C। Database বন্ধ করতে `npm run db:stop`। Local database data `.local/postgres/`-এ থাকে এবং stop/start-এর পরও সংরক্ষিত থাকে। কোনো managed terminal background process বন্ধ করে দিলে `npm run db:start -- --foreground` দিয়ে database-এর terminal খোলা রাখুন, এবং অন্য terminal-এ `npm run dev` চালান।

Port 5432 অন্য কোনো service ব্যবহার করলে প্রথম setup-এর আগে:

```powershell
$env:LOCAL_DB_PORT = "5433"
npm run setup
```

আগে setup করা থাকলে `.env.local`-এ `DATABASE_URL`-এর port বদলে `npm run db:stop` তারপর `npm run db:start`।

---

## Environment variables

নামগুলোই শুধু এখানে দেওয়া হলো — **আসল মান/secret কখনো Git-এ commit করবেন না** (`.env*` Git থেকে বাদ; `.env.example`-এ placeholder আছে)। App ও scripts একই precedence অনুসরণ করে: process environment → `.env.local` → `.env`।

| Variable | কাজ |
|---|---|
| `DATABASE_URL` | PostgreSQL সংযোগ |
| `AUTH_SECRET` | Session signing secret (কমপক্ষে ৩২ অক্ষরের random) |
| `NEXT_PUBLIC_SITE_URL` / `APP_URL` | Canonical/share-card/sitemap-এর জন্য site-এর আসল ঠিকানা |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`, `SHOP_NAME` | প্রথম initialization-এ owner/shop |
| `LOCAL_DEMO_MODE` | শুধু local development-এ OTP preview (`true`); production-এ `false` |
| `LOCAL_DB_PORT` | Bundled local PostgreSQL-এর port |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` (বা `CLOUDINARY_URL`) | ছবি upload/sync |
| `SMS_WEBHOOK_URL`, `SMS_WEBHOOK_TOKEN` | আসল SMS/OTP adapter |
| `INTEGRATION_ADMIN_EMAIL`, `INTEGRATION_ADMIN_PASSWORD` | Integration check-এর local owner |

Random session secret তৈরি:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

নিজের PostgreSQL ব্যবহার করতে `.env.local`-এ তার `DATABASE_URL` এবং অন্তত ৩২ অক্ষরের random `AUTH_SECRET` দিন, তারপর `npm run db:migrate` এবং `npm run db:initialize` চালান। Initialization schema-র দরকারি shop/catalog configuration যোগ করে; customer/order demo records যোগ করে না। `db:start` শুধু এই প্রজেক্টের bundled local cluster পরিচালনা করে।

### Cloudinary ছবি

Cloudinary Dashboard-এর **Product Environment Credentials** থেকে server-side variable-গুলো বসান। Placeholder বদলে আসল credential না দিলে image upload চালু হবে না। Credential বসানোর পর public image-গুলো Cloudinary-তে পাঠিয়ে database-এ URL সংরক্ষণ করতে:

```powershell
npm run media:sync
```

### আসল SMS / OTP

`LOCAL_DEMO_MODE=true` এবং development mode থাকলেই OTP code browser-এ দেখানো হয়। Production-এ demo code বা demo login shortcut দেখানো হয় না।

নিজের SMS provider-এর HTTP adapter চালু করতে `LOCAL_DEMO_MODE=false`, `SMS_WEBHOOK_URL` ও `SMS_WEBHOOK_TOKEN` বসান। Adapter-এ `POST` request যায়, `Authorization: Bearer <token>` header এবং JSON body: `{ to, message, code, expires_in_seconds }`। Successful delivery acceptance-এর জন্য 2xx response দিতে হবে। Provider configure না থাকলে real OTP request স্পষ্ট service-unavailable response দেয়।

OTP এবং rate limits একটি app process-এর memory-তে থাকে। একাধিক app instance চালালে shared Redis/database store যোগ করতে হবে।

---

## Command reference

| Command | কাজ |
|---|---|
| `npm run setup` | Local environment, database, migration ও seed |
| `npm run dev` | Development server (`127.0.0.1:3000`) |
| `npm run build` / `npm run start` | Production build / build করা app চালানো |
| `npm run db:start` / `db:stop` / `db:status` | এই প্রজেক্টের PostgreSQL চালানো/বন্ধ/অবস্থা |
| `npm run db:generate -- --name=your_change` | Schema পরিবর্তন থেকে SQL migration তৈরি |
| `npm run db:migrate` | Checked-in migrations apply |
| `npm run db:push` | Development database-এ সরাসরি schema sync |
| `npm run db:seed` / `db:initialize` | প্রাথমিক shop/catalog configuration idempotently তৈরি |
| `npm run db:demo-accounts` | Local demo admin/worker (production-এর আগে বন্ধ করুন) |
| `npm run media:sync` | Public ছবি Cloudinary-তে sync |
| `npm run check` | ESLint ও TypeScript |
| `npm run test:integration` | চলমান local development app-এ HTTP/database checks |

`db:seed` নিরাপদ initialization alias; এটি existing business data overwrite করে না এবং `--force` বন্ধ রাখা হয়েছে।

## Testing & verification — পরীক্ষা

- `npm run check` — ESLint + TypeScript, দুটোই পরিষ্কার থাকতে হবে।
- `npm run build` — production build সফল হতে হবে।
- `npm run test:integration` — শুধু loopback database ও `LOCAL_DEMO_MODE=true` configuration-এ চলে (development server চালু থাকতে হবে)। এটি test records তৈরি করে এবং শেষে সেগুলোই মুছে দেয়; auth/role scoping, measurement snapshot, concurrent payment idempotency, OTP portal, concurrent same-slot booking (একজনই পায়), due-block/override যাচাই করে।
- Industry-standard pass সম্পন্ন (শুধু local test database-এ, live site-এ নয়): security (role scoping, tampered cookie, rate limit, secret leak, tracking privacy), full order cycle, concurrency (একই slot-এ ১০টি booking → ১টি সফল), performance, bad input (malformed JSON, SQLi/XSS আকারের input-এ পরিষ্কার Bengali error), backup/restore।
- বড় পরিবর্তনের পর হাতে যাচাই করুন: booking → খাতায় নিন → মাপ → অর্ডার → কাটিং/সেলাই/ফিনিশিং + QC → ট্রায়াল → payment → ডেলিভারি, public tracking-এ শুধু status/delivery/due দেখায় কিনা, এবং বাংলা/English দুই view-তেই public page-গুলো ঠিক আসে কিনা।

## Deployment notes — লাইভ করা

- **Vercel + managed PostgreSQL** (যেমন Neon) এই app-এর জন্য স্বাভাবিক পথ। Environment variable-গুলো hosting dashboard-এ বসান; `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL` (আসল domain) অবশ্যই লাগবে।
- Deploy-এর পর migration চালান: `npm run db:migrate`, তারপর প্রয়োজনে `npm run db:initialize`।
- **HTTPS বাধ্যতামূলক** — staff barcode scanner-এর camera শুধু secure context-এ (HTTPS বা localhost) কাজ করে।
- Production-এ `LOCAL_DEMO_MODE=false` রাখুন, demo account বন্ধ করুন, এবং owner password শক্তিশালী করুন।
- Database backup নিয়মিত নিন (managed Postgres-এর automatic backup চালু রাখুন, অথবা `pg_dump` দিয়ে নিজে backup নিয়ে restore পরীক্ষা করুন)।
- একাধিক app instance চালালে OTP/rate-limit-এর জন্য shared store (Redis/database) যোগ করতে হবে; এক instance-এ in-memory ব্যবস্থাই যথেষ্ট।

## Security & privacy — নিরাপত্তা

- Staff session: httpOnly, SameSite=Lax, production-এ Secure cookie; login-এ account ও IP rate limit; password scrypt hash।
- Role scoping সার্ভারেই যাচাই হয়: worker শুধু নিজের কাজ, QC owner/manager/master, payroll/report/settings owner/manager।
- Public tracking শুধু status, delivery/trial date ও due দেখায়; rate-limited। Barcode staff-only, rate-limited, worker customer card resolve করতে পারে না; **QR code সম্পূর্ণ সরানো**।
- Public booking ও appointment-card PDF rate-limited, যাতে কেউ সব slot ভরে ফেলতে বা PDF generation দিয়ে চাপ তৈরি করতে না পারে।
- Security headers: `nosniff`, frame denial, referrer policy, permissions policy, HSTS।
- Database credentials ও secrets কখনো client-এ যায় না; error message-এ ভেতরের তথ্য ফাঁস হয় না, সব বার্তা বাংলায়।
- Payment retry একই idempotency key ও payload দিলে আগের receipt ফেরত দেয়; ভিন্ন payload একই key-তে বা বকেয়ার চেয়ে বেশি payment গ্রহণ করা হয় না। মজুরি QC pass হওয়ার পর earned হিসাবে ধরা হয়।

## Status & roadmap

বর্তমান অবস্থা: বাংলা + English দ্বিভাষিক public site (server-side ভাষা, stitched-label language pill), cutting-table hero ও cursor needle, login/register/staff-login, guided order chain, worker dashboard, settings/customization, reports/PDF, code-structure refactor (services = writes, queries = reads) এবং industry-standard testing pass (security, full cycle, concurrency, performance, bad input, backup/restore) সম্পন্ন। Admin ও worker panel বাংলায়; customer portal-ও আপাতত বাংলায়।

পরবর্তী পরিকল্পনা:

- আসল SMS provider সংযোগ (বর্তমানে message queue/log হয়; webhook adapter তৈরি) — চালু হলে customer OTP login live হবে।
- প্রয়োজনে এক slot-এ একাধিক booking-এর capacity setting।
- প্রয়োজনে customer portal-এর English view।

---

`.env*`, `.local/`, `node_modules/`, `.next/` Git থেকে বাদ। `.env.example`, SQL migrations, package lock এবং `public/images/` project files হিসেবে রাখা হয়েছে। Public Bengali fonts Google Fonts থেকে আসে; internet না থাকলে system fallback fonts ব্যবহৃত হয়।
