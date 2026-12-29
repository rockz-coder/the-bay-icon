# The Bay Icon — website

Complete website for **The Bay Icon – Hotel & Resort Ltd.**: the hotels Sugandha (522 rooms) and Kolatoli (495 rooms) and the planned Sabrang City (200 acres), Cox's Bazar. People reserve a whole room / a share of a room, buy square feet (from 50 sft), and become Club Members (Silver 300 … Icon 5000 sft).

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
- **Second home design "The pearl of the bay"** (Dec 2026, page `/home-2`, waits for the owner's choice; `homeDesign: 'pearl'`): one 3D pearl opens into 14 slices that become the floors of Sugandha, Kolatoli and the gold frame of Sabrang; one pearl on the string = 50 sft. 3D `src/components/homePearl/pearl.js` (stages 0–6, cameras `wide` / `tall`), scroll → stage `PearlScene.tsx` (`data-stage`, `data-tone` on sections), parts `index.tsx`, browser parts `PearlClient.tsx`, styles `home-pearl.css` (only `.pb` and `.bd:has(.pb)`), fonts Marcellus + Albert Sans. Content: `npm run home:pearl` (`-- --refresh` writes the texts again). `home:switch` does not know this design yet.
- **Third design "Still water, golden dusk"** (Dec 2026, waits for the owner's OK; `homeDesign: 'dusk'`, page `/home-3`, and ALL project pages `/projects/<slug>`): one quiet evening, no clock, no people / cars / birds / boats in the 3D (owner: too noisy). 3D `src/components/dusk/dusk.js` + `city.js` (Sabrang City), camera places and note points `places.js` (options for the admin in `src/lib/hotel/tour.ts`: keep both in step), scroll → camera `DuskScene.tsx` (`data-cam`, `data-zone`, `data-notes`, `data-tone`), parts `parts.tsx`, home `index.tsx`, styles `src/app/(frontend)/dusk.css` (on top of `home-pearl.css`, root `pb dk`). The hotel always stands; every stop shows another part with notes (Projects → tab "3D tour"). Pictures always beside title, text and short facts (Projects → "Places & zones"; Photo gallery block: text, facts, small round picture). Content `npm run home:dusk` (`-- --refresh`). `mood-*.webp` = free Unsplash photos for mood only, never another hotel.
- **Hero of the home page and the 3 project pages** (Dec 2026): the visitor holds the 3D model. `src/components/dusk/HeroStage.tsx` (drag to turn, numbers, gold rings, show with pause) writes to `stage.ts`; `dusk.js` (`heroPose`, `heroShow`, `border`, `street`, moon) reads it every frame. Camera places `*-hero`, `*-show-*`, `*-in-*`, `LAND`, `ROAD`, `MARKS`, `POINTS` in `places.js`; admin options `SHOWS`, `RINGS` in `src/lib/hotel/tour.ts` (keep in step). Styles `hero-stage.css`. Admin: Projects → Top of the page → Big numbers ("Shows on the 3D building", small text); Places & zones → "Gold ring". Leaving the first screen ends the show, it must not start again by itself.
- **Design "One day at the hotel" for every page** (Dec 2026, approved by the owner on the home page first). Pages → sidebar **Page design** (`homeDesign`: `day` = new, `standard` = classic). A page runs from morning to night. One living 3D world stands behind the whole site (`<div class="bd">` in the front-end layout, `src/components/world`): the coast with Sugandha (`sugandha.js`), Kolatoli (`kolatoli.js`) and Sabrang (`sabrang.js`); three.js r128 from CDN with checksum, no npm package. Going to another page = the camera flies there. The hour is shown only by the clock in the header, never in the page (owner's wish).
  - Home page only so far (owner tests it there first): parts over the 3D fade out instead of sliding up. `SeaScene.tsx` (`fading`, `--o` 0…1, only when the page has `.bd-hold`): the opening stands still and fades in the first 24% of a screen, the others when their lower edge is above 74% of the screen.
  - `Shot` = part inside the 3D (`data-shot` = camera place in `SHOTS` of `world.js`, `data-hour`), `Sheet` = solid part with a wave edge. `[data-p]` gets `--p` 0…1 while it is scrolled. Page blocks → parts: `src/components/homeDay/index.tsx` + `Sections.tsx`; browser parts `DayClient.tsx`, `PageClient.tsx`. Styles `home-day.css`, `day-pages.css`.
  - Cameras for the admin select "3D view" of the page top: `src/lib/hotel/scenes.ts`. Choose one with free sky on the left, there stand the words.
  - Without 3D (old phone, less motion) a still picture is shown (`public/brand/day-at-the-bay.jpg`).
  - Content script `npm run site:full` (`scripts/site-full.ts`, texts `site-content.ts`, `site-legal.ts`): changes every page once, the version before stays under Pages → Versions; `-- --refresh` writes its pages again. After it the live site needs a redeploy.
- SEO: canonical + title + description on every page (`generateMeta`), JSON-LD (`JsonLd.tsx`: breadcrumbs, FAQ, place, event), `hotel-sitemap.xml` for projects, rooms and events.
