/*
 * Bay Icon Sugandha (our own model of the plan): a round tower, a curved middle and planted
 * terraces that step back floor by floor, with the waterfall and the pool deck between them.
 */
import { along, circle, inset, plate, smooth } from './shapes.js'

export const sugandha = (W, X) => {
  const { kit, one, house, glassOf, green, water, sign, rnd, cyl, GROUND: G, lights, stand } = W
  const Z = -46
  const at = (p) => p.map(([x, z]) => [x + X, z + Z])
  const WHITE = '#fbf7ef'
  const WALL = '#cbb294'
  const H = 3.42
  const Y = (i) => G + 5.6 + (i - 1) * H // floor 1 … 13
  const k = kit()
  const windows = []
  const bushes = []
  const glow = []

  const tower = circle(-28, 3, 14, 56)
  /** the wing of floor i: the upper floors step back on the right */
  const wing = (i) => {
    const up = i / 13
    const R = 17 - 11 * up
    const E = 41 - 6 * up
    return smooth(
      [
        [-24, 6], [-17, 8.5], [-9, 1.5], [0, -3 - up], [9, 1 - up * 2], [17, R * 0.78], [25, R], [E - 7, R - 0.6], [E - 1.4, R - 5.5], [E, R - 13],
        [E - 0.5, -13], [E - 6, -16.5], [10, -16.5], [-14, -15.5], [-24, -9],
      ],
      96,
    )
  }
  const storey = (line, i, { deep = 2.1, plants = 1, roof = false } = {}) => {
    k.add(plate(at(line), roof ? 1.15 : 0.92), WHITE, { at: [0, Y(i) - 0.42, 0] })
    W.edge?.(at(line), Y(i) - 0.42, { band: roof ? 1.15 : 0.92 }) // glass rail and gold line (dusk.js)
    if (plants) for (const p of along(at(inset(line, 0.75)), 1.55 / plants, rnd())) bushes.push([p.x, Y(i) + (roof ? 0.85 : 0.6), p.z, rnd(0.55, 1.05)])
    if (roof) return
    const core = inset(line, deep)
    k.add(plate(at(core), H - 0.42), WALL, { at: [0, Y(i) + 0.45, 0] })
    for (const p of along(at(core), 3.7, 0.4))
      windows.push({ x: p.x + Math.sin(p.turn) * 0.07, y: Y(i) + 1.78, z: p.z + Math.cos(p.turn) * 0.07, turn: p.turn, w: 3.28, h: 2.42, face: Math.cos(p.turn) > 0.25 ? 1 : 0 })
  }
  for (let i = 1; i <= 13; i++) {
    storey(tower, i)
    if (i >= 3 && i <= 11) storey(wing(i), i, { plants: i % 2 ? 1 : 0.85 })
  }
  storey(tower, 14, { roof: true })
  storey(wing(11.6), 12, { roof: true })
  // ring on the tower, garden and white shell on the wing
  k.add(plate(at(circle(-28, 3, 13.2, 56)), 0.55, at(circle(-28, 3, 11.6, 56))), WHITE, { at: [0, Y(14) + 3.1, 0] })
  for (const p of along(at(circle(-28, 3, 12.4, 40)), 5.2)) k.add(cyl(0.16, 0.16, 3.1, 6), WHITE, { at: [p.x, Y(14) + 1.6, p.z] })
  k.add(plate(at(smooth([[-12, -13], [6, -14.5], [10, -8], [2, -5], [-10, -6]], 40)), 3.4), '#f4ede2', { at: [0, Y(12) + 0.6, 0] })
  {
    // the leaf roof of the sky lounge
    const T = THREE
    const g = new T.PlaneGeometry(1, 1, 16, 8)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * 2
      const v = p.getY(i) * 2
      const w = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.1)), 0.62)
      p.setXYZ(i, u * 9.5, 4.7 + 1.5 * u - 1.6 * v * v * w - 1.1 * u * u, v * 5.6 * w)
    }
    g.computeVertexNormals()
    const roof = one(kit().add(g, '#ffffff').done(), W.matte({ side: T.DoubleSide }))
    roof.position.set(X + 24, Y(12) + 0.4, Z - 3)
    roof.rotation.y = 0.35
    for (const s of [-1, 1]) k.add(cyl(0.12, 0.12, 4.4, 6), '#d8c49a', { at: [X + 24 + s * 5, Y(12) + 2.4, Z - 3 - s * 1.8] })
    k.box('#c08a55', 15, 0.2, 9, X + 24, Y(12) + 0.75, Z - 3)
  }

  /* the ground floors: glass lobby, columns, the big curved canopy */
  const lobby = smooth([[-15, 9], [0, 5], [14, 7], [30, 9], [37, 4], [37, -14], [-14, -14], [-20, 0]], 80)
  k.add(plate(at(circle(-28, 3, 11.8, 48)), 5.4), WALL, { at: [0, G, 0] })
  k.add(plate(at(lobby), Y(3) - G - 0.5), '#b99a78', { at: [0, G, 0] })
  for (const [line, y] of [[circle(-28, 3, 11.8, 48), 2.6], [lobby, 2.6], [lobby, 7.6]])
    for (const p of along(at(line), 2.9, 0.5))
      windows.push({ x: p.x + Math.sin(p.turn) * 0.09, y: G + y, z: p.z + Math.cos(p.turn) * 0.09, turn: p.turn, w: 2.7, h: y < 3 ? 4.6 : 3.2, face: 2 })
  const canopy = smooth([[-20, 14], [-8, 17], [6, 20], [22, 27], [36, 25], [43, 16], [42, -6], [20, -8], [-16, -4]], 96)
  k.add(plate(at(canopy), 1.05), WHITE, { at: [0, Y(2) - 0.5, 0] })
  W.edge?.(at(canopy), Y(2) - 0.5, { band: 1.05 })
  for (const p of along(at(inset(canopy, 0.8)), 1.5)) bushes.push([p.x, Y(2) + 0.7, p.z, rnd(0.6, 1.1)])
  k.add(plate(at(inset(canopy, 1.7)), 0.12), '#c39562', { at: [0, Y(2) + 0.52, 0] })
  for (const [x, z, c] of [[16, 19.5, '#ffffff'], [22, 23.4, '#e8c98a'], [29, 23.6, '#ffffff'], [36, 20.6, '#e8c98a'], [39, 12, '#ffffff'], [-10, 13.4, '#e8c98a']]) {
    k.add(new THREE.ConeGeometry(1.9, 0.7, 12), c, { at: [X + x, Y(2) + 3.2, Z + z] }).add(cyl(0.05, 0.05, 2.5, 6), '#e9dcc4', { at: [X + x, Y(2) + 1.9, Z + z] })
    for (const s of [-1, 1]) k.box('#fffaf0', 0.8, 0.3, 1.9, X + x + s * 1.1, Y(2) + 0.85, Z + z)
  }
  for (const [x, z] of [[-4, 16], [6, 18.2], [16, 22], [25, 25], [34, 23.5], [40, 15], [14, 13], [27, 15]])
    k.add(cyl(0.62, 0.62, Y(2) - G, 16), WHITE, { at: [X + x, (Y(2) + G) / 2, Z + z] })
  for (const [x, z] of [[14, 15], [22, 19], [31, 18.5], [37, 11]]) k.add(cyl(0.5, 0.5, H * 2, 14), WHITE, { at: [X + x, Y(3) - H * 0.5, Z + z] })

  /* pool deck in the middle, its edge is the waterfall */
  const deck = smooth([[-15, 7], [-13, 13.4], [-4, 14.4], [7, 14.6], [13, 12], [13, 2], [0, -3], [-13, 0]], 60)
  k.add(plate(at(deck), Y(4) - Y(2) - 0.4), '#fdfaf4', { at: [0, Y(2) + 0.5, 0] })
  water({ x: X - 1, y: Y(4) + 0.16, z: Z + 6.6, line: inset(deck, 1.2).map(([x, z]) => [x + 1, z - 6.6]) })
  W.fall({ x: X + 0.5, z: Z + 15.6, w: 13, top: Y(4) + 0.12, low: Y(2) + 0.75, turn: 0.02 })
  water({ x: X + 0.5, y: Y(2) + 0.82, z: Z + 15.9, line: circle(0, 0, 7.4, 30, 1.5) })
  for (const [x, z, r] of [[-5, 5, 2.4], [2, 3, 2.9], [8, 6.5, 2.2]]) {
    k.add(cyl(r * 0.95, r, 0.4, 26), '#c08a55', { at: [X + x, Y(4) + 0.3, Z + z] })
    k.add(cyl(0.09, 0.16, 3, 8), '#c9a24f', { at: [X + x, Y(4) + 1.8, Z + z] })
    k.add(new THREE.SphereGeometry(r, 18, 5, 0, 6.3, 0, 1.1), '#d9b25f', { at: [X + x, Y(4) + 3.3 - r * 0.42, Z + z], size: [1, 0.42, 1] })
    glow.push([X + x, Y(4) + 2.6, Z + z, 7, '#ffc977', 1])
  }

  /* front garden, sign wall, drive */
  k.box('#efe6d8', 104, 0.1, 22, X + 4, G + 0.02, Z + 27)
  k.add(plate(at(smooth([[-44, 22], [-30, 20], [-12, 24], [-14, 31], [-42, 31]], 40)), 0.9), WHITE, { at: [0, G, 0] })
  k.box(WHITE, 24, 1.5, 1.1, X - 2, G + 0.75, Z + 31.2)
  sign('THE BAY ICON', { w: 19, h: 2.5, x: X - 2, y: G + 2.75, z: Z + 31.4, size: 128, color: '#8a6a34' })
  for (const p of along(at(smooth([[-43, 23], [-30, 21], [-13, 25], [-15, 30], [-41, 30]], 40)), 1.3)) bushes.push([p.x, G + 1.1, p.z, rnd(0.8, 1.35)])
  for (let i = 0; i < 16; i++) bushes.push([X - 13 + i * 1.5, G + 0.5, Z + 32.4, rnd(0.8, 1.2)])
  k.box(WHITE, 62, 1.1, 0.5, X + 47, G + 0.55, Z + 32)
  k.box(WHITE, 30, 1.1, 0.5, X - 60, G + 0.55, Z + 32)

  const trees = [[-38, 26, 1.5], [-20, 27, 1.3], [12, 29, 1.2], [-25, 26, 1.1], [46, 27, 1.6], [54, 22, 1.8], [50, 6, 1.9], [52, -10, 1.8], [-50, 24, 1.7], [-52, 8, 1.9], [-50, -10, 1.7]].map(([x, z, s]) => [X + x, G + (z > 24 && x < 0 && x > -44 ? 0.8 : 0), Z + z, s])
  trees.push([X + 4, Y(12) + 0.6, Z - 3, 0.8], [X + 30, Y(12) + 0.6, Z - 11, 0.9], [X + 16, Y(12) + 0.6, Z - 9, 0.75], [X - 34, Y(14) + 0.7, Z, 0.75], [X - 25, Y(14) + 0.7, Z + 7, 0.7])
  for (const i of [4, 6, 8, 10]) trees.push([X + 26 + (i % 3) * 3, Y(i) + 0.4, Z + 15.6 - (11 * i) / 13, 0.52])

  one(k.done(), house)
  green.bushes(bushes)
  green.trees(trees)
  stand([[X - 6, Y(4) + 0.55, Z + 5], [X + 2.8, Y(4) + 0.55, Z + 3.6], [X + 8, Y(4) + 0.55, Z + 7.4], ...Array.from({ length: 16 }, () => [X + rnd(-30, 40), G + 0.1, Z + rnd(18, 28)]), ...Array.from({ length: 8 }, () => [X + rnd(18, 30), Y(12) + 0.85, Z + rnd(-6, 0)])])
  for (const p of along(at(inset(canopy, 1.6)), 6)) glow.push([p.x, Y(2) - 0.7, p.z, 3.4, '#ffd08a', 0.9])
  for (let i = 0; i < 9; i++) glow.push([X - 42 + i * 3.6, G + 1.2, Z + 27 + (i % 2) * 2, 2.6, '#ffd58a', 0.8])
  lights(glow)
  return { glass: glassOf(windows), top: Y(14) + 5 }
}
