/* Bay Icon: shared lists for the hotel collections (admin + website). */

export const HOTEL_GROUP = 'Hotel'

export const bedOptions = [
  { label: 'Twin / Queen', value: 'twin-queen' },
  { label: 'Queen / King', value: 'queen-king' },
  { label: 'King', value: 'king' },
] as const
export type BedType = (typeof bedOptions)[number]['value']

export const viewOptions = [
  { label: 'Sea view', value: 'sea' },
  { label: 'Partial sea view', value: 'partial-sea' },
  { label: 'Hill view', value: 'hill' },
  { label: 'City view', value: 'city' },
] as const
export type ViewType = (typeof viewOptions)[number]['value']

export const unitStatusOptions = [
  { label: 'Available', value: 'available' },
  { label: 'Reserved', value: 'reserved' },
  { label: 'Sold', value: 'sold' },
] as const
export type UnitStatus = (typeof unitStatusOptions)[number]['value']

/** Ways to own a room: the whole room or a part of it (percent). */
export const shareSplitOptions = [
  { label: 'Whole room (100%)', value: '100' },
  { label: 'Half share (50%)', value: '50' },
  { label: 'Quarter share (25%)', value: '25' },
] as const

/** Form Builder form titles used by the website (created by the seed). */
export const FORM_TITLES = {
  enquiry: 'Room enquiry',
  reserve: 'Reserve a room',
  sqft: 'Square-feet share request',
  membership: 'Membership request',
  visit: 'Visit request',
  contact: 'Contact message',
} as const
