/*
 * Bay Icon: names of an older design. The field is hidden now (blocks/page/index.ts, "scene"); it stays,
 * because taking a field away removes a column from the database.
 */

export const SCENES = [
  { value: 'none', label: 'No 3D (picture only)' },
  { value: 'sunrise', label: 'Sugandha from the sea, sunrise' },
  { value: 'coast3', label: 'The coast from the air, morning' },
  { value: 'balcony', label: 'View from a balcony, morning' },
  { value: 'sand', label: 'On the sand, noon' },
  { value: 'kites', label: 'Kites over the beach, afternoon' },
  { value: 'sunset', label: 'Sunset over the sea' },
  { value: 'close', label: 'Sugandha close, evening' },
  { value: 'coast', label: 'The coast from the air, night' },
  { value: 'lanterns', label: 'Lanterns over the beach, night' },
  { value: 's-front', label: 'Sugandha from the beach, day' },
  { value: 's-door', label: 'Sugandha entrance, evening' },
  { value: 's-air', label: 'Sugandha from above, day' },
  { value: 'k-front', label: 'Kolatoli from the sea, afternoon' },
  { value: 'k-pool', label: 'Kolatoli pool and lawn, day' },
  { value: 'k-roof', label: 'Kolatoli roof, dusk' },
  { value: 'k-lawn', label: 'Kolatoli night lawn' },
  { value: 'k-night', label: 'Kolatoli from the sea, night' },
  { value: 'b-gate', label: 'Sabrang gate, afternoon' },
  { value: 'b-wheel', label: 'Sabrang big wheel, sunset' },
] as const

export const sceneOptions = SCENES.map(({ value, label }) => ({ value, label }))
