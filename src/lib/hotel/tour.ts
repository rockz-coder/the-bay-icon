/*
 * Bay Icon: camera places for Projects → 3D tour. The values are names in
 * src/components/dusk/places.js (SHOTS = where the camera stands, SPOTS = what the notes point to).
 */
export const TOUR_PLACES = [
  { label: 'Sugandha: from the sea (tower, rooms, waterfall)', value: 's-front' },
  { label: 'Sugandha: waterfall and pool (waterfall, pool, balconies)', value: 's-fall' },
  { label: 'Sugandha: green terraces (terraces, rooms, sun deck)', value: 's-terrace' },
  { label: 'Sugandha: the roof (sky lounge, round tower, garden)', value: 's-roof' },
  { label: 'Sugandha: the entrance (canopy, lobby, sun deck)', value: 's-door' },
  { label: 'Kolatoli: from the sea (roof, pool terrace, rooms)', value: 'k-front' },
  { label: 'Kolatoli: the wave (balconies, sea rooms, lawn)', value: 'k-wave' },
  { label: 'Kolatoli: pool terrace (pool, deck, rooms)', value: 'k-pool' },
  { label: 'Kolatoli: glass dome (dome, terrace)', value: 'k-dome' },
  { label: 'Kolatoli: the roof (ring roof, restaurant)', value: 'k-roof' },
  { label: 'Kolatoli: the lawn (lawn, terrace, balconies)', value: 'k-lawn' },
]

/** Views for "3D place behind the heading" of a page (Pages → Page hero, Closing band) */
export const PAGE_VIEWS = [
  { label: 'No 3D', value: 'none' },
  { label: 'Sugandha: from the water', value: 's-open' },
  { label: 'Sugandha: from the other side', value: 's-end' },
  ...TOUR_PLACES.slice(0, 5),
  { label: 'Kolatoli: from the water', value: 'k-open' },
  { label: 'Kolatoli: from the other side', value: 'k-end' },
  ...TOUR_PLACES.slice(5),
  { label: 'Sabrang City: from the sea', value: 'b-open' },
  { label: 'Sabrang City: from above', value: 'b-air' },
  { label: 'Sabrang City: the gate', value: 'b-gate' },
  { label: 'Sabrang City: in the evening', value: 'b-end' },
]

type Model = 'sugandha' | 'kolatoli' | 'sabrang' | 'none'
/** The first and the last view of every 3D model */
export const VIEWS: Record<Model, { hero: string; open: string; front: string; end: string } | null> = {
  sugandha: { hero: 's-hero', open: 's-open', front: 's-front', end: 's-end' },
  kolatoli: { hero: 'k-hero', open: 'k-open', front: 'k-front', end: 'k-end' },
  sabrang: { hero: 'b-hero', open: 'b-open', front: 'b-air', end: 'b-end' },
  none: null,
}
/** Camera places of the five zones of the city, in the order of the 3D model */
export const ZONE_VIEWS = ['b-hotels', 'b-studio', 'b-villas', 'b-wheel', 'b-park']

/** What a big number shows on the building of the first screen (dusk.js, heroShow) */
export const SHOWS = [
  { label: 'All windows light up', value: 'rooms' },
  { label: 'A line of light round the land', value: 'land' },
  { label: 'Floor after floor', value: 'floors' },
  { label: 'The road in front', value: 'road' },
  { label: 'The building stands up', value: 'time' },
  { label: 'City: the zones, one after the other', value: 'zones' },
  { label: 'City: the plan from above', value: 'plan' },
]
/** Gold rings on the building of the first screen (dusk/places.js, POINTS) */
export const RINGS = [
  { label: 'Sugandha: lobby', value: 's-lobby' },
  { label: 'Sugandha: pool', value: 's-pool' },
  { label: 'Sugandha: terrace over the beach', value: 's-dining' },
  { label: 'Sugandha: canopy deck', value: 's-deck' },
  { label: 'Kolatoli: glass dome (road side)', value: 'k-dome' },
  { label: 'Kolatoli: lawn', value: 'k-lawn' },
  { label: 'Kolatoli: roof', value: 'k-roof' },
  { label: 'Kolatoli: ground floor', value: 'k-lounge' },
]
