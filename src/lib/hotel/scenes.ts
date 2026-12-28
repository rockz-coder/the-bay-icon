/* Bay Icon: camera places of the 3D coast that can be chosen in the admin (cameras: src/components/world/world.js). */

export const SCENES = [
  { value: 'none', label: 'No 3D (picture only)', hour: 10 },
  { value: 'sunrise', label: 'Sugandha from the sea, sunrise', hour: 6.2 },
  { value: 'coast3', label: 'The coast from the air, morning', hour: 8 },
  { value: 'balcony', label: 'View from a balcony, morning', hour: 9 },
  { value: 'sand', label: 'On the sand, noon', hour: 12 },
  { value: 'kites', label: 'Kites over the beach, afternoon', hour: 16 },
  { value: 'sunset', label: 'Sunset over the sea', hour: 17.7 },
  { value: 'close', label: 'Sugandha close, evening', hour: 20 },
  { value: 'coast', label: 'The coast from the air, night', hour: 20.8 },
  { value: 'lanterns', label: 'Lanterns over the beach, night', hour: 22 },
  { value: 's-front', label: 'Sugandha from the beach, day', hour: 8.6 },
  { value: 's-door', label: 'Sugandha entrance, evening', hour: 19.2 },
  { value: 's-air', label: 'Sugandha from above, day', hour: 11 },
  { value: 'k-front', label: 'Kolatoli from the sea, afternoon', hour: 16.2 },
  { value: 'k-pool', label: 'Kolatoli pool and lawn, day', hour: 10 },
  { value: 'k-roof', label: 'Kolatoli roof, dusk', hour: 19.2 },
  { value: 'k-lawn', label: 'Kolatoli night lawn', hour: 20 },
  { value: 'k-night', label: 'Kolatoli from the sea, night', hour: 21 },
  { value: 'b-gate', label: 'Sabrang gate, afternoon', hour: 16.4 },
  { value: 'b-wheel', label: 'Sabrang big wheel, sunset', hour: 18 },
] as const

export type SceneName = (typeof SCENES)[number]['value']

export const hourOf = (scene?: string | null) => SCENES.find((s) => s.value === scene)?.hour ?? 10

export const sceneOptions = SCENES.map(({ value, label }) => ({ value, label }))
