import configPromise from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { HotelSetting, Media, MembershipTier, RoomType } from '@/payload-types'

import type { BedType, ViewType } from './constants'

/* Bay Icon: reads the hotel data for the website (one copy per request). */

export type RoomCard = {
  id: number
  slug: string
  title: string
  tagline: string | null
  summary: string | null
  sizeSqft: number
  totalRooms: number
  bedType: BedType
  view: ViewType
  price: number | null
  nightlyRate: number | null
  available: number
  reserved: number
  sold: number
  shareSplits: number[]
  image: Media | null
  featured: boolean
  /** Name of the hotel this room is in */
  project: string | null
  projectSlug: string | null
}

export type TierCard = {
  id: number
  name: string
  minSqft: number
  color: string | null
  tagline: string | null
  cardImage: Media | null
  personalDiscount: number | null
  freeNights: number | null
  freeNightsNote: string | null
  referralDiscount: number | null
  referralReward: number | null
  groupDiscount: string | null
  summary: string | null
  perks: string[]
}

export type ShareSettings = {
  pricePerSqft: number | null
  minSqft: number
  stepSqft: number
  maxSqft: number
  returnMin: number
  returnMax: number
  downPaymentPercent: number
  installmentMonths: number
  ownerSharePercent: number
  quickPicks: number[]
  disclaimer: string | null
  /** The prices are examples: a small line says so */
  samplePrices: boolean
  handover: string | null
  floors: string | null
}

const asMedia = (v: unknown): Media | null => (v && typeof v === 'object' ? (v as Media) : null)

const isDraft = async () => {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}

export const getHotelSettings = cache(async (): Promise<HotelSetting> => {
  const payload = await getPayload({ config: configPromise })
  return (await payload.findGlobal({ slug: 'hotel-settings', depth: 1 })) as HotelSetting
})

export const getShareSettings = cache(async (): Promise<ShareSettings> => {
  const s = await getHotelSettings()
  const minSqft = s.minSqft || 50
  return {
    pricePerSqft: s.pricePerSqft ?? null,
    minSqft,
    stepSqft: s.stepSqft || 50,
    maxSqft: Math.max(minSqft, s.maxSqft || 5000),
    returnMin: s.returnMin ?? 15,
    returnMax: s.returnMax ?? 25,
    downPaymentPercent: s.downPaymentPercent ?? 30,
    installmentMonths: s.installmentMonths ?? 24,
    ownerSharePercent: s.ownerSharePercent ?? 50,
    quickPicks: (s.quickPicks || []).map((q) => q.sqft).filter((n): n is number => !!n),
    disclaimer: s.disclaimer ?? null,
    samplePrices: s.samplePrices ?? true,
    handover: s.handover ?? null,
    floors: s.floors ?? null,
  }
})

/** Whole-room price: own price, else size × price per sft. */
export const roomPrice = (
  room: Pick<RoomType, 'price' | 'sizeSqft'>,
  pricePerSqft: number | null,
) => room.price ?? (pricePerSqft ? room.sizeSqft * pricePerSqft : null)

const toRoomCard = (doc: RoomType, pricePerSqft: number | null): RoomCard => {
  const units = doc.units || []
  const counted = units.length > 0
  return {
    id: doc.id,
    slug: doc.slug || String(doc.id),
    title: doc.title,
    tagline: doc.tagline ?? null,
    summary: doc.summary ?? null,
    sizeSqft: doc.sizeSqft,
    totalRooms: doc.totalRooms,
    bedType: doc.bedType as BedType,
    view: doc.view as ViewType,
    price: roomPrice(doc, pricePerSqft),
    nightlyRate: doc.nightlyRate ?? null,
    available: counted
      ? units.filter((u) => u.status === 'available').length
      : (doc.availableCount ?? doc.totalRooms),
    reserved: counted
      ? units.filter((u) => u.status === 'reserved').length
      : (doc.reservedCount ?? 0),
    sold: counted ? units.filter((u) => u.status === 'sold').length : (doc.soldCount ?? 0),
    shareSplits: (doc.shareSplits?.length ? doc.shareSplits : ['100'])
      .map(Number)
      .sort((a, b) => b - a),
    image: asMedia(doc.featuredImage),
    featured: Boolean(doc.featured),
    project: doc.project && typeof doc.project === 'object' ? doc.project.title : null,
    projectSlug: doc.project && typeof doc.project === 'object' ? (doc.project.slug ?? null) : null,
  }
}

const sortRooms = (a: RoomCard & { order: number }, b: RoomCard & { order: number }) =>
  Number(b.featured) - Number(a.featured) || a.order - b.order || a.sizeSqft - b.sizeSqft

export const getRoomTypeDocs = cache(async (): Promise<RoomType[]> => {
  const payload = await getPayload({ config: configPromise })
  const draft = await isDraft()
  const res = await payload.find({
    collection: 'room-types',
    draft,
    overrideAccess: draft,
    pagination: false,
    limit: 200,
    depth: 1,
    sort: 'sizeSqft',
  })
  return res.docs as RoomType[]
})

export const getRoomCards = cache(async (): Promise<RoomCard[]> => {
  const [docs, share] = await Promise.all([getRoomTypeDocs(), getShareSettings()])
  return docs
    .map((d) => ({ ...toRoomCard(d, share.pricePerSqft), order: d.sortOrder ?? 9999 }))
    .sort(sortRooms)
    .map(({ order: _order, ...card }) => card)
})

export const getRoomTypeTitles = cache(async () =>
  // both hotels have a room type "Ocean Lite": the hotel is part of the name
  (await getRoomCards()).map((r) => (r.project ? `${r.title}, ${r.project}` : r.title)),
)

export const getRoomTypeBySlug = cache(async (slug: string) => {
  const payload = await getPayload({ config: configPromise })
  const draft = await isDraft()
  const res = await payload.find({
    collection: 'room-types',
    draft,
    overrideAccess: draft,
    limit: 1,
    depth: 1,
    pagination: false,
    where: { slug: { equals: slug } },
  })
  const doc = (res.docs[0] as RoomType | undefined) ?? null
  if (!doc) return null
  const share = await getShareSettings()
  return { doc, card: toRoomCard(doc, share.pricePerSqft) }
})

export const getTierCards = cache(async (): Promise<TierCard[]> => {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'membership-tiers',
    pagination: false,
    limit: 50,
    depth: 1,
    sort: 'minSqft',
  })
  return (res.docs as MembershipTier[]).map((t) => ({
    id: t.id,
    name: t.name,
    minSqft: t.minSqft,
    color: t.color ?? null,
    tagline: t.tagline ?? null,
    cardImage: asMedia(t.cardImage),
    personalDiscount: t.personalDiscount ?? null,
    freeNights: t.freeNights ?? null,
    freeNightsNote: t.freeNightsNote ?? null,
    referralDiscount: t.referralDiscount ?? null,
    referralReward: t.referralReward ?? null,
    groupDiscount: t.groupDiscount ?? null,
    summary: t.summary ?? null,
    perks: (t.perks || []).map((p) => p.text).filter(Boolean),
  }))
})

/** Form ids by Form Builder title (forms are created by the seed). */
export const getFormIdByTitle = cache(async (title: string): Promise<number | null> => {
  const payload = await getPayload({ config: configPromise })
  const res = await payload.find({
    collection: 'forms',
    where: { title: { equals: title } },
    limit: 1,
    depth: 0,
    pagination: false,
  })
  return (res.docs[0]?.id as number | undefined) ?? null
})
