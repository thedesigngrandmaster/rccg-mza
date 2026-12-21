# Mount Zion Assembly (RCCG) — Website + Parish Studio

A mobile-first website for **Mount Zion Assembly**, a parish of The Redeemed
Christian Church of God at 38 Ehi Street, Ijeshatedo, Surulere, Lagos — plus
**Parish Studio**, a private admin dashboard at **`/adb`** with a custom
backend, database and image storage so church staff can publish changes that
appear on the live site immediately.

**Stack:** Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · Framer
Motion · Lucide React · PostgreSQL (`pg`) · pnpm.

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
| `DATABASE_URL` | unset | Postgres connection string. **Set in production (Vercel).** When set, content + uploaded covers live in Postgres. When unset, the local file store is used (`.data/`). |
| `ADMIN_PASSWORD` | `mza-admin` | Password for `/adb`. Change before launch. |
| `ADMIN_SECRET` | derived from the password | HMAC key for the session cookie. Set a long random value. |
| `COOKIE_SECURE` | unset | Set to `true` on HTTPS so the admin cookie is `Secure`. |

While no `ADMIN_PASSWORD` is set, the login screen shows the default demo
password.

---

## Backend, database & storage (custom, no Supabase)

The backend is part of the same Next.js app (API route handlers) — there is no
separate server to host.

| Layer | What it is | Where it runs |
| --- | --- | --- |
| **API / backend** | Next.js route handlers: `/api/adb/login`, `/logout`, `/content` (GET/PUT), `/upload`, plus `/uploads/[name]` for serving cover images | On Vercel, inside the same deployment |
| **Database** | A single-row `site_content` table (`jsonb` document) | Postgres — e.g. **Neon** (free tier, available from the Vercel Marketplace as "Postgres") |
| **Storage** | `uploads` table (`bytea` images, 5 MB max, MIME + magic-byte validated) | Same Postgres database |
| **Auth** | HMAC-signed, HTTP-only session cookie verified on every admin request | Same deployment |

The app creates both tables automatically on first use (`ensureSchema()` in
`src/lib/content.ts`; reference SQL is in `db/schema.sql`). Content is
validated and sanitised server-side on every save and written atomically.

### Deploying on Vercel (where staff edit content)

1. Push this repo to GitHub (`main`). Vercel's project for the repo builds it
   (`vercel.json` pins the Next.js framework).
2. In the Vercel project, open **Storage / Marketplace → Neon (Postgres)** (or
   create a free Neon database anywhere) and copy its connection string.
3. In **Settings → Environment Variables** add:
   - `DATABASE_URL` — the Postgres connection string (Neon sets this for you
     when linked through the Marketplace)
   - `ADMIN_PASSWORD` — a strong password for staff
   - `ADMIN_SECRET` — a long random string (e.g. `openssl rand -hex 32`)
   - `COOKIE_SECURE` — `true`
4. Redeploy. Visit `https://<your-domain>/adb`, sign in, and edit. Every save
   writes to Postgres and refreshes the public pages; cover uploads go to the
   `uploads` table and are served from `/uploads/<name>`.

Without `DATABASE_URL` on Vercel the public site still renders the seed
content, but the admin cannot save (the API returns a clear “no persistent
storage configured” message).

**Alternatives.** Any Postgres works (Neon, Railway, Render, a VPS). To
self-host without a database, run `pnpm build && pnpm start` on a VPS/Docker
with a persistent volume mounted at `.data/` — the file driver stores
`content.json` and uploads there. Back up by copying `.data/` or running
`pg_dump`.

---

## Parish Studio (`/adb`)

Hidden by design: nothing on the public site links to it, it is excluded from
the sitemap and sends `noindex, nofollow` + `no-store`. Type `/adb` in the
address bar.

- **Overview** — counts, recent sermons, live status, this week's services and
  the current homepage announcement.
- **Sermons** — full CRUD: create, edit, delete, search. Live cover preview;
  upload a cover image (or paste a URL) or leave it blank for the editorial
  cover; choose media (MP4, YouTube or Facebook); **Series** manager (add,
  rename with cascade to sermons, future start dates, remove once empty).
- **Events** — dated events CRUD (category, time, location, featured) and the
  regular gatherings list.
- **Announcements** — write, pin, edit, delete.
- **Giving** — bank name, account name, account number, reference note and a
  **Publish** switch (off shows the “coming soon” notice on `/give`).
- **Site & Live** — YouTube/Facebook live links (optional embed URLs), Force
  live, service times (display text plus start/end/weekday for the automatic
  live indicator), address, WhatsApp link, and the pinned homepage
  announcement (message, link, label, message ID).

Every editor validates input, shows inline errors, warns before leaving unsaved
changes, and reports the result in a toast. Saves refresh the prerendered
pages (`revalidatePath("/", "layout")`); sermon pages render per request, so
new or edited sermons are immediate and removed sermons show the not-found
view (with `noindex`) straight away. Uploads are checked by MIME type and file
signature; uploaded files are stored with generated names.

---

## Pages & public design

| Route | What it is |
| --- | --- |
| `/` | Pinned burnt-yellow announcement strip → floating white navbar → indigo gradient hero with red-boxed headline and a snake-y wave → latest sermon → Upcoming highlights (divided list) → Recent messages → service times + Watch Live panel → welcome panel |
| `/sermons` | Archive: search, series chips (including upcoming “Soon” series), date sort, year filter; editorial covers |
| `/sermons/[slug]` | Sermon page (rendered per request): built-in player, YouTube/Facebook embed, or editorial cover with “Recording coming soon”; details, share, related messages |
| `/community` | Hub linking Events and Announcements |
| `/community/events` | Weekly services, dated events, regular gatherings |
| `/community/announcements` | Pinned first, then newest |
| `/give` | Bank-transfer giving with copy buttons, or “coming soon” until published in `/adb` |
| `/contact` | Address, directions, service times, WhatsApp community (no public email) |
| `/visit` | First-time visitor guide |
| `/adb` | Hidden Parish Studio dashboard (+ `/api/adb/*`, `/uploads/[name]`) |

Redirects: `/events` → `/community/events`, `/announcements` →
`/community/announcements`, `/new-here` → `/visit`.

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
└─ media/sermon-sample.mp4    # placeholder clip for seed sermons
db/schema.sql                 # reference Postgres tables (auto-created by the app)
vercel.json                   # pins the Next.js framework for Vercel
src/
├─ app/
│  ├─ layout.tsx              # fonts, metadata, theme + announcement boot script, JSON-LD
│  ├─ not-found.tsx
│  ├─ (site)/                 # public site: home, sermons, community, give, contact, visit
│  ├─ adb/page.tsx            # Parish Studio (login or dashboard)
│  ├─ api/adb/                # login, logout, content, upload
│  ├─ uploads/[name]/route.ts # serves uploaded covers (Postgres bytea or .data/uploads)
│  ├─ sitemap.ts, robots.ts, icon.png, apple-icon.png, globals.css
├─ components/
│  ├─ admin/                  # admin-app, admin-login, panels, ui primitives
│  ├─ home/                   # hero, upcoming-highlights
│  ├─ layout/                 # header-pill, site-header, site-chrome, desktop-nav,
│  │                          # mobile-tab-bar, announcement-bar, footer, theme-toggle
│  ├─ live/, sermons/, events/, community/, give/, ui/
├─ data/                      # seed content (site, sermons, events, announcements, give, defaults)
├─ lib/                       # content store (Postgres + file drivers), auth, live logic, helpers
└─ types/
```

Seed content lives in `src/data/`; live content is served from the store
(Postgres when `DATABASE_URL` is set, otherwise `.data/content.json`) and is
edited in `/adb`.

---

## Speed & accessibility

- **Rendering:** static prerendering for home, archive, community pages,
  give, contact, visit and sitemap; sermon pages, `/adb`, admin APIs and
  uploads are dynamic so edits are immediately consistent.
- **JavaScript:** Home ≈ 153 kB, community/contact/give/visit ≈ 151–152 kB,
  sermons archive ≈ 156 kB, sermon page ≈ 212 kB (includes the player and
  Framer Motion), `/adb` ≈ 178 kB (never shipped to public visitors).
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

- Set `DATABASE_URL`, `ADMIN_PASSWORD`, `ADMIN_SECRET` and `COOKIE_SECURE` in
  Vercel (see above).
- Replace `public/media/sermon-sample.mp4` seed sermons with real recordings
  or YouTube/Facebook links in `/adb`.
- Enter and publish the real bank details in `/adb → Giving`.
- Update the seed YouTube/Facebook live URLs and WhatsApp link in
  `/adb → Site & Live`, and `siteConfig.url` in `src/data/site.ts`.
