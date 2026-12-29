/*
 * Bay Icon: where the camera of the quiet world can stand, and the points it can talk about.
 * p = the eye, t = what it looks at (metres; +z = sea, y = up), shift = how far the picture
 * moves aside for the words (part of the screen), tall = the same for a phone.
 * The names are the options "Camera place" in Admin → Projects → Tour.
 */

/** Middle of each place: [x, z] */
export const CENTRE = { s: [0, -44], k: [560, -38], b: [1500, -190] }
const K = CENTRE.k[0]
const B = CENTRE.b[0]

export const SHOTS = {
  /* Sugandha */
  's-open': { p: [-46, 7, 142], t: [4, 25, -40], fov: 36, shift: [0.19, 0.05], tall: { p: [-26, 9, 218], t: [2, 25, -40], fov: 47, shift: [0, 0.06] } },
  's-front': { p: [62, 12, 118], t: [2, 25, -40], fov: 36, shift: [0.16, -0.02], tall: { p: [50, 14, 190], t: [2, 25, -40], fov: 47, shift: [0, 0.16] } },
  's-fall': { p: [16, 24, 24], t: [-3, 16, -36], fov: 44, shift: [0.17, 0], tall: { p: [12, 27, 52], t: [-1, 17, -34], fov: 44, shift: [0, 0.16] } },
  's-terrace': { p: [78, 30, 20], t: [18, 25, -46], fov: 40, shift: [0.15, 0], tall: { p: [96, 36, 56], t: [12, 26, -44], fov: 54, shift: [0, 0.16] } },
  's-roof': { p: [58, 66, 22], t: [4, 41, -48], fov: 43, shift: [0.19, 0], tall: { p: [84, 86, 76], t: [2, 40, -46], fov: 52, shift: [0, 0.15] } },
  's-door': { p: [-2, 5, 24], t: [12, 10, -30], fov: 52, shift: [0.2, -0.03], tall: { p: [6, 6, 64], t: [10, 14, -28], fov: 58, shift: [0, 0.14] } },
  's-end': { p: [-86, 16, 132], t: [0, 22, -44], fov: 38, shift: [0.1, -0.05], tall: { p: [-60, 16, 214], t: [0, 22, -44], fov: 48, shift: [0, 0.1] } },
  /* Kolatoli */
  'k-open': { p: [K - 66, 9, 168], t: [K, 25, -36], fov: 41, shift: [0.18, 0.05], tall: { p: [K - 30, 11, 260], t: [K, 26, -36], fov: 57, shift: [0, 0.08] } },
  'k-front': { p: [K + 88, 16, 146], t: [K, 24, -38], fov: 40, shift: [0.16, -0.02], tall: { p: [K + 72, 18, 236], t: [K, 24, -38], fov: 52, shift: [0, 0.16] } },
  'k-wave': { p: [K - 108, 34, 34], t: [K - 8, 27, -44], fov: 42, shift: [0.13, 0], tall: { p: [K - 118, 42, 76], t: [K - 8, 28, -44], fov: 48, shift: [0, 0.14] } },
  'k-pool': { p: [K + 74, 27, 32], t: [K + 22, 12, -20], fov: 44, shift: [0.16, 0], tall: { p: [K + 80, 40, 76], t: [K + 14, 17, -24], fov: 56, shift: [0, 0.16] } },
  'k-dome': { p: [K + 44, 30, -120], t: [K - 2, 13, -58], fov: 44, shift: [0.16, 0], tall: { p: [K + 44, 44, -166], t: [K, 20, -56], fov: 56, shift: [0, 0.16] } },
  'k-roof': { p: [K - 92, 80, -4], t: [K - 6, 50, -40], fov: 42, shift: [0.14, 0], tall: { p: [K - 112, 98, 26], t: [K - 6, 50, -40], fov: 48, shift: [0, 0.14] } },
  'k-lawn': { p: [K - 58, 7, 22], t: [K - 4, 15, -24], fov: 52, shift: [0.14, -0.02], tall: { p: [K - 62, 9, 70], t: [K - 6, 15, -24], fov: 54, shift: [0, 0.12] } },
  'k-end': { p: [K + 40, 12, 196], t: [K, 22, -38], fov: 38, shift: [0.1, -0.05], tall: { p: [K + 20, 14, 290], t: [K, 22, -38], fov: 50, shift: [0, 0.1] } },
  /* Sabrang City */
  'b-open': { p: [B - 250, 118, 262], t: [B - 6, 8, -150], fov: 39, shift: [0.14, 0.06], tall: { p: [B - 150, 210, 420], t: [B, 0, -150], fov: 42, shift: [0, -0.02] } },
  'b-air': { p: [B + 190, 214, 220], t: [B, 0, -186], fov: 44, shift: [0.14, -0.02], tall: { p: [B + 120, 330, 330], t: [B, 0, -190], fov: 50, shift: [0, 0.14] } },
  'b-hotels': { p: [B - 210, 66, 132], t: [B - 92, 22, -56], fov: 42, shift: [0.15, 0], tall: { p: [B - 220, 96, 196], t: [B - 92, 20, -56], fov: 46, shift: [0, 0.15] } },
  'b-studio': { p: [B - 296, 82, -56], t: [B - 150, 14, -172], fov: 42, shift: [0.15, 0], tall: { p: [B - 330, 124, -16], t: [B - 150, 12, -172], fov: 46, shift: [0, 0.15] } },
  'b-villas': { p: [B - 120, 104, -170], t: [B + 10, 0, -334], fov: 46, shift: [0.13, 0], tall: { p: [B - 130, 150, -120], t: [B, 0, -330], fov: 50, shift: [0, 0.15] } },
  'b-wheel': { p: [B + 62, 40, 44], t: [B + 152, 24, -98], fov: 44, shift: [0.14, 0], tall: { p: [B + 54, 62, 100], t: [B + 152, 20, -100], fov: 48, shift: [0, 0.15] } },
  'b-park': { p: [B - 92, 58, -76], t: [B + 4, 4, -170], fov: 42, shift: [0.15, 0], tall: { p: [B + 6, 104, -14], t: [B + 2, 0, -178], fov: 50, shift: [0, 0.16] } },
  'b-gate': { p: [B - 34, 7, 44], t: [B + 2, 15, -30], fov: 48, shift: [0.14, -0.02], tall: { p: [B - 24, 9, 84], t: [B, 15, -30], fov: 54, shift: [0, 0.13] } },
  'b-end': { p: [B + 60, 46, 250], t: [B, 14, -120], fov: 42, shift: [0.1, -0.05], tall: { p: [B + 40, 60, 330], t: [B, 14, -110], fov: 54, shift: [0, 0.1] } },
  /* The first screen: the whole place, what the numbers show, and the look inside */
  's-hero': { p: [-52, 7, 150], t: [4, 24, -40], fov: 33, shift: [0.2, 0.075], tall: { p: [-30, 9, 214], t: [2, 24, -40], fov: 47, shift: [0, 0.2] } },
  's-show-rooms': { p: [22, 24, 118], t: [2, 25, -42], fov: 36, shift: [0.2, 0.06] },
  's-show-land': { p: [-92, 96, 92], t: [0, 14, -34], fov: 40, shift: [0.19, 0.05] },
  's-show-floors': { p: [-92, 24, 86], t: [2, 29, -42], fov: 39, shift: [0.2, 0.05] },
  's-show-road': { p: [122, 24, 46], t: [-2, 15, -20], fov: 40, shift: [0.17, 0.05] },
  's-show-time': { p: [74, 16, 116], t: [2, 27, -42], fov: 38, shift: [0.2, 0.05] },
  's-in-lobby': { p: [34, 7, 22], t: [16, 8, -36], fov: 42, shift: [0.18, 0.02] },
  's-in-pool': { p: [-22, 31, 8], t: [-3, 17, -40], fov: 42, shift: [0.18, 0.02] },
  's-in-dining': { p: [62, 21, 12], t: [28, 11, -28], fov: 42, shift: [0.18, 0.02] },
  's-in-deck': { p: [26, 28, -4], t: [2, 19, -42], fov: 42, shift: [0.18, 0.02] },
  'k-hero': { p: [K - 74, 9, 176], t: [K, 24, -36], fov: 37, shift: [0.21, 0.075], tall: { p: [K - 34, 11, 262], t: [K, 26, -36], fov: 55, shift: [0, 0.2] } },
  'k-show-rooms': { p: [K + 30, 26, 146], t: [K, 25, -38], fov: 40, shift: [0.2, 0.06] },
  'k-show-land': { p: [K - 116, 112, 104], t: [K, 12, -40], fov: 42, shift: [0.19, 0.05] },
  'k-show-floors': { p: [K - 118, 26, 96], t: [K, 29, -38], fov: 43, shift: [0.2, 0.05] },
  'k-show-road': { p: [K - 120, 44, -160], t: [K + 8, 12, -82], fov: 42, shift: [0.17, 0.05], tall: { p: [K - 74, 150, -250], t: [K + 4, 8, -84], fov: 40, shift: [0, 0.2] } },
  'k-show-time': { p: [K + 92, 20, 136], t: [K, 25, -38], fov: 41, shift: [0.2, 0.06] },
  'k-in-dome': { p: [K - 40, 32, -116], t: [K, 14, -60], fov: 42, shift: [0.18, 0.02] },
  'k-in-lawn': { p: [K - 66, 13, 42], t: [K - 18, 6, -10], fov: 45, shift: [0.2, 0.02] },
  'k-in-roof': { p: [K - 84, 78, 16], t: [K - 14, 48, -38], fov: 42, shift: [0.2, 0.02] },
  'k-in-lounge': { p: [K - 34, 7, 14], t: [K - 2, 8, -30], fov: 46, shift: [0.2, 0.02] },
  'b-hero': { p: [B - 380, 70, 250], t: [B - 10, 20, -130], fov: 36, shift: [0.23, 0.08], tall: { p: [B - 150, 190, 420], t: [B, 0, -150], fov: 42, shift: [0, 0.12] } },
  'b-show-land': { p: [B - 330, 280, 250], t: [B - 6, 0, -206], fov: 43, shift: [0.19, 0.03] },
  'b-show-zones': { p: [B - 70, 330, 250], t: [B - 6, 0, -196], fov: 46, shift: [0.19, 0.04] },
  'b-show-plan': { p: [B - 8, 560, -40], t: [B - 2, 0, -214], fov: 46, shift: [0.19, 0.02] },
}

/** The first screen. Which camera place a number uses; without one it stays at the hero place */
export const SHOW_SHOT = {
  s: { rooms: 's-show-rooms', land: 's-show-land', floors: 's-show-floors', road: 's-show-road', time: 's-show-time' },
  k: { rooms: 'k-show-rooms', land: 'k-show-land', floors: 'k-show-floors', road: 'k-show-road', time: 'k-show-time' },
  b: { land: 'b-show-land', zones: 'b-show-zones', plan: 'b-show-plan' },
}
/** Height of floor 1, height of one floor, the top; x = middle */
export const FLOORS = { s: { x: 0, y: 6.9, h: 3.42, top: 58 }, k: { x: K, y: 6.9, h: 3.36, top: 58 }, b: { x: B, y: 5, h: 3.5, top: 80 } }
/** The land in the size of the brochure (150 and 205 decimals), the city as in the model: x1, z1, x2, z2 */
export const LAND = { s: [-52, -67, 52, -9], k: [K - 65, -81, K + 65, -17], b: [B - 236, -436, B + 246, -8] }
/** The front road (not measured) */
export const ROAD = { s: [-150, -6, 150, 8], k: [K - 150, -106, K + 150, -86] }
/** Where the label of a number stands; rest = the name of the place (home page) */
export const MARKS = {
  s: { rest: [24, 50, -46], rooms: [24, 46, -40], land: [-52, 5, -9], floors: [-42.5, 50, -43], road: [-24, 4, 1], time: [36, 44, -46] },
  k: { rest: [K + 30, 58, -36], rooms: [K + 30, 57, -36], land: [K - 65, 5, -17], floors: [K - 61, 47, -40], road: [K - 30, 4, -96], time: [K + 60, 46, -36] },
  b: { rest: [B - 66, 54, -60], land: [B + 40, 16, -436], plan: [B, 4, -196] },
}
/** Behind which point the moon stands, seen from the hero place */
export const MOON = { s: { at: [48, 52, -60], tall: [40, 70, -60] }, k: { at: [K + 60, 58, -50], tall: [K + 34, 92, -50] }, b: { at: [B + 190, 98, -300], tall: [B + 70, 120, -300] } }
/** Rings to look inside: the point, the side it can be seen from, the camera place */
export const POINTS = {
  's-lobby': { at: [19, 5.5, -36.4, 0, 1], shot: 's-in-lobby' },
  's-pool': { at: [-9, 18.6, -34, 0, 1], shot: 's-in-pool' },
  's-dining': { at: [32, 12.6, -23.5, 0.3, 1], shot: 's-in-dining' },
  's-deck': { at: [9, 21.6, -39.5, 0, 1], shot: 's-in-deck' },
  'k-dome': { at: [K, 18.6, -62, 0, -1], shot: 'k-in-dome' },
  'k-lawn': { at: [K - 22, 3.4, -4, 0, 1], shot: 'k-in-lawn' },
  'k-roof': { at: [K - 18, 53, -34, 0, 1], shot: 'k-in-roof' },
  'k-lounge': { at: [K - 2, 5, -29, 0, 1], shot: 'k-in-lounge' },
  'b-1': { at: [B - 92, 30, -56], shot: 'b-hotels' },
  'b-2': { at: [B - 160, 26, -172], shot: 'b-studio' },
  'b-3': { at: [B - 6, 12, -330], shot: 'b-villas' },
  'b-4': { at: [B + 152, 34, -98], shot: 'b-wheel' },
  'b-5': { at: [B + 2, 8, -172], shot: 'b-park' },
}

/** Up to three points of a camera place; the labels come from the admin, in this order. A 4th value 1 = the label stands under the point */
export const SPOTS = {
  's-front': [[-28, 53, -34], [24, 33, -28], [-2, 11, -29, 1]],
  's-fall': [[-4, 11, -29.5, 1], [2, 16.5, -43], [-20, 27, -31]],
  's-terrace': [[36, 34, -48], [36, 21, -36], [26, 9.6, -23, 1]],
  's-roof': [[24, 51, -49], [-28, 56, -43], [2, 48, -56]],
  's-door': [[23, 10.6, -23], [9, 4.2, -24, 1], [24, 13, -26]],
  'k-front': [[K - 30, 50, -36], [K + 28, 10, -18, 1], [K + 6, 28, -34]],
  'k-wave': [[K - 44, 38, -34], [K - 20, 24, -32], [K - 30, 3, -4]],
  'k-pool': [[K + 28, 9.5, -19, 1], [K + 14, 9.5, -24], [K + 6, 26, -34]],
  'k-dome': [[K, 17, -62], [K + 12, 9, -66], [K - 14.5, 48, -53]],
  'k-roof': [[K - 34, 55, -36], [K + 10, 51, -40], [K + 20, 48, -40]],
  'k-lawn': [[K - 14, 2.4, -6], [K + 20, 9, -16], [K - 26, 30, -34]],
}

/** The light of each zone of the city: [x, z, half width, half depth] */
export const ZONE_LIGHT = [
  [B - 98, -58, 168, 46],
  [B - 164, -172, 100, 68],
  [B, -340, 168, 92],
  [B + 158, -114, 98, 98],
  [B, -168, 66, 72],
]
