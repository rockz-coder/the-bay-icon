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
