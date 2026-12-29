/*
 * Bay Icon Kolatoli (our own model of the plan): one long wave of fourteen floors between
 * Marine Drive and the sea. Ring roof with the sky restaurant, pool terrace and lawn on the sea
 * side, the glass dome (dance pavilion) on the road side.
 */
import { along, circle, inset, plate, smooth } from './shapes.js'

export const kolatoli = (W, X) => {
  const { kit, one, house, glassOf, green, water, sign, rnd, cyl, GROUND: G, lights, stand } = W
  const T = THREE
  const Z = -34
  const at = (p) => p.map(([x, z]) => [x + X, z + Z])
  const WHITE = '#fbf6ec'
  const H = 3.36
  const Y = (i) => G + 5.6 + (i - 1) * H
  const k = kit()
  const windows = []
  const bushes = []
  const glow = []

  /* the wave */
  const L = 53
  const mid = (x) => -8.5 * Math.cos((2 * Math.PI * x) / 86)
  const wave = (d) => {
    const n = 46
    const line = (x) => {
      const s = (mid(x + 0.1) - mid(x - 0.1)) / 0.2
      const l = Math.hypot(s, 1)
      return { x, z: mid(x), nx: -s / l, nz: 1 / l }
    }
    const a = []
    for (let i = 0; i <= n; i++) {
      const q = line(-L + (2 * L * i) / n)
      a.push([q.x + q.nx * d, q.z + q.nz * d])
    }
    const end = line(L)
    const e0 = Math.atan2(end.nz, end.nx)
    for (let i = 1; i < 12; i++) a.push([end.x + Math.cos(e0 - (i / 12) * Math.PI) * d, end.z + Math.sin(e0 - (i / 12) * Math.PI) * d])
    for (let i = n; i >= 0; i--) {
      const q = line(-L + (2 * L * i) / n)
      a.push([q.x - q.nx * d, q.z - q.nz * d])
    }
    const start = line(-L)
    const s0 = Math.atan2(-start.nz, -start.nx)
    for (let i = 1; i < 12; i++) a.push([start.x + Math.cos(s0 - (i / 12) * Math.PI) * d, start.z + Math.sin(s0 - (i / 12) * Math.PI) * d])
    return a
  }
  const D = 9
  for (let i = 1; i <= 13; i++) {
    k.add(plate(at(wave(D)), 0.8), WHITE, { at: [0, Y(i) - 0.38, 0] })
    W.edge?.(at(wave(D)), Y(i) - 0.38, { band: 0.8 }) // glass rail and gold line (dusk.js)
    k.add(plate(at(wave(D - 2)), H - 0.4), '#c3a37e', { at: [0, Y(i) + 0.4, 0] })
    for (const p of along(at(wave(D - 0.7)), i % 2 ? 2 : 2.3, rnd())) if (rnd() < 0.86) bushes.push([p.x, Y(i) + 0.52, p.z, rnd(0.5, 0.95)])
    for (const p of along(at(wave(D - 2)), 3.72, 0.4))
      windows.push({ x: p.x + Math.sin(p.turn) * 0.07, y: Y(i) + 1.72, z: p.z + Math.cos(p.turn) * 0.07, turn: p.turn, w: 3.3, h: 2.4, face: Math.cos(p.turn) > 0.2 ? 1 : 0 })
  }
  /* ground floor on columns */
  k.add(plate(at(wave(D - 3.4)), 5.3), '#c3a37e', { at: [0, G, 0] })
  for (const p of along(at(wave(D - 3.4)), 3.1, 0.5)) windows.push({ x: p.x + Math.sin(p.turn) * 0.09, y: G + 2.6, z: p.z + Math.cos(p.turn) * 0.09, turn: p.turn, w: 2.9, h: 4.5, face: 2 })
  for (const p of along(at(wave(D - 0.8)), 8.4)) k.add(cyl(0.42, 0.42, 5.4, 12), WHITE, { at: [p.x, G + 2.7, p.z] })

  /* the roof: a wide white ring around the sky restaurant */
  const R = Y(14)
  k.add(plate(at(wave(D)), 1.1), WHITE, { at: [0, R - 0.4, 0] })
  W.edge?.(at(wave(D)), R - 0.4, { band: 1.1 })
  k.add(plate(at(wave(D - 1.4)), 0.2), '#b27c4a', { at: [0, R + 0.72, 0] })
  k.add(plate(at(wave(D + 0.7)), 0.75, at(wave(D - 4.2))), '#fffaf1', { at: [0, R + 4.1, 0] })
  for (const p of along(at(wave(D - 1)), 7)) k.add(cyl(0.2, 0.2, 3.6, 8), WHITE, { at: [p.x, R + 2.4, p.z] })
  for (const p of along(at(wave(D - 4.4)), 2.2)) glow.push([p.x, R + 4.2, p.z, 2.1, '#ffd08a', 1])
  for (const p of along(at(wave(D - 1.9)), 3)) bushes.push([p.x, R + 1.2, p.z, rnd(0.7, 1.3)])
  const roofPeople = along(at(wave(2.4)), 3.4).map((p) => [p.x + rnd(-1.5, 1.5), R + 0.9, p.z + rnd(-1.5, 1.5)])
  for (const p of along(at(wave(3)), 6.5)) {
    k.add(cyl(0.7, 0.7, 0.08, 14), '#fffaf0', { at: [p.x, R + 1.65, p.z] }).add(cyl(0.06, 0.06, 0.8, 6), '#7a5a34', { at: [p.x, R + 1.25, p.z] })
    glow.push([p.x, R + 1.9, p.z, 1.7, '#ffbf66', 1.1])
  }
  /* two white stair towers on the road side */
  for (const s of [-1, 1]) {
    k.box('#f6efe3', 8.6, R + 8 - G, 9.5, X + s * 14.5, (R + 8 + G) / 2, Z - 14)
    for (let i = 1; i <= 13; i++) windows.push({ x: X + s * 14.5, y: Y(i) + 1.7, z: Z - 18.82, turn: Math.PI, w: 3.4, h: 2.3, face: 0 })
  }

  /* pool terrace on the sea side */
  const deck = smooth([[-2, 0], [4, 10], [15, 17], [30, 20.5], [45, 19], [54, 11], [50, 2], [30, 0]], 80)
  for (const i of [1, 2]) {
    const line = i === 1 ? deck : inset(deck, 0.6)
    k.add(plate(at(line), 0.95), WHITE, { at: [0, Y(i) - 0.45, 0] })
    W.edge?.(at(line), Y(i) - 0.45, { band: 0.95 })
    for (const p of along(at(inset(line, 0.7)), 1.8)) bushes.push([p.x, Y(i) + 0.62, p.z, rnd(0.5, 0.95)])
  }
  k.add(plate(at(inset(deck, 2.6)), H - 0.4), '#c3a37e', { at: [0, Y(1) + 0.4, 0] })
  k.add(plate(at(inset(deck, 4)), 5.2), '#c3a37e', { at: [0, G, 0] })
  for (const [d, y, h] of [[2.6, Y(1) + 1.75, 2.4], [4, G + 2.6, 4.5]])
    for (const p of along(at(inset(deck, d)), 3)) windows.push({ x: p.x + Math.sin(p.turn) * 0.09, y, z: p.z + Math.cos(p.turn) * 0.09, turn: p.turn, w: 2.8, h, face: 2 })
  for (const p of along(at(inset(deck, 1)), 8)) k.add(cyl(0.4, 0.4, 5.4, 12), WHITE, { at: [p.x, G + 2.7, p.z] })
  k.add(plate(at(inset(deck, 1.8)), 0.14), '#bd8854', { at: [0, Y(2) + 0.5, 0] })
  water({ x: X + 28, y: Y(2) + 0.7, z: Z + 15.2, line: smooth([[-15, -0.5], [-10, 2.6], [0, 2.7], [11, 3], [18, 0.4], [14, -2.6], [2, -2.2], [-9, -3]], 60) })
  for (let i = 0; i < 9; i++) {
    const x = X + 12 + i * 4.4
    k.box('#fffaf0', 0.8, 0.28, 2, x, Y(2) + 0.86, Z + 10.4 + Math.sin(i) * 0.5)
    if (i % 2) k.add(new T.ConeGeometry(1.7, 0.6, 12), ['#ffffff', '#e8c98a'][(i >> 1) % 2], { at: [x + 1.1, Y(2) + 3, Z + 10.2] }).add(cyl(0.05, 0.05, 2.4, 6), '#e9dcc4', { at: [x + 1.1, Y(2) + 1.8, Z + 10.2] })
  }
  /* the lawn with its lights */
  const lawn = smooth([[-46, 16], [-30, 21], [-12, 9], [2, 13], [12, 24], [6, 36], [-20, 40], [-46, 35], [-55, 25]], 70)
  k.add(plate(at(lawn), 0.16), '#6fa64f', { at: [0, G, 0] })
  k.add(plate(at(inset(lawn, -1.6)), 0.1), '#efe2cc', { at: [0, G, 0] })
  const poles = along(at(inset(lawn, 1.4)), 11)
  poles.forEach((p, i) => {
    k.add(cyl(0.05, 0.06, 3.6, 5), '#8a6a44', { at: [p.x, G + 1.8, p.z] })
    const q = poles[(i + 1) % poles.length]
    for (let j = 0; j < 9; j++) {
      const t = j / 9
      glow.push([p.x + (q.x - p.x) * t, G + 3.6 - Math.sin(t * Math.PI) * 0.7, p.z + (q.z - p.z) * t, 1.35, '#ffd58a', 1.15])
    }
  })

  /* road side: round terrace with the glass dome */
  const round = circle(0, -27, 17.5, 60, 13)
  for (const i of [1, 2]) {
    k.add(plate(at(inset(round, i === 1 ? 0 : 0.8)), 0.95), WHITE, { at: [0, Y(i) - 0.45, 0] })
    for (const p of along(at(inset(round, 1.4)), 1.7)) bushes.push([p.x, Y(i) + 0.62, p.z, rnd(0.55, 1)])
  }
  k.add(plate(at(inset(round, 2.8)), H - 0.4), '#c3a37e', { at: [0, Y(1) + 0.4, 0] })
  for (const p of along(at(inset(round, 1.2)), 6.4)) k.add(cyl(0.42, 0.42, 5.4, 12), WHITE, { at: [p.x, G + 2.7, p.z] })
  for (const p of along(at(inset(round, 2.8)), 2.9)) windows.push({ x: p.x + Math.sin(p.turn) * 0.09, y: Y(1) + 1.75, z: p.z + Math.cos(p.turn) * 0.09, turn: p.turn, w: 2.7, h: 2.4, face: 2 })
  k.add(plate(at(inset(round, 1.9)), 0.14), '#bd8854', { at: [0, Y(2) + 0.5, 0] })
  k.add(plate(at(circle(0, -28, 7.4, 40)), 0.5, at(circle(0, -28, 6.7, 40))), WHITE, { at: [0, Y(2) + 3.3, 0] })
  for (const p of along(at(circle(0, -28, 7, 40)), 4.4)) k.add(cyl(0.24, 0.24, 2.9, 10), WHITE, { at: [p.x, Y(2) + 2, p.z] })
  for (let i = 0; i < 8; i++) {
    const g = new T.TorusGeometry(7, 0.09, 5, 24, Math.PI)
    k.add(g, '#e9f3f3', { at: [X, Y(2) + 3.7, Z - 28], turn: [0, (i / 8) * Math.PI, 0], size: [1, 0.62, 1] })
  }
  const dome = one(new T.SphereGeometry(7, 28, 10, 0, 6.3, 0, 1.571), W.shader({
    transparent: true, depthWrite: false, side: T.DoubleSide,
    vertexShader: 'varying vec3 vW,vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec3 vW,vN; ${W.SKY} void main(){ if(vW.y>uGrow) discard; vec3 v=normalize(vW-cameraPosition); vec3 r=reflect(v,normalize(vN)); r.y=abs(r.y);
      vec3 c=mix(skyBase(normalize(r)),vec3(1.,.80,.48),uNight*.75); gl_FragColor=vec4(far(c,vW,cameraPosition),.42+.2*uNight); }`,
  }), { shadow: false })
  dome.scale.y = 0.62
  dome.position.set(X, Y(2) + 3.7, Z - 28)
  glow.push([X, Y(2) + 4, Z - 28, 26, '#ffc46a', 0.8])
  k.box(WHITE, 15, 1.2, 0.8, X, G + 0.6, Z - 45.5)
  sign('THE BAY ICON', { w: 13, h: 1.9, x: X, y: G + 2.1, z: Z - 45.95, size: 128, color: '#8a6a34', turn: Math.PI })
  k.box('#e9ddc9', 122, 0.08, 14, X, G + 0.03, Z - 44)

  one(k.done(), house)
  green.bushes(bushes)
  /* the green belt around the plot */
  const trees = []
  for (let i = 0; i < 120; i++) {
    const s = i % 2 ? 1 : -1
    trees.push([X + s * rnd(68, 190), G, rnd(-92, 2), rnd(1.4, 2.5)])
  }
  for (let i = 0; i < 60; i++) trees.push([X + rnd(-190, 190), G, rnd(-150, -112), rnd(1.6, 2.6)])
  for (const [x, z] of [[-60, 10], [-62, -8], [60, 14], [63, -6], [-24, -34], [25, -36], [-36, -30], [38, -30]]) trees.push([X + x, G, Z + z, 1.5])
  green.trees(trees.map(([x, y, z, s]) => [x, y, z, s]))
  green.palms([[-50, 41], [-30, 43], [-8, 42], [14, 38], [30, 30], [48, 28], [58, 22], [-58, 32], [-34, 13], [10, 27]].map(([x, z]) => [X + x, Z + z, rnd(0.9, 1.2)]))
  stand([
    ...roofPeople,
    ...Array.from({ length: 34 }, () => [X + rnd(-42, 4), G + 0.18, Z + rnd(24, 36)]),
    ...Array.from({ length: 14 }, () => [X + rnd(10, 48), Y(2) + 0.65, Z + rnd(9, 11.5)]),
    ...Array.from({ length: 18 }, (_, i) => [X + Math.cos(i * 0.7) * rnd(2, 14), Y(2) + 0.65, Z - 27 + Math.sin(i * 0.7) * rnd(2, 9)]),
  ])
  lights(glow)
  return { glass: glassOf(windows), top: R + 9 }
}
