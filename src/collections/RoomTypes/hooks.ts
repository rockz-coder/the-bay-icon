import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  CollectionBeforeChangeHook,
} from 'payload'

import { revalidatePath } from 'next/cache'

/* Bay Icon: refresh the website pages that show room types after a change. */

const refresh = (slug?: string | null) => {
  revalidatePath('/')
  revalidatePath('/rooms')
  if (slug) revalidatePath(`/rooms/${slug}`)
  revalidatePath('/[slug]', 'page')
  revalidatePath('/projects/[slug]', 'page')
}

export const revalidateRoomType: CollectionAfterChangeHook = ({ doc, previousDoc, req }) => {
  if (!req.context.disableRevalidate) {
    refresh(doc?.slug)
    if (previousDoc?.slug && previousDoc.slug !== doc?.slug) refresh(previousDoc.slug)
  }
  return doc
}

export const revalidateRoomTypeDelete: CollectionAfterDeleteHook = ({ doc, req }) => {
  if (!req.context.disableRevalidate) refresh(doc?.slug)
  return doc
}

/** For collections / globals that every hotel page reads (tiers, settings). */
export const revalidateHotel = ({ doc, req }: { doc: unknown; req: { context: Record<string, unknown> } }) => {
  if (!req.context.disableRevalidate) refresh(null)
  return doc
}

/**
 * Counts Available / Reserved / Sold from the Rooms tab. When no rooms are listed,
 * all "Number of rooms" count as available.
 */
export const syncUnitCounts: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  const units = (data.units ?? originalDoc?.units) as { status?: string }[] | undefined
  const total = Number(data.totalRooms ?? originalDoc?.totalRooms ?? 0)
  if (Array.isArray(units) && units.length > 0) {
    data.availableCount = units.filter((u) => u.status === 'available').length
    data.reservedCount = units.filter((u) => u.status === 'reserved').length
    data.soldCount = units.filter((u) => u.status === 'sold').length
  } else {
    data.availableCount = total
    data.reservedCount = 0
    data.soldCount = 0
  }
  return data
}
