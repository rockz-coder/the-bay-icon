# The Bay Icon — website

Hotel share website for **The Bay Icon** (Bay Icon International Hotel & Resort Ltd.), a 5-star hotel at Sugandha Point, Cox's Bazar. People reserve a whole room / a share of a room, buy square feet (from 50 sft), and become Club Members (Silver 300 … Icon 5000 sft).

Next.js 16 + Payload CMS 3 + PostgreSQL (Neon). Copied from the GCL Property website (`D:\goldeneye-website`) and turned into a hotel site. Built from the Payload **website** template. Source of the content: the brochure PDF in the project root (git-ignored).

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
- **Room types** (`room-types`, `src/collections/RoomTypes`): size, total rooms, bed, view, price (empty = size × price per sft), nightly rate, share splits (100/50/25), highlights, photos, and the **Rooms** tab (`units[code, floor, status]`). Hidden counts are set by `syncUnitCounts`.
- **Membership levels** (`membership-tiers`): the number in the name is the sft you must own (`minSqft`). `tierFor()` in `src/lib/hotel/tiers.ts`.
- **Hotel settings** global (`hotel-settings`, `src/HotelSettings`): price per sft, sft slider, revenue %, down payment, instalments, owner share, quick picks, project facts, amenities, bed sizes, room-page forms.
- Data helpers: `src/lib/hotel/data.ts` (server only — don't import from client components). Constants + form titles: `src/lib/hotel/constants.ts`. Money: `src/lib/format.ts`.
- Leads go to Form Builder → Form Submissions via `src/lib/leads.ts`. Form titles in `FORM_TITLES`; a form field named `room` becomes a room-type list.

## Front end
- Pages are made of page blocks (slugs `ge…`, config `src/blocks/page`, front `src/components/pageBlocks`). Hotel blocks: `src/blocks/page/hotel.ts` + `src/components/hotel` (HotelHero, RoomTypes, SqftShare calculator, Membership, Income, Gallery, Highlights, Location).
- Room page: `src/app/(frontend)/rooms/[slug]/page.tsx` (floor list to pick a room, reserve card, income example, membership by share). `/rooms` itself is a normal Page (slug `rooms`).
- Interactive parts are client components (`HotelClient.tsx`, `RoomClient.tsx`); pass plain data, never functions.
- Admin: custom sidebar `src/components/admin/Nav` ("Hotel" group — add new collections there), dashboard `src/components/admin/Dashboard`, light theme `src/app/(payload)/goldeneye-admin.scss`.
- Schema changes in dev: never drop and add a column/table in the same push (drizzle asks an interactive question and the dev server hangs).
- Block `dbName` must include the parent table (e.g. ``dbName: ({ tableName }) => `${tableName}_blocks_x` ``).

## Demo data
- `npm run seed` (`scripts/seed.ts`, data in `scripts/seed-data.ts`, pages in `scripts/seed-pages.ts`, photos in `scripts/seed-images/`). Remove with `npm run seed:remove` (`-- --all`, `-- --dry-run`).
- From the brochure: room names, counts, sizes, beds, membership levels and benefits, amenities, facts, offices. **Demo (owner must replace):** price per sft, nightly rates, room views, room numbers/status, location distances.

## Design
- Hotel look: **logo colours — navy + gold** (Phase 2; draft image in git-ignored `project-sources/home-blue-gold/`). Tokens in `src/app/(frontend)/globals.css` (class names stay `ge-*`): `ink` #1f2263 text, `navy` #161940 dark sections, `navy-2` #2b2e78 logo blue (headings, buttons, numbers strip), `gold` #c9a24f, `gold-light` #d6b66a (gold on dark), `gold-ink` #8c6b1d (small gold text on light), `brass` #a8822c (italic heading words, prices), `cta` #8f6d1d gold button with white text, `paper` ivory #fbf8f1.
- Fonts: DM Serif Display (display, `ge-disp`), Manrope (body), Hind Siliguri (Bangla) via `next/font/google`.
- Logo: `src/components/BayIconLogo` (files in `public/brand/`).
- **The new design is the Home page since 27 Dec 2026** (owner: "make the new page as home page for all sites"): `npm run home:switch` gave it the slug `home`; the old home page is kept unpublished as `home-old`. `npm run home:switch -- --back` puts the old one back (then redeploy).
- **Home page design "One day at the hotel"** (Dec 2026, approved by the owner): page `/` (was `/home-2`), chosen in Pages → sidebar **Home page design** (`homeDesign` = `day`). The page runs from 6:12 am to 10 pm: behind it is a living 3D world of the hotel and the beach (`world.js`, three.js r128 from CDN with checksum, no npm package): boats, umbrellas, people, traffic, kites, sunset, lit windows (one light = 50 sft), sky lanterns. The hour is shown only by the clock in the header, never in the page (owner's wish). Hour and camera place of every section: `DAY` in `index.tsx`; camera places: `SHOTS` and colours of the day: `DAY` in `world.js`. A chosen room turns the balcony to its real view (sea / hill / city). Without 3D a still picture is shown (`public/brand/day-at-the-bay.jpg`). The first, quieter version is git tag `home-day-v1`. Code `src/components/homeDay`, styles `src/app/(frontend)/home-day.css`, content script `npm run home:day` (`-- --publish`). Own header and footer; the normal ones are hidden by `body:has(...)`. The first home page is not changed.
