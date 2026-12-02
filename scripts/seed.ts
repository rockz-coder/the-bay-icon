/**
 * Bay Icon: demo content from the brochure + the website forms.  Run:  npm run seed
 *
 * - Safe to run more than once: demo room types and membership levels are found again
 *   (by slug / name and the "Demo content" mark) and updated, never duplicated.
 * - Room types and membership levels it creates have "Demo content" ticked; demo images
 *   have alt text starting with "Demo ·". Remove them with  npm run seed:remove
 * - Forms are created once (by title) and never overwritten. They are NOT demo content.
 * - Hotel settings are filled only when they are still empty (price per sft not set).
 * - Pages are created once: a page whose slug already exists is never changed.
 * - It never changes or deletes your own (non-demo) documents.
 */
import config from '@payload-config'
import fs from 'node:fs'
import path from 'node:path'
import { type CollectionSlug, getPayload, type Payload, type Where } from 'payload'

import { FORM_TITLES } from '../src/lib/hotel/constants'
import {
  type ImageKey,
  amenities,
  bedSizes,
  comforts,
  demoImages,
  demoRooms,
  demoTiers,
  projectFacts,
} from './seed-data'
import { type FormIds, demoPages } from './seed-pages'

type Doc = Record<string, unknown> & { id: number }

const context = { disableRevalidate: true } // no website cache to refresh from a script
const IMAGES = path.resolve(process.cwd(), 'scripts/seed-images')

/** Demo price per sft (Tk). The brochure has no prices — the owner sets the real one. */
const DEMO_PRICE_PER_SQFT = 15000

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Create or update one demo document (English). */
const upsert = async (
  payload: Payload,
  collection: CollectionSlug,
  key: Where,
  data: Record<string, unknown>,
): Promise<Doc> => {
  const found = (await payload.find({
    collection,
    where: { and: [{ demo: { equals: true } }, key] },
    limit: 1,
    depth: 0,
    draft: true,
  } as never)) as unknown as { docs: Doc[] }
  const existing = found.docs[0]
  const args = { collection, data: { ...data, demo: true }, locale: 'en', depth: 0, context }
  return (existing
    ? await payload.update({ ...args, id: existing.id } as never)
    : await payload.create(args as never)) as unknown as Doc
}

const richText = (text: string) => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr',
    children: [
      {
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        children: [{ type: 'text', text, format: 0, style: '', mode: 'normal', detail: 0, version: 1 }],
      },
    ],
  },
})

const field = (name: string, label: string, required = false, blockType = 'text', width = 100) => ({
  blockType,
  name,
  label,
  required,
  width,
})

/* ------------------------------------------------------------------ */
/* Forms (Form Builder → Form Submissions)                              */
/* ------------------------------------------------------------------ */

/*
 * The room page, the square-feet calculator and the hotel blocks send only name + phone
 * plus some hidden values (room, unit, share, sqft). The visit, membership and contact
 * forms are shown with all their fields. A field named "room" becomes a room-type list.
 */
const forms = [
  {
    key: 'enquiry',
    title: FORM_TITLES.enquiry,
    submitButtonLabel: 'Request a callback',
    confirmation: 'Thank you — an advisor will call you shortly.',
    fields: [
      field('name', 'Full name', true),
      field('phone', 'Phone', true),
      field('room', 'Room type'),
      field('message', 'Message', false, 'textarea'),
    ],
  },
  {
    key: 'reserve',
    title: FORM_TITLES.reserve,
    submitButtonLabel: 'Reserve this room',
    confirmation: 'Thank you — the room is on hold. An advisor will call you shortly.',
    fields: [
      field('name', 'Full name', true),
      field('phone', 'Phone', true),
      field('room', 'Room type'),
      field('unit', 'Room number'),
      field('share', 'Share'),
      field('sqft', 'Square feet'),
    ],
  },
  {
    key: 'sqft',
    title: FORM_TITLES.sqft,
    submitButtonLabel: 'Send me the details',
    confirmation: 'Thank you — an advisor will call you with the details.',
    fields: [
      field('name', 'Full name', true),
      field('phone', 'Phone', true),
      field('sqft', 'Square feet'),
      field('message', 'Message', false, 'textarea'),
    ],
  },
  {
    key: 'membership',
    title: FORM_TITLES.membership,
    submitButtonLabel: 'Send request',
    confirmation: 'Thank you — an advisor will call you about membership.',
    fields: [
      field('name', 'Full name', true, 'text', 50),
      field('phone', 'Phone', true, 'text', 50),
      {
        ...field('level', 'Membership level'),
        blockType: 'select',
        options: demoTiers.map((t) => ({
          label: `${t.name} (${t.minSqft} sft)`,
          value: `${t.name} (${t.minSqft})`,
        })),
      },
      field('message', 'Anything we should know?', false, 'textarea'),
    ],
  },
  {
    key: 'visit',
    title: FORM_TITLES.visit,
    submitButtonLabel: 'Book my visit',
    confirmation: 'Thank you — we will call you to confirm the day and time.',
    fields: [
      field('name', 'Full name', true, 'text', 50),
      field('phone', 'Phone', true, 'text', 50),
      {
        ...field('office', 'Which office?'),
        blockType: 'select',
        options: ['Gulshan (head office)', 'Malibagh', 'New Circular Road', 'Uday Tower, Gulshan'].map(
          (v) => ({ label: v, value: v }),
        ),
      },
      field('date', 'Preferred day', false, 'text', 50),
      field('room', 'Interested in', false, 'text', 50),
    ],
  },
  {
    key: 'contact',
    title: FORM_TITLES.contact,
    submitButtonLabel: 'Send message',
    confirmation: 'Thank you — we will reply within one working day.',
    fields: [
      field('name', 'Full name', true, 'text', 50),
      field('phone', 'Phone', true, 'text', 50),
      field('email', 'Email', false, 'email'),
      field('message', 'Message', true, 'textarea'),
    ],
  },
] as const

/* ------------------------------------------------------------------ */
/* Room numbers                                                         */
/* ------------------------------------------------------------------ */

// Demo statuses: about 60% available, 15% reserved, 25% sold
const STATUS = ['available', 'sold', 'available', 'available', 'reserved', 'available', 'sold', 'available'] as const

/** Spreads each room type over its floors; room number = floor + 2-digit number (e.g. 1207). */
const makeUnits = () => {
  const perFloor = new Map<number, number>()
  let i = 0
  return demoRooms.map((room) => {
    const [from, to] = room.floors
    const floors = Array.from({ length: to - from + 1 }, (_, k) => from + k)
    return Array.from({ length: room.totalRooms }, (_, n) => {
      const floor = floors[n % floors.length]
      const next = (perFloor.get(floor) || 0) + 1
      perFloor.set(floor, next)
      return { code: `${floor}${String(next).padStart(2, '0')}`, floor, status: STATUS[i++ % STATUS.length] }
    })
  })
}

/* ------------------------------------------------------------------ */
/* Run                                                                 */
/* ------------------------------------------------------------------ */

const run = async () => {
  const payload = await getPayload({ config })
  const log = (msg: string) => console.log(`  ${msg}`)
  console.log('The Bay Icon demo seed')

  // 1. Forms (created once, never overwritten)
  const formIds = {} as FormIds
  for (const form of forms) {
    const found = await payload.find({
      collection: 'forms',
      where: { title: { equals: form.title } },
      limit: 1,
      depth: 0,
    })
    if (found.docs[0]) {
      formIds[form.key] = found.docs[0].id as number
      continue
    }
    const doc = await payload.create({
      collection: 'forms',
      data: {
        title: form.title,
        fields: form.fields,
        submitButtonLabel: form.submitButtonLabel,
        confirmationType: 'message',
        confirmationMessage: richText(form.confirmation),
      } as never,
      context,
    })
    formIds[form.key] = doc.id as number
  }
  log(`forms: ${forms.map((f) => f.title).join(', ')}`)

  // 2. Images (from scripts/seed-images, taken from the brochure)
  const images = {} as Record<ImageKey, number>
  for (const [key, { file, alt }] of Object.entries(demoImages) as [ImageKey, { file: string; alt: string }][]) {
    const found = await payload.find({ collection: 'media', where: { alt: { equals: alt } }, limit: 1, depth: 0 })
    if (found.docs[0]) {
      images[key] = found.docs[0].id as number
      continue
    }
    const data = fs.readFileSync(path.join(IMAGES, file))
    const media = await payload.create({
      collection: 'media',
      data: { alt },
      file: { data, mimetype: 'image/jpeg', name: `demo-${file}`, size: data.length },
      context,
    })
    images[key] = media.id as number
  }
  log(`images: ${Object.keys(images).length}`)

  // 3. Membership levels
  for (const t of demoTiers) {
    const { image, perks, ...rest } = t
    await upsert(payload, 'membership-tiers', { name: { equals: t.name } }, {
      ...rest,
      cardImage: images[image],
      perks: perks.map((text) => ({ text })),
    })
  }
  log(`membership levels: ${demoTiers.map((t) => `${t.name} (${t.minSqft})`).join(', ')}`)

  // 4. Room types (with every room number)
  const units = makeUnits()
  const gallery = [
    { image: images.roomBedroom, caption: 'Guest room' },
    { image: images.seasideDining, caption: 'Seaside al fresco dining' },
    { image: images.lobby, caption: 'Lobby' },
    { image: images.goldenFoyer, caption: 'The Golden Foyer' },
  ]
  for (const [i, room] of demoRooms.entries()) {
    const { floors: _floors, highlights, featured, ...rest } = room
    await upsert(payload, 'room-types', { slug: { equals: room.slug } }, {
      ...rest,
      shareSplits: ['100', '50', '25'],
      highlights: highlights.map((text) => ({ text })),
      featuredImage: images.roomBedroom,
      gallery,
      units: units[i],
      featured: !!featured,
      sortOrder: i + 1,
      generateSlug: false,
      _status: 'published',
    })
  }
  log(`room types: ${demoRooms.length} (${units.flat().length} rooms)`)

  // 5. Hotel settings (only when still empty)
  const settings = await payload.findGlobal({ slug: 'hotel-settings', depth: 0 })
  if (!settings.pricePerSqft) {
    await payload.updateGlobal({
      slug: 'hotel-settings',
      locale: 'en',
      context,
      data: {
        pricePerSqft: DEMO_PRICE_PER_SQFT,
        minSqft: 50,
        stepSqft: 50,
        maxSqft: 5000,
        returnMin: 15,
        returnMax: 25,
        downPaymentPercent: 30,
        installmentMonths: 24,
        ownerSharePercent: 50,
        quickPicks: [50, 100, 300, 600, 1000, 2000, 3000, 5000].map((sqft) => ({ sqft })),
        disclaimer:
          'Demo price. Yearly revenue of 15%–25% is a projection from the brochure, not a guarantee. Terms and conditions apply.',
        facts: projectFacts,
        handover: 'March 2026',
        floors: 'B+G+13',
        address: 'Plot No # 03 & 04, Road # 01, Sugandha Point, Cox’s Bazar',
        amenities: amenities.map((text) => ({ text })),
        comforts: comforts.map((text) => ({ text })),
        bedSizes,
        reserveForm: formIds.reserve,
        enquiryForm: formIds.enquiry,
        reserveHours: 48,
      } as never,
    })
    log(`hotel settings: filled (demo price ${DEMO_PRICE_PER_SQFT.toLocaleString('en')} Tk per sft)`)
  } else {
    log('hotel settings: already saved by someone — not changed')
  }

  // 6. Pages (created once)
  for (const { slug, ...tree } of demoPages(images, formIds)) {
    const own = await payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      draft: true,
    })
    if (own.docs[0]) {
      log(`page /${slug}: already exists — not changed`)
      continue
    }
    await payload.create({
      collection: 'pages',
      locale: 'en',
      depth: 0,
      context,
      data: {
        ...tree,
        slug,
        hero: { type: 'none' },
        demo: true,
        _status: 'published',
        publishedAt: new Date().toISOString(),
      } as never,
    })
    log(`page: /${slug === 'home' ? '' : slug}`)
  }

  console.log('Done. In the admin use Filters → "Demo content" is true to find demo documents.')
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
