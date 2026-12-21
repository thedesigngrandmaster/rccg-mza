# Mount Zion Assembly (RCCG) — Website + Parish Studio

A mobile-first website for **Mount Zion Assembly**, a parish of The Redeemed
Christian Church of God at 38 Ehi Street, Ijeshatedo, Surulere, Lagos — plus
**Parish Studio**, a private admin dashboard at **`/adb`** with a custom
backend and storage so church staff can publish changes that appear on the live
site immediately.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Framer
Motion · Lucide React · PostgreSQL (`pg`) / Vercel Blob (`@vercel/blob`) · pnpm.

---

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm build      # production build
pnpm start      # serve the production build
pnpm lint
pnpm typecheck
```

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | unset | Postgres connection string (Neon, Vercel Postgres, any managed Postgres). When set, content, uploads and the admin password hash live in Postgres. |
| `BLOB_STORE_ID` | unset | Vercel Blob private store connected to the project. Vercel injects it automatically (with an OIDC token) when you connect a Blob store. When set, content, uploads and the credential live in Vercel Blob. |
| `BLOB_READ_WRITE_TOKEN` | unset | Alternative to OIDC for Vercel Blob (use one or the other). |
| `ADMIN_SECRET` | derived from the password hash | Optional HMAC key for the session cookie. When unset, the stored password hash signs sessions, so changing the password signs out other devices. |
| `COOKIE_SECURE` | unset | Set to `true` on HTTPS so the admin cookie is `Secure`. On Vercel it is set automatically. |

**Admin password:** there is no default or hardcoded password. The first
person to open `/adb` creates the password on the “Create your admin password”
screen. It is stored as a salted scrypt hash in the active storage driver and
can be changed any time from the dashboard sidebar. If it is ever lost, delete
the stored credential (`parish-studio/admin.json` in Blob, the `admin_auth`
row in Postgres, or `.data/admin.json` locally) and reload `/adb` to set a new
one.

---

## Backend & storage (custom, no Supabase)

The backend is part of the same Next.js app (API route handlers) — there is no
separate server to host.

| Layer | What it is | Where it runs |
| --- | --- | --- |
| **API / backend** | Next.js route handlers: `/api/adb/setup`, `/login`, `/logout`, `/password`, `/content` (GET/PUT), `/upload`, plus `/uploads/[name]` for serving uploaded cover images | On Vercel, inside the same deployment |
| **Storage** | One content document (`jsonb` / JSON), uploaded cover images (up to 4 MB, MIME + magic-byte validated) and the scrypt-hashed admin credential. Book files live on **Google Drive** and are linked, not stored here. | **Vercel Blob** (private store), **Postgres**, or local files for self-hosting |
| **Auth** | scrypt password hash + HMAC-signed, HTTP-only session cookie verified on every admin request | Same deployment |

### Storage drivers (`src/lib/content.ts`)

The app picks the first driver that is configured:

1. **`DATABASE_URL` → Postgres.** Tables `site_content`, `uploads` and
   `admin_auth` are created automatically on first use (reference SQL in
   `db/schema.sql`).
2. **`BLOB_STORE_ID` (or `BLOB_READ_WRITE_TOKEN`) → Vercel Blob**, private
   access. Blobs are stored under `parish-studio/`: `content.json`,
   `admin.json` and `uploads/<name>`. With a store connected through the
   Vercel dashboard, Vercel injects `BLOB_STORE_ID` and an OIDC token
   automatically — no static secret to copy.
3. **Neither → local files** in `.data/content.json`, `.data/admin.json` and
   `.data/uploads/` (fine for local development or a VPS with a persistent
   disk; **not** persistent on Vercel's serverless filesystem).

If a hosted deployment has no persistent driver, `/adb` shows a clear
“Storage isn’t connected yet” warning and disables saving instead of failing
later.

### Deploying on Vercel

1. Push this repo to GitHub (`main`). Vercel builds it (`vercel.json` pins the
   Next.js framework).
2. Connect persistent storage to the project — either:
   - **Vercel Blob (recommended, simplest):** Project → **Storage** → create a
     **Blob** store with **Private** access → **Connect** it to the project
     (production, preview and development). Vercel adds `BLOB_STORE_ID` and the
     OIDC credential; nothing else to configure.
   - **Neon/Postgres:** Project → **Storage / Marketplace → Postgres**, then
     make sure `DATABASE_URL` is set for production.
3. Optionally add `ADMIN_SECRET` (e.g. `openssl rand -hex 32`) and
   `COOKIE_SECURE=true`.
4. Redeploy. Visit `https://<your-domain>/adb`, create the admin password on
   first visit, and edit. Every save writes to storage and refreshes the
   public pages; uploads are served from `/uploads/<name>`.

The live project is already linked to a private Vercel Blob store
(`mza-parish-studio`) through OIDC, so saving in `/adb` persists across
deployments.

**Alternatives.** Any Postgres works (Neon, Railway, Render, a VPS). To
self-host without a database, run `pnpm build && pnpm start` on a VPS/Docker
with a persistent volume mounted at `.data/` — the file driver stores
`content.json`, `admin.json` and uploads there. Back up by copying `.data/`,
exporting the Blob store, or running `pg_dump`.

---

## Parish Studio (`/adb`)

Hidden by design: nothing on the public site links to it, it is excluded from
the sitemap and sends `noindex, nofollow` + `no-store`. Type `/adb` in the
address bar.

- **First-run setup & sign-in** — on a fresh deployment the first visitor sets
  the admin password; afterwards the same screen becomes a normal sign-in. The
  sidebar shows which storage driver is active and has a **Change password**
  dialog (current + new password, strength rules, signs out other devices).
- **Overview** — counts (including books), recent sermons, live status and
  links, this week's services and the homepage announcement.
- **Sermons** — full CRUD: create, edit, delete, search. Live cover preview;
  upload a cover image (or paste a URL) or leave it blank for the editorial
  cover; choose media (MP4, YouTube or Facebook); **Series** manager (add,
  rename with cascade to sermons, future start dates, remove once empty).
- **Events** — dated events CRUD (category, time, location, featured) and the
  regular gatherings list.
- **Announcements** — write, pin, edit, delete.
- **Books** — manage the youth reading list: title, author, month and year,
  description, optional cover image, and a **Google Drive link** for the book
  file. Links are validated (drive.google.com file links, not folders) and
  saved so the public Download button fetches the file straight from Google
  Drive using its direct-download URL — book files never use this site’s
  storage. Books are grouped by year and month on the public page; the current
  month’s book is featured.
- **Giving** — bank name, account name, account number, reference note and a
  **Publish** switch (off shows the “coming soon” notice on `/give`).
- **Site & Live** — live links with an explicit platform picker: choose
  **YouTube Live**, **Facebook Live** or **Mixlr**, then paste the link. Each
  link is validated against the platform you picked and rejected with a clear
  message if it belongs to another platform (e.g. a Mixlr link filed under
  YouTube). Also: Force live, service times (display text plus start/end/weekday
  for the automatic live indicator), address, WhatsApp link, and the pinned
  homepage announcement (message, link, label, message ID).

Every editor validates input, shows inline errors, warns before leaving unsaved
changes, and reports the result in a toast. All public pages render per request
from the active storage driver (with `Cache-Control: no-store`), so every save
— sermons, events, announcements, books, live links, giving, announcement bar
— is reflected on the public site on the very next page load, with no rebuild
or cache delay. Removed sermon slugs show the not-found view (with `noindex`)
straight away. Uploads are checked by MIME type and file signature; uploaded
files are stored with generated names.

---

## Pages & public design

| Route | What it is |
| --- | --- |
| `/` | Pinned burnt-yellow announcement strip → floating white navbar → indigo gradient hero with red-boxed headline and a snake-y wave → latest sermon → Upcoming highlights (divided list) → Recent messages → Book of the month → service times + Watch Live panel (YouTube, Facebook and Mixlr buttons) → welcome panel |
| `/sermons` | Archive: search, series chips (including upcoming “Soon” series), date sort, year filter; editorial covers |
| `/sermons/[slug]` | Sermon page (rendered per request): built-in player, YouTube/Facebook embed, or editorial cover with “Recording coming soon”; details, share, related messages |
| `/community` | Hub linking Events, Announcements and Books |
| `/community/events` | Weekly services, dated events, regular gatherings |
| `/community/announcements` | Pinned first, then newest |
| `/community/books` | Youth reading list: featured book of the month, then the rest grouped by year → month, with download buttons |
| `/give` | Bank-transfer giving with copy buttons, or “coming soon” until published in `/adb` |
| `/contact` | Address, directions, service times, WhatsApp community (no public email) |
| `/visit` | First-time visitor guide |
| `/adb` | Hidden Parish Studio dashboard (+ `/api/adb/*`, `/uploads/[name]`) |

Redirects: `/events` → `/community/events`, `/announcements` →
`/community/announcements`, `/new-here` → `/visit`.

### Books

The seed reading list lives in `src/data/books.ts` (demo titles such as *The
50th Law*, *The 48 Laws of Power*, *The 7 Habits of Highly Effective People*,
*Life's Greatest Secret* and *Atomic Habits*). The files in `public/books/`
are **tiny clearly-marked placeholder PDFs** — no copyrighted books are
bundled. In `/adb → Books`, paste a Google Drive link for each real book
(shared as “Anyone with the link can view”); the public Download button then
opens Google Drive’s direct download in a new tab. Accepted link formats
include `drive.google.com/file/d/<id>/view`, `/open?id=<id>` and
`/uc?id=<id>`; folder links and non-Drive URLs are rejected with a clear
message. If a Drive file is very large, Google may show its own confirmation
page before the download starts.

---

### Visual language

- **Palette from the crest:** deep indigo (`#1a1468` / `#171160`), crest red
  (`#c2171d` / `#d81810`), a restrained green for WhatsApp, cool neutral
  surfaces (`#f4f5f8` background, white surfaces) and a burnt-yellow
  (`#cf9526`) reserved for the pinned announcement strip. Dark mode is
  opt-in; **light is the default** regardless of OS setting.
- **Navigation:** floating pill navbar — solid white over the hero, turning
  translucent with a backdrop blur once you scroll past the hero. On phones
  and tablets a bottom tab bar (Home, Sermons, Community, Give) takes over.
- **Announcement:** the homepage announcement sits at the very top, above the
  navbar, on a burnt-yellow strip; it is dismissible and remembered per
  message ID.
- **No imagery required:** the hero is pure CSS/SVG (smooth indigo gradient,
  faint crest arches, layered snake-y wave into the next section). There are
  no stock photos, no pixel art and no blurred glow orbs.
- **Sermon covers:** with no uploaded image, the built-in **editorial cover**
  is generated in CSS (container-query units): reading-time row over a rule,
  bold headline, short excerpt, a vertical rail carrying the **YouTube and
  Facebook icons**, and a footer with the preacher's monogram, name, role and
  the crest. Uploading an image in `/adb` replaces it everywhere. Overlay
  play buttons appear on hover/focus only, so covers stay clean.
- **Book covers:** an uploaded cover image, or a flat typographic cover built
  from the book’s title and author (no stock art required).
- **Typography:** Inter only (self-hosted via `next/font`), no serif faces.
- **Clean-copy pass:** removed uppercase eyebrows, middot separators,
  decorative arrows on buttons, pulsing dots, serif italics, coloured left
  borders, glow blobs, dot-grid dithering and the words “quiet”/“real” from
  site copy; converted card-heavy sections (Visit, Contact, Give, Community,
  Events, Announcements, highlights) into lists and divided sections.

---

## Project structure

```
public/
├─ rccg-mza-logo.png          # provided parish crest
├─ books/                     # clearly-marked placeholder PDFs for demo books
└─ media/sermon-sample.mp4    # placeholder clip for seed sermons
db/schema.sql                 # reference Postgres tables (auto-created by the app)
vercel.json                   # pins the Next.js framework for Vercel
src/
├─ app/
│  ├─ layout.tsx              # fonts, metadata, theme + announcement boot script, JSON-LD
│  ├─ not-found.tsx
│  ├─ (site)/                 # public site: home, sermons, community, give, contact, visit
│  ├─ adb/page.tsx            # Parish Studio (first-run setup, login or dashboard)
│  ├─ api/adb/                # setup, login, logout, password, content, upload
│  ├─ uploads/[name]/route.ts # serves uploaded covers (Blob, Postgres or .data/uploads)
│  ├─ sitemap.ts, robots.ts, icon.png, apple-icon.png, globals.css
├─ components/
│  ├─ admin/                  # admin-app, admin-login, admin-setup, panels, ui primitives
│  ├─ books/                  # book cover + public book card
│  ├─ home/                   # hero, upcoming-highlights
│  ├─ layout/                 # header-pill, site-header, site-chrome, desktop-nav,
│  │                          # mobile-tab-bar, announcement-bar, footer, theme-toggle
│  ├─ live/, sermons/, events/, community/, give/, ui/
├─ data/                      # seed content (site, sermons, events, announcements, books, defaults)
├─ lib/                       # content store (Blob + Postgres + file drivers), auth, live links, helpers
└─ types/
```

Seed content lives in `src/data/`; live content is served from the store
(Vercel Blob when `BLOB_STORE_ID` is set, Postgres when `DATABASE_URL` is set,
otherwise `.data/content.json`) and is edited in `/adb`.

---

## Speed & accessibility

- **Rendering:** every public page, the sitemap, `/adb`, admin APIs and
  uploads are rendered per request from live storage. Nothing is prerendered
  at build time, so edits saved in Parish Studio appear immediately on the
  next request (and responses are sent with `no-store` so browsers and CDNs
  never serve stale content).
- **JavaScript:** Home ≈ 154 kB, community/contact/give/visit ≈ 151–152 kB,
  sermons archive ≈ 156 kB, sermon page ≈ 212 kB (includes the player and
  Framer Motion), `/adb` ≈ 177 kB (never shipped to public visitors).
- Hero, covers and icons are CSS/SVG/vector (no image payload); video uses
  `preload="none"`; uploads are immutable-cached; `/media/*` long-cached;
  fonts use `display: swap`; security headers on every route; `noindex` +
  `no-store` on `/adb` and admin APIs.
- Semantic landmarks, one `h1` per page, labelled controls, visible focus
  rings, skip link, AA text contrast in both themes, player keyboard controls
  (`Space`/`K`, `M`, `F`, arrows), alert dialogs with Escape-to-close and
  live-region toasts.

---

## 21st references

Previews from 21st.dev used for layout inspiration only (no code copied):

- **Navbar:** *Floating Glassmorphic Navbar with Morphing Pill Indicator*
  (@themeocean), *Pill header* (@hasral), *Elevate Navbar* (@hyperiux).
- **Announcement placement:** Supademo, Modal, Make and BrowserStack
  announcement + navigation captures in the 21st Sites collection.
- **Admin dashboard:** Fathom Analytics “Analytics dashboard preview”,
  ShadcnStore *App Dashboard Layout* (@shadcnstore), Wenslty *Sidebar*
  (@wensity) and an Origin-UI-style form/preview split for editors.
- An earlier hero iteration referenced the Browserbase hero
  (`www.browserbase.com/02-section`); it has since been replaced.

---

## Before launch

- Confirm storage is connected in Vercel (the private Blob store
  `mza-parish-studio` is already linked; or set `DATABASE_URL`), and optionally
  set `ADMIN_SECRET` and `COOKIE_SECURE`.
- Open `/adb` and create the admin password (there is no default password).
- Replace the placeholder demo books with real Google Drive links in
  `/adb → Books` (each book can keep or drop the bundled placeholder), and
  replace `public/media/sermon-sample.mp4` seed sermons with real recordings
  or YouTube/Facebook links in `/adb`.
- Enter and publish the real bank details in `/adb → Giving`.
- Update the seed live links (YouTube, Facebook and Mixlr) and WhatsApp link in
  `/adb → Site & Live`, and `siteConfig.url` in `src/data/site.ts`.
