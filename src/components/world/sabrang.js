/*
 * Bay Icon Sabrang City (our own model of the master plan): five zones by the sea.
 * Everything rises from the ground with uRise (0 … 1); uSpot lights one zone.
 */
import { circle, plate, smooth } from './shapes.js'

/** Centre and size of the five zones, from the middle of the town (used by the camera and the light) */
export const ZONES = [
  { x: -95, z: -52, r: 82 }, // 1 hotels and business on the sea road
  { x: -150, z: -172, r: 74 }, // 2 studio apartments
  { x: 0, z: -330, r: 135 }, // 3 plots and villas
  { x: 150, z: -112, r: 84 }, // 4 amusement and entertainment
  { x: 0, z: -168, r: 66 }, // 5 central park
]

export const sabrang = (W, X) => {
  const { T, many, matte, put, green, water, sign, rnd, pick, cyl, BALL, GROUND: G, lights } = W
  /* like kit(), but every piece knows when it is born and where it stands */
  const pos = []
  const nor = []
  const col = []
  const tag = []
  const o = new T.Object3D()
  let born = 0
  let foot = [0, 0, 0]
  const add = (g, color, { at = [0, 0, 0], turn = [0, 0, 0], size = [1, 1, 1], part = 0 } = {}) => {
    const n = g.index ? g.toNonIndexed() : g.clone()
    o.position.set(...at)
    o.rotation.set(...turn)
    o.scale.set(...size)
    o.updateMatrix()
    n.applyMatrix4(o.matrix)
    const c = W.lin(color)
    const [p, q] = [n.attributes.position, n.attributes.normal]
    for (let i = 0; i < p.count; i++) {
      pos.push(p.getX(i), p.getY(i), p.getZ(i))
      nor.push(q.getX(i), q.getY(i), q.getZ(i))
      col.push(c.r, c.g, c.b)
      tag.push(part, born, foot[1])
    }
  }
  const box = (color, w, h, d, x, y, z, more) => add(W.BOX, color, { at: [x, y, z], size: [w, h, d], ...more })
  const glow = []
  const palms = []
  const trees = []

  /* ground of the zones */
  const flat = (line, color, h = 0.1) => add(plate(line.map(([x, z]) => [x + X, z]), h), color, { at: [0, G, 0] })
  born = -1
  foot = [0, G, 0]
  box('#a8c184', 520, 0.12, 400, X, G, -222)
  flat([[-248, -108], [-62, -108], [-62, -232], [-248, -232]], '#93b56f', 0.14)
  flat([[-150, -246], [150, -246], [150, -416], [-150, -416]], '#8db36a', 0.14)
  flat([[72, -24], [246, -24], [246, -208], [72, -208]], '#e6d3b0', 0.14)
  flat(smooth([[-56, -100], [0, -108], [56, -100], [62, -170], [50, -232], [0, -238], [-52, -230], [-62, -168]], 60), '#7fb15f', 0.16)
  flat([[-248, -14], [-20, -14], [-20, -94], [-248, -94]], '#e4d8c2', 0.14)
  flat([[-160, -14], [-20, -14], [-20, -22], [-160, -22]], '#93b56f', 0.18)
  // avenue from the gate to the park, ring roads
  box('#5f6373', 16, 0.1, 86, X, G + 0.12, -57)
  box('#f4eedd', 1.2, 0.14, 86, X, G + 0.13, -57)
  for (const z of [-101, -240]) box('#6b6f7e', 500, 0.1, 9, X, G + 0.1, z)
  for (const x of [-60, 66]) box('#6b6f7e', 8, 0.1, 140, X + x, G + 0.11, -170)

  /** a tower with floors of glass and white edges */
  const tower = (x, z, w, d, floors, color, { turn = 0, round = 0 } = {}) => {
    foot = [x, G, z]
    const h = floors * 3.4
    const c = Math.cos(turn)
    const s = Math.sin(turn)
    if (round) {
      add(cyl(w / 2, w / 2, h, 26), '#8fa9bd', { at: [X + x, G + h / 2, z], size: [1, 1, d / w], part: 1 })
      for (let i = 0; i <= floors; i++) add(cyl(w / 2 + 1, w / 2 + 1, 0.7, 26), '#fffaf1', { at: [X + x, G + i * 3.4 + 0.3, z], size: [1, 1, d / w] })
      return h
    }
    box(color, w, h, d, X + x, G + h / 2, z, { turn: [0, turn, 0] })
    for (let i = 0; i < floors; i++) {
      const y = G + i * 3.4 + 1.9
      box('#7f98ad', w * 0.93, 1.9, d + 0.3, X + x, y, z, { turn: [0, turn, 0], part: 1 })
      box('#7f98ad', w + 0.3, 1.9, d * 0.88, X + x, y, z, { turn: [0, turn, 0], part: 1 })
      box('#fffaf1', w + 1.7, 0.4, d + 1.7, X + x, y - 1.7, z, { turn: [0, turn, 0] })
    }
    box('#f4ecdf', w * 0.45, 3, d * 0.5, X + x + c * 2, G + h + 1.4, z - s * 2, { turn: [0, turn, 0] })
    return h
  }

  /* 1: hotels, business towers and shops along the sea road */
  const front = [
    [-228, -52, 26, 20, 13], [-196, -40, 24, 18, 10], [-160, -52, 30, 22, 16, 1], [-124, -38, 26, 18, 9], [-92, -56, 32, 22, 18, 1], [-54, -44, 24, 20, 12],
    [-34, -78, 18, 16, 15], [-180, -80, 26, 16, 14], [-124, -80, 24, 16, 17], [-70, -84, 22, 14, 11], [38, -46, 30, 22, 14, 1], [36, -80, 24, 18, 10],
  ]
  front.forEach(([x, z, w, d, f, r], i) => {
    born = 0.02 + i * 0.022
    tower(x, z, w, d, f, pick(['#f3e8d8', '#e6edf0', '#f0dfcd']), { round: r })
    box('#e9d9c2', w + 9, 5, d + 7, X + x, G + 2.5, z)
    box('#ffe0a3', w + 9.3, 2.4, d + 7.3, X + x, G + 2.2, z, { part: 1 })
    box('#6fa04e', w + 7.6, 0.7, d + 5.6, X + x, G + 5.2, z)
    trees.push([X + x - w / 2 - 6.5, G, z + 8, 1], [X + x + w / 2 + 6.5, G, z - 4, 1.1])
  })
  /* 2: studio apartments around green courts */
  for (let i = 0; i < 15; i++) {
    born = 0.2 + i * 0.016
    const x = -232 + (i % 5) * 38
    const z = -122 - Math.floor(i / 5) * 40
    tower(x, z, 27, 12, 9 + ((i * 7) % 5), pick(['#f7efe1', '#efe0cf', '#e8eef0']), { turn: i % 2 ? 0.12 : -0.1 })
    for (let j = 0; j < 3; j++) trees.push([X + x - 12 + j * 12, G, z + 17, 0.8])
  }
  /* 3: villas on their plots */
  for (let r = 0; r < 7; r++)
    for (let c = 0; c < 13; c++) {
      if (c === 6) continue
      born = 0.42 + (r * 13 + c) * 0.0022
      const x = -139 + c * 23.2
      const z = -258 - r * 24
      foot = [x, G, z]
      box('#f2ecdf', 20, 0.35, 19, X + x, G + 0.2, z)
      box('#84b45e', 18.6, 0.4, 17.6, X + x, G + 0.22, z)
      const done = (r * 5 + c * 3) % 11
      if (done > 2) {
        box(pick(['#fffaf1', '#f3e4d0', '#e9eef0']), 10, 6.4, 8, X + x - 2, G + 3.4, z - 2)
        box('#b98d62', 6, 3.4, 9.4, X + x + 3.4, G + 2, z - 1)
        box('#7f98ad', 8.4, 1.8, 8.3, X + x - 2, G + 5, z - 2, { part: 1 })
        box('#7f98ad', 5, 1.7, 9.7, X + x + 3.4, G + 2, z - 1, { part: 1 })
        box('#ffffff', 11.6, 0.4, 9.6, X + x - 2, G + 6.8, z - 2)
        if (done > 7) box('#3fb7c4', 5, 0.3, 3, X + x - 3, G + 0.36, z + 6)
      }
      if ((r + c) % 2) trees.push([X + x + 7, G + 0.3, z + 6, 0.55])
    }
  for (let c = 0; c < 6; c++) box('#74788a', 306, 0.1, 5, X, G + 0.18, -270 - c * 24)
  box('#74788a', 14, 0.1, 172, X, G + 0.19, -328)
  /* 4: amusement park */
  born = 0.62
  foot = [150, G, -80]
  const wheel = { x: X + 152, y: G + 36, z: -84, r: 31 }
  for (const s of [-1, 1])
    for (const d of [-1, 1]) add(cyl(0.7, 1.1, 40, 8), '#f4f7fb', { at: [wheel.x + d * 9, G + 18, wheel.z + s * 4.6], turn: [s * 0.1, 0, d * 0.46] })
  const tents = [[104, -48], [122, -40], [186, -50], [206, -70], [112, -170], [218, -120], [96, -96], [226, -176], [178, -182]]
  tents.forEach(([x, z], i) => {
    born = 0.6 + i * 0.012
    foot = [x, G, z]
    const c = ['#e5383b', '#1d7fd1', '#ffb703', '#0fa3a3', '#e84a8a'][i % 5]
    add(cyl(6.4, 6.4, 4, 14), '#fff6e2', { at: [X + x, G + 2, z] })
    add(new T.ConeGeometry(8, 5.4, 14), c, { at: [X + x, G + 6.6, z] })
    add(BALL, '#ffd76a', { at: [X + x, G + 9.6, z], size: [0.7, 0.7, 0.7] })
    glow.push([X + x, G + 3, z, 13, '#ffcf7d', 1])
  })
  born = 0.66
  foot = [160, G, -150]
  const track = new T.CatmullRomCurve3(
    [[96, 6, -124], [120, 24, -128], [148, 10, -122], [168, 30, -132], [200, 8, -138], [226, 19, -152], [214, 9, -172], [184, 22, -166], [158, 6, -158], [140, 15, -150], [112, 9, -150]].map(([x, y, z]) => new T.Vector3(X + x, G + y, z)),
    true,
  )
  for (const s of [-0.9, 0.9]) add(new T.TubeGeometry(track, 190, 0.28, 5, true), '#e5383b', { at: [0, s * 0.12, s] })
  for (let i = 0; i < 48; i++) {
    const p = track.getPointAt(i / 48)
    const h = p.y - G
    add(cyl(0.16, 0.2, h, 5), '#fdf6e8', { at: [p.x, G + h / 2, p.z] })
  }
  born = 0.7
  foot = [206, G, -36]
  for (let i = 0; i < 5; i++) {
    const c = ['#1d7fd1', '#ffb703', '#e84a8a', '#38a34a', '#f3722c'][i]
    box(c, 2.4, 0.5, 24, X + 214 + i * 3, G + 6, -38, { turn: [0.46, 0, 0] })
  }
  box('#fff6e2', 17, 12, 4, X + 220, G + 6, -51)
  water({ x: X + 220, y: G + 0.36, z: -21, line: circle(0, 0, 13, 40, 5) })
  /* 5: the park and its lake */
  water({ x: X, y: G + 0.36, z: -168, line: smooth([[-38, 4], [-24, 34], [6, 40], [36, 26], [42, -8], [22, -36], [-10, -40], [-34, -24]], 70) })
  born = 0.36
  foot = [0, G, -168]
  add(cyl(9, 9.6, 1, 34), '#f2e7d3', { at: [X + 4, G + 0.7, -170] })
  for (let i = 0; i < 10; i++) add(cyl(0.3, 0.3, 5, 8), '#fffaf1', { at: [X + 4 + Math.cos((i / 10) * 6.283) * 7.4, G + 3.4, -170 + Math.sin((i / 10) * 6.283) * 7.4] })
  add(new T.SphereGeometry(8.6, 26, 8, 0, 6.3, 0, 1.4), '#d9b25f', { at: [X + 4, G + 4.8, -170], size: [1, 0.5, 1] })
  box('#e9dcc4', 3, 0.5, 30, X + 4, G + 0.8, -145)
  for (let i = 0; i < 74; i++) {
    const a = rnd(6.283)
    const r = rnd(47, 60)
    trees.push([X + Math.cos(a) * r, G, -168 + Math.sin(a) * r * 1.1, rnd(0.8, 1.4)])
  }

  /* the gate: two white wings with the name */
  born = 0.05
  foot = [0, G, -14]
  for (const s of [-1, 1]) {
    for (const [r, w] of [[1, 1], [0.72, 0.7]]) {
      const arc = new T.CatmullRomCurve3([[43, -0.5], [36, 8.4], [25, 13.6], [12, 15.6], [0, 16]].map(([x, y]) => new T.Vector3(s * x * r, y * r + (1 - r) * 3, 0)))
      add(new T.TubeGeometry(arc, 34, 1.15 * w, 8), '#fffaf2', { at: [X, G, -15], size: [1, 1, 2.3] })
    }
    box('#8fb7c6', 14, 5, 2, X + s * 20, G + 2.6, -14.6, { part: 1 })
    glow.push([X + s * 14, G + 11, -12, 8, '#ffd58a', 1])
  }
  box('#fffaf2', 30, 3.6, 2.4, X, G + 19, -15)
  box('#c9a24f', 30.4, 0.3, 2.8, X, G + 17.1, -15)
  sign('THE BAY ICON', { w: 25, h: 3.6, x: X, y: G + 19.1, z: -13.7, size: 134, color: '#9a7434' })
  /* the pier */
  born = 0.1
  foot = [0, -1, 60]
  box('#b98a5c', 7, 0.5, 112, X, G + 0.9, 64)
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) add(cyl(0.3, 0.3, 7, 7), '#8a6846', { at: [X + s * 3, G - 2.6, 18 + i * 9.2] })
  add(cyl(11, 11, 0.6, 26), '#b98a5c', { at: [X, G + 0.95, 124] })
  for (let i = 0; i < 10; i++) add(cyl(0.25, 0.25, 4.4, 6), '#fffaf1', { at: [X + Math.cos(i * 0.628) * 7, G + 3.2, 124 + Math.sin(i * 0.628) * 7] })
  add(new T.ConeGeometry(8.6, 3.6, 18), '#d8b066', { at: [X, G + 6.8, 124] })
  for (let i = 0; i < 24; i++) glow.push([X + (i % 2 ? 3.2 : -3.2), G + 2.6, 14 + i * 4.4, 3, '#ffd58a', 1])

  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.setAttribute('aTag', new T.Float32BufferAttribute(tag, 3))
  const town = matte({}, {
    head: 'attribute vec3 aTag; uniform float uRise;',
    vary: 'varying float vP;',
    move: `vP = aTag.x; float up = aTag.y < 0. ? 1. : smoothstep(aTag.y, aTag.y + .24, uRise*1.1);
      up = up + sin(up*3.1416)*.06; transformed.y = aTag.z + (transformed.y - aTag.z)*up - (1.-step(.001,up))*3.;`,
    shine: `vec2 cell = floor(vec2(vW.x*.36 + vW.z*.31, vW.y*.294)); float room = hash(cell);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(1.,.72,.36), vec3(1.,.90,.66), hash(cell + 9.)), step(.5, vP)*step(.36, room)*smoothstep(.4, .95, uNight));
      ${W.SPOT}`,
  })
  const mesh = W.one(g, town)
  mesh.frustumCulled = false

  green.trees(trees, W.SPOT)
  for (let i = 0; i < 40; i++) if (Math.abs(-245 + i * 12.6) > 26) palms.push([X - 245 + i * 12.6, 6.6 + rnd(0.6), rnd(0.9, 1.25)])
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) palms.push([X + s * 12, -24 - i * 8.4, rnd(0.8, 1)])
  green.palms(palms)
  for (let i = 0; i < 90; i++) glow.push([X + rnd(-245, 245), G + rnd(3, 6), rnd(-410, -30), rnd(3, 6), '#ffcf7d', 0.8])
  lights(glow)

  W.stand([
    ...Array.from({ length: 60 }, () => [X + rnd(84, 236), G + 0.2, rnd(-70, -28)]),
    ...Array.from({ length: 24 }, (_, i) => [X + (i % 2 ? 9.4 : -9.4) + rnd(-0.8, 0.8), G + 0.2, rnd(-94, -18)]),
    ...Array.from({ length: 20 }, () => [X + rnd(-2.6, 2.6), G + 1.15, rnd(12, 116)]),
  ])

  /* the wheel turns, the train runs */
  const rim = W.kit()
  for (const s of [-2.2, 2.2]) {
    rim.add(new T.TorusGeometry(wheel.r, 0.42, 6, 72), '#ffffff', { at: [0, 0, s] }).add(new T.TorusGeometry(wheel.r * 0.72, 0.2, 5, 60), '#ffffff', { at: [0, 0, s] })
    for (let i = 0; i < 24; i++) rim.box('#f2f6fa', wheel.r * 2, 0.14, 0.14, 0, 0, s, { turn: [0, 0, (i / 24) * Math.PI] })
  }
  rim.add(cyl(2, 2, 7, 18), '#c9a24f', { turn: [Math.PI / 2, 0, 0] })
  const disc = W.one(rim.done(), W.matte())
  disc.position.set(wheel.x, wheel.y, wheel.z)
  const cab = W.kit().add(cyl(1.7, 1.7, 2.6, 12), '#ffffff', { part: 5 }).add(cyl(1.75, 1.75, 1, 12), '#8fc3d8', { at: [0, 0.3, 0] })
  const tint = { head: 'attribute float aPart;', tint: 'vColor = color; vColor = mix(vColor, vColor*instanceColor, step(4.5,aPart));' }
  const cabs = many(cab.done(), matte({}, tint), 24, { mirror: true, colors: (i) => ['#e5383b', '#ffb703', '#1d7fd1', '#0fa3a3'][i % 4] })
  const wagon = W.kit().box('#ffffff', 3, 1.3, 2, 0, 0.9, 0, { part: 5 }).box('#2b2f3d', 2, 0.6, 1.4, 0, 1.6, 0)
  const cars = many(wagon.done(), matte({}, tint), 6, { colors: () => '#ffb703' })
  const ring = []
  for (let i = 0; i < 72; i++) ring.push([wheel.x + Math.cos((i / 72) * 6.283) * wheel.r, wheel.y + Math.sin((i / 72) * 6.283) * wheel.r, wheel.z + 2.8, 3.6, ['#ff8fb4', '#ffd76a', '#8fd6ff'][Math.floor(i / 6) % 3], 1.1])
  lights(ring)
  const a = new T.Vector3()
  const b = new T.Vector3()
  return {
    move: (t, rise) => {
      const on = rise > 0.68
      disc.visible = on
      disc.rotation.z = t * 0.06
      for (let i = 0; i < 24; i++) {
        const q = t * 0.06 + (i / 24) * 6.283
        put(cabs, i, wheel.x + Math.cos(q) * wheel.r, wheel.y + Math.sin(q) * wheel.r - 1.6, wheel.z, 0, on ? 1 : 0)
      }
      cabs.instanceMatrix.needsUpdate = true
      for (let i = 0; i < 6; i++) {
        const u = (((t * 0.055 - i * 0.011) % 1) + 1) % 1
        track.getPointAt(u, a)
        track.getPointAt((u + 0.004) % 1, b)
        put(cars, i, a.x, a.y, a.z, Math.atan2(-(b.z - a.z), b.x - a.x), rise > 0.85 ? 1 : 0, 0, Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)))
      }
      cars.instanceMatrix.needsUpdate = true
    },
  }
}
