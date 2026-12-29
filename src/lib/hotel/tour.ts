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

type Model = 'sugandha' | 'kolatoli' | 'sabrang' | 'none'
/** The first and the last view of every 3D model */
export const VIEWS: Record<Model, { open: string; front: string; end: string } | null> = {
  sugandha: { open: 's-open', front: 's-front', end: 's-end' },
  kolatoli: { open: 'k-open', front: 'k-front', end: 'k-end' },
  sabrang: { open: 'b-open', front: 'b-air', end: 'b-end' },
  none: null,
}
/** Camera places of the five zones of the city, in the order of the 3D model */
export const ZONE_VIEWS = ['b-hotels', 'b-studio', 'b-villas', 'b-wheel', 'b-park']
