# The Bay Icon — website

Complete website for **The Bay Icon – Hotel & Resort Ltd.**: the hotels Sugandha (525 rooms) and Kolatoli (495 rooms) and the planned Sabrang City (850 acres), Cox's Bazar. People reserve a whole room / a share of a room, buy square feet (from 50 sft), and become Club Members (Silver 300 … Icon 5000 sft).

Next.js 16 + Payload CMS 3 + PostgreSQL (Neon). Copied from the GCL Property website (`D:\goldeneye-website`) and turned into a hotel site. Built from the Payload **website** template. Source of the content: the brochure PDF in the project root and the company's old website thebayicon.com (pictures in git-ignored `project-sources/old-website/`, the used ones in `scripts/seed-images/site/`).

## Rules
- Work in phases. After each phase: stop, commit, tag `phase-N`, wait for "go on".
- Report in short, easy English: what was built, where to click in the admin, what was assumed. The owner is a WordPress developer.
- **Keep everything from the default template** (Pages, Posts, Media, Categories, Users, Header/Footer, plugins, folder layout). Only ADD. Mark changes inside template files with a `// Bay Icon:` comment (older ones say `// Goldeneye:`).
- **No extra packages** without asking. Also allowed: `@payloadcms/storage-vercel-blob` (Vercel deploy; Media in Blob when `BLOB_READ_WRITE_TOKEN` is set, `npm run media:to-blob` copies `public/media` there).
- Demo on Vercel: https://the-bay-icon.vercel.app (project `the-bay-icon`, Blob store `the-bay-icon-blob`, region Singapore). Every push to `main` redeploys. On a `*.vercel.app` or local address every page sends `X-Robots-Tag: noindex` (`next.config.ts`). The live site does not change database tables by itself: run schema changes from local `npm run dev` first (same Neon database).
- Single website. Localization: `en` (default) and `bn`, fallback to `en`. All human-readable text fields `localized: true`. Numbers, images, status and codes are not localized. Bangla front end not built yet.
- TypeScript. After changing collections/fields/admin components run `npm run generate:types` and `npm run generate:importmap`; `npm run build` must pass, `npm run lint` must have no errors.
- Windows, npm. Node `^22.23.5 || ^24.22.3` (Payload requirement).
- Git: commit + tag each phase on `main`. **Never push unless the owner asks.** Never commit `.env` or the brochure PDF.
- Env var names come from the template: `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL`, `CRON_SECRET`, `PREVIEW_SECRET`. The owner pastes the database URL into `.env` — never ask for it in chat.
- Never touch the owner's own documents; prefix temporary test data with TEST and delete it.

## Data model
- **Projects** (`projects`, `src/collections/Projects`): one document per hotel / city, page `/projects/<slug>`, empty parts are hidden. `model` = which 3D building stands behind the page. A new building needs a new 3D model. The array `numbers` has `dbName: 'projects_figures'` because Payload keeps the table name `projects_numbers` for itself.
- **Investor events** (`events`): page `/events/<slug>`; no date = "Date to be announced"; the form gets the event name as a fixed value.
- The journal = default **Posts** at `/posts`.
- **Room types** (`room-types`, field `project` = the hotel; `src/collections/RoomTypes`): size, total rooms, bed, view, price (empty = size × price per sft), nightly rate, share splits (100/50/25), highlights, photos, and the **Rooms** tab (`units[code, floor, status]`). Hidden counts are set by `syncUnitCounts`.
- **Membership levels** (`membership-tiers`): the number in the name is the sft you must own (`minSqft`). `tierFor()` in `src/lib/hotel/tiers.ts`.
- **Hotel settings** global (`hotel-settings`, `src/HotelSettings`): price per sft, sft slider, revenue %, down payment, instalments, owner share, quick picks, project facts, amenities, bed sizes, room-page forms.
- Data helpers: `src/lib/hotel/data.ts` (server only — don't import from client components). Constants + form titles: `src/lib/hotel/constants.ts`. Money: `src/lib/format.ts`.
- Leads go to Form Builder → Form Submissions via `src/lib/leads.ts`. Form titles in `FORM_TITLES`; a form field named `room` becomes a room-type list.

## Front end
- One design on every page: **"Still water, golden dusk"** (night plum, mother-of-pearl, gold; chosen by the owner 29 Dec 2026; the older designs are deleted). `Dusk` = the frame with the 3D (`src/components/dusk/index.tsx`), `DuskBlocks` draws the page blocks (slugs `ge…`, config `src/blocks/page`; hotel blocks `hotel.ts`). Default template blocks go through `src/blocks/RenderBlocks.tsx`. Old blocks are hidden from "Add block" by `OLD` / `usableBlocks()`.
- `src/components/dusk`: `sections.tsx` (one part per block), `clients.tsx` (parts that react: string of pearls, payment plan, room finder, year ring, club levels), `RoomClient.tsx` (room page), `Album.tsx` (gallery), `parts.tsx` (`Chapter`, `Top`, …). `src/components/site`: header, scroll engine `Motion.tsx` (`[data-p]` gets `--p` 0…1, `.rv` gets `.on`), cards, video, JSON-LD.
- Styles in this order: `globals.css` (tokens), `site.css` (base, header, forms, footer), `dusk.css` (3D chapters), `hero-stage.css`, `pages.css` (inner pages). Root classes `bd pb` (layout) and `dk` (page).
- Routes: `/`, `/<page>`, `/projects/<slug>`, `/rooms/<slug>`, `/events/<slug>`, `/posts`, `/search`. `/rooms`, `/projects`, `/events` themselves are normal Pages.
- Client components get plain data, never functions.
- Admin: custom sidebar `src/components/admin/Nav` ("Hotel" group — add new collections there), dashboard `src/components/admin/Dashboard`, light theme `src/app/(payload)/goldeneye-admin.scss`.
- Schema changes in dev: never drop and add a column/table in the same push (drizzle asks an interactive question and the dev server hangs).
- Block `dbName` must include the parent table (e.g. ``dbName: ({ tableName }) => `${tableName}_blocks_x` ``).

## Content scripts (safe to run again; the live site needs a redeploy afterwards)
- In a content script give every call its own options: `context: { ...context }`. The storage plugin marks a shared object with "skip upload" and later pictures never reach Blob, without an error.
- `npm run seed` (rooms, club levels, settings, forms) → `npm run site:full` (all pages, projects, events, stories, menu, footer; texts in `site-content.ts`, `site-legal.ts`; `-- --refresh` writes its pages again) → `npm run home:dusk` (Home page + 3D tours of the projects; removes home pages of older designs). Remove demo data: `npm run seed:remove` (`-- --all`, `-- --dry-run`).
- `.env` and the live site share one database. Rehearse on a copy first.
- **Samples the owner must replace:** price per sft, nightly rates, room views, room numbers / status, event dates. Hotel settings → "The prices are examples" shows the small line "Sample prices…" next to every price; untick it when the prices are real.
- Numbers from the old website: Sugandha 525 rooms (the room types add up to 522), Sabrang City 850 acres (one old page says 377).

## Design
- Calm, minimal, rich. No clock or times in page content (event times are fine), no people / cars / birds / boats in the 3D, no animation that starts again by itself.
- Fonts: Marcellus (headings), Albert Sans (text), Hind Siliguri (Bangla) via `next/font/google`. Logo: `src/components/BayIconLogo` (files in `public/brand/`).
- 3D (three.js r128 from CDN with checksum, `three.ts`): `dusk.js` (hotels, sea, sky), `city.js` (Sabrang City), `models/` (the two hotels), `pearl.js` (string of pearls). Camera places and note points: `places.js`; the admin options are in `src/lib/hotel/tour.ts`: keep both in step. `DuskScene.tsx` reads `data-cam`, `data-zone`, `data-notes`, `data-tone` from the parts of the page. Admin: Page top and closing block → "3D place behind the words"; Projects → tab "3D tour".
- Hero of the home page and the 3 projects: the visitor turns the model. `HeroStage.tsx` writes to `stage.ts`, `dusk.js` reads it. Places `*-hero`, `*-show-*`, `*-in-*`; admin options `SHOWS`, `RINGS` in `tour.ts`. Leaving the first screen ends the show.
- `mood-*.webp` = free Unsplash photos for mood only, never another hotel.
- SEO: canonical + title + description on every page (`generateMeta`), JSON-LD (`JsonLd.tsx`: breadcrumbs, FAQ, place, event), `hotel-sitemap.xml` for projects, rooms and events.
