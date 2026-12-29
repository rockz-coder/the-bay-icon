import type { BedType, ViewType } from '@/lib/hotel/constants'
import type { RoomCard } from '@/lib/hotel/data'

/* Bay Icon: words for the values of the hotel data (no hooks). */

export const BED_LABEL: Record<BedType, string> = {
  'twin-queen': 'Twin / Queen bed',
  'queen-king': 'Queen / King bed',
  king: 'King bed',
}

export const VIEW_LABEL: Record<ViewType, string> = {
  sea: 'Sea view',
  'partial-sea': 'Partial sea view',
  hill: 'Hill view',
  city: 'City view',
}

export const SHARE_LABEL: Record<number, string> = {
  100: 'Whole room',
  50: 'Half share',
  25: 'Quarter share',
}

/** "12 of 55 available", "Sold out", … */
export const availabilityText = (room: Pick<RoomCard, 'available' | 'totalRooms'>) =>
  room.available <= 0
    ? 'Sold out'
    : room.available <= 3
      ? `Only ${room.available} left`
      : `${room.available} of ${room.totalRooms} available`
