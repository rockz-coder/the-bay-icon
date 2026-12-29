/*
 * Bay Icon Sabrang City for the design "Still water" (our own model of the master plan, no
 * measured drawing): hotels and business on the sea road, studio apartments round green courts,
 * streets of villas, the evening park with the wheel, and the park with its lake in the middle.
 */
/* global THREE */
import { along, circle, inset, plate, smooth } from './models/shapes.js'

export const city = (W, X) => {
  const { kit, one, many, matte, put, green, water, sign, rnd, cyl, BALL, GROUND: G, SPOT, lights } = W
  const T = THREE
  const k = kit()
  const at = (p, x = 0, z = 0) => p.map(([a, b]) => [a + X + x, b + z])
  const glow = []
  const trees = []
  const palms = []
  const WHITE = '#efe6dc'
  const STONE = '#c9b39c'
  const GLASS = '#5d4a44'
  const PATH = '#b8a18b'
  const lawn = (line, color, h = 0.1) => k.add(plate(at(line), h), color, { at: [0, G, 0] })
  const rect = (x1, z1, x2, z2) => [[x1, z1], [x2, z1], [x2, z2], [x1, z2]]
  const lamp = (x, z, y = 1.6, s = 3) => glow.push([X + x, G + y, z, s, '#ffc887', 0.9])
  /** a street of pale stone with low lamps on both sides */
  const street = (x1, z1, x2, z2, w = 7, gap = 14) => {
    const l = Math.hypot(x2 - x1, z2 - z1)
    const a = Math.atan2(x2 - x1, z2 - z1)
    k.box(PATH, w, 0.1, l, X + (x1 + x2) / 2, G + 0.16, (z1 + z2) / 2, { turn: [0, a, 0] })
    for (let d = gap / 2; d < l; d += gap)
      for (const s of [-1, 1]) lamp(x1 + Math.sin(a) * d + Math.cos(a) * s * (w / 2 + 0.7), z1 + Math.cos(a) * d - Math.sin(a) * s * (w / 2 + 0.7))
  }

  /** A tower of soft floor plates with glass between them; every floor can turn and get smaller */
  const tower = (line, x, z, floors, { h = 3.5, twist = 0, thin = 0, base = 1, roof = 1 } = {}) => {
    const floor = (i) => {
      const s = 1 - thin * Math.pow(i / floors, 1.6)
      const a = twist * i
      const [c, d] = [Math.cos(a) * s, Math.sin(a) * s]
      return line.map(([p, q]) => [p * c - q * d, p * d + q * c])
    }
    for (let i = 0; i < floors; i++) {
      const y = G + i * h
      const f = floor(i)
      if (i || !base) k.add(plate(at(f, x, z), 0.62), WHITE, { at: [0, y, 0] })
      k.add(plate(at(inset(f, i ? 1.5 : 2.2), x, z), h - 0.6), GLASS, { at: [0, y + 0.6, 0], part: 1 })
    }
    const top = floor(floors)
    const y = G + floors * h
    k.add(plate(at(top, x, z), 0.8), WHITE, { at: [0, y, 0] })
    if (roof) {
      k.add(plate(at(inset(top, 1.2), x, z), 0.1), '#6d7a4e', { at: [0, y + 0.8, 0] })
      k.add(plate(at(top, x, z), 0.42, at(inset(top, 1.8), x, z)), '#d9ab6c', { at: [0, y + 3.8, 0] })
      for (const p of along(at(inset(top, 0.8), x, z), 5)) k.add(cyl(0.14, 0.14, 3.1, 6), WHITE, { at: [p.x, y + 2.3, p.z] })
      k.add(plate(at(inset(top, 4.6), x, z), 2.6), '#e8d5bd', { at: [0, y + 0.8, 0] })
    }
    return y
  }
  const oval = (w, d, n = 34) => circle(0, 0, w, n, d)
  const leaf = (w, d) => smooth([[-w, 0], [-w * 0.55, -d * 0.86], [w * 0.2, -d], [w, -d * 0.35], [w * 0.86, d * 0.5], [w * 0.1, d * 0.9], [-w * 0.6, d * 0.72]], 36)
  const slab = (w, d, r = 3) => smooth([[-w, -d + r], [-w + r, -d], [0, -d], [w - r, -d], [w, -d + r], [w, d - r], [w - r, d], [0, d], [-w + r, d], [-w, d - r]], 36)

  /* ---- ground ---- */
  lawn(rect(-262, -16, 262, -432), '#4d5a3c')
  lawn(rect(-256, -22, -20, -96), '#58603f', 0.13)
  lawn(rect(-254, -110, -68, -236), '#52603c', 0.13)
  lawn(smooth([[72, -24], [246, -24], [250, -112], [240, -206], [74, -206], [68, -110]], 60), '#4a5738', 0.13)
  lawn(smooth([[-56, -102], [0, -110], [56, -102], [62, -170], [50, -230], [0, -236], [-52, -228], [-62, -168]], 60), '#47573a', 0.14)
  // seaside promenade
  k.box('#c3ab93', 516, 0.14, 7, X, G + 0.1, -13.5)

  /* ---- streets ---- */
  street(0, -22, 0, -98, 13, 9)
  street(-256, -103, 256, -103, 8)
  street(-256, -243, 256, -243, 8)
  street(-65, -103, -65, -243, 7)
  street(66, -103, 66, -243, 7)
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) palms.push([X + s * 10.5, -24 - i * 8.6, rnd(0.85, 1.02)])

  /* ---- 1: hotels and business on the sea road ---- */
  const front = [
    // x, z, floors, form
    [-226, -46, 13, leaf(17, 11), { twist: 0.012 }],
    [-186, -58, 19, oval(13, 11), { twist: 0.03, thin: 0.16 }],
    [-148, -44, 12, leaf(18, 10), { twist: -0.012 }],
    [-108, -58, 23, leaf(14, 11), { twist: 0.045, thin: 0.12 }],
    [-68, -44, 14, oval(16, 10), { thin: 0.1 }],
    [-34, -72, 17, slab(9, 8), {}],
    [-212, -84, 10, slab(18, 7), {}],
    [-144, -86, 11, slab(20, 7), {}],
    [-72, -86, 9, slab(15, 7), {}],
    [36, -48, 15, leaf(14, 10), { twist: 0.03, thin: 0.1 }],
    [38, -82, 10, slab(14, 7), {}],
  ]
  front.forEach(([x, z, floors, form, more]) => {
    tower(form, x, z, floors, more)
    // two glass floors with shops and a garden roof
    const foot = form.map(([a, b]) => [a * 1.28, b * 1.36])
    k.add(plate(at(inset(foot, 1.2), x, z), 5.4), GLASS, { at: [0, G, 0], part: 2 })
    k.add(plate(at(foot, x, z), 0.7), WHITE, { at: [0, G + 5.4, 0] })
    k.add(plate(at(inset(foot, 0.9), x, z), 0.3), '#5d6b45', { at: [0, G + 6, 0] })
    for (const p of along(at(foot.map(([a, b]) => [a * 1.22, b * 1.26]), x, z), 11, rnd())) if (p.z < -24) trees.push([p.x, G, p.z, rnd(0.6, 0.95)])
  })
  for (const x of [-206, -166, -128, -88]) water({ x: X + x, y: G + 0.3, z: -27, line: smooth([[-9, 0], [-5, 3], [3, 2.4], [9, 0.6], [6, -3], [-4, -2.6]], 36) })

  /* ---- 2: studio apartments round three green courts ---- */
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 3; c++) {
      const x = -222 + c * 58
      const z = -140 - r * 62
      const f = 9 + ((r * 2 + c) % 3)
      tower(slab(22, 6.4), x, z - 18, f + 2, {})
      tower(slab(6.4, 13), x - 19, z + 8, f, {})
      tower(slab(6.4, 13), x + 19, z + 8, f - 1, {})
      water({ x: X + x, y: G + 0.3, z: z + 6, line: smooth([[-6, -7], [4, -8], [6.4, 0], [3, 8], [-5, 6]], 34) })
      for (const [a, b] of [[-9, -4], [9, -5], [-9, 14], [9, 15], [0, 20], [-24, 26], [24, 26], [-28, -8], [28, -8]]) trees.push([X + x + a, G, z + b, rnd(0.6, 0.9)])
      for (const [a, b] of [[-6, 16], [6, 17], [0, -9]]) lamp(x + a, z + b, 1.2, 3.4)
    }

  /* ---- 3: villas ---- */
  for (let r = 0; r < 7; r++) {
    const z = -262 - r * 24
    if (r % 2 === 0) street(-150, z - 12.4, 150, z - 12.4, 4.6, 18)
    for (let c = 0; c < 13; c++) {
      if (c === 6) continue
      const x = -139 + c * 23.2 + (r % 2 ? 3 : 0)
      const s = r % 2 ? -1 : 1 // the house looks at its street
      k.box('#55633f', 20, 0.3, 20, X + x, G + 0.2, z)
      const big = (r * 5 + c * 3) % 4
      const wide = big ? 11 : 13
      k.box(WHITE, wide + 1.6, 0.4, 9.4, X + x, G + 3.7, z + s * 1.5)
      k.box(GLASS, wide, 3.2, 8, X + x, G + 1.95, z + s * 1.5, { part: 2 })
      k.box(STONE, 2.6, 6.8, 8.6, X + x - wide * 0.36, G + 3.5, z + s * 1.5)
      k.box(GLASS, wide * 0.62, 2.9, 6.4, X + x + 1.6, G + 5.4, z + s * 2, { part: 1 })
      k.box(big % 2 ? WHITE : '#a98f7c', wide * 0.62 + 2, 0.4, 8.2, X + x + 1.6, G + 7, z + s * 1.7)
      if (big !== 2) k.box('#3f9aa0', 6.4, 0.2, 2.7, X + x + 1.4, G + 0.36, z - s * 6)
      trees.push([X + x - 7.4, G + 0.2, z - s * 6, rnd(0.45, 0.62)], [X + x + 8, G + 0.2, z + s * 6.4, rnd(0.4, 0.58)])
      trees.push([X + x + 11.6, G, z - s * 10, rnd(0.55, 0.8)])
      if (c % 2) glow.push([X + x + 1, G + 1.4, z - s * 3.4, 4.6, '#ffc887', 0.8])
    }
  }
  street(0, -248, 0, -424, 10, 12)

  /* ---- 4: evenings: the wheel, the stage, pavilions, a lagoon ---- */
  const wheel = { x: X + 160, y: G + 37, z: -92, r: 32 }
  for (const s of [-1, 1]) for (const d of [-1, 1]) k.add(cyl(0.6, 1, 41, 8), WHITE, { at: [wheel.x + d * 9.4, G + 18.6, wheel.z + s * 4.6], turn: [s * 0.1, 0, d * 0.47] })
  k.add(cyl(15, 16, 1.2, 40), WHITE, { at: [wheel.x, G + 0.6, wheel.z] })
  // round squares of pale stone in the green, with paths between them
  const square = (x, z, r) => {
    k.add(cyl(r, r, 0.14, 48), PATH, { at: [X + x, G + 0.16, z] })
    for (let i = 0; i < r; i++) lamp(x + Math.cos((i / Math.floor(r)) * 6.283) * (r + 0.8), z + Math.sin((i / Math.floor(r)) * 6.283) * (r + 0.8), 1.1, 3)
  }
  square(160, -92, 27)
  square(150, -158, 24)
  for (const [x1, z1, x2, z2] of [[160, -24, 160, -66], [82, -92, 134, -92], [186, -92, 246, -92], [152, -118, 150, -136], [108, -48, 142, -74], [198, -48, 178, -74], [104, -186, 128, -168]]) street(x1, z1, x2, z2, 5, 9)
  for (let i = 0; i < 74; i++) {
    const [x, z] = [rnd(78, 244), rnd(-202, -28)]
    if (Math.hypot(x - 160, z + 92) > 31 && Math.hypot(x - 150, z + 158) > 38 && Math.hypot(x - 202, z + 152) > 27 && Math.abs(x - 160) > 6 && Math.abs(z + 92) > 6) trees.push([X + x, G, z, rnd(0.55, 1)])
  }
  for (const [x, z, r] of [[104, -50, 8], [126, -40, 6.4], [198, -48, 8], [222, -72, 6.6], [96, -84, 6.6], [226, -110, 7], [108, -186, 7]]) {
    k.add(cyl(r * 0.86, r * 0.86, 4.2, 26), GLASS, { at: [X + x, G + 2.1, z], part: 2 })
    k.add(new T.ConeGeometry(r * 1.24, r * 0.62, 26), '#efe2d0', { at: [X + x, G + 4.2 + r * 0.31, z] })
    k.add(BALL, '#e0ae68', { at: [X + x, G + 4.6 + r * 0.62, z], size: [0.5, 0.5, 0.5] })
    glow.push([X + x, G + 3, z, 9, '#ffc887', 0.7])
  }
  // open-air stage: rings of steps under a shell
  for (let i = 0; i < 7; i++) {
    const ring = [...Array(25)].map((_, j) => [Math.cos((j / 24) * Math.PI) * (13 + i * 3), Math.sin((j / 24) * Math.PI) * (13 + i * 3)])
    const inner = [...ring].reverse().map(([a, b]) => [a * ((10 + i * 3) / (13 + i * 3)), b * ((10 + i * 3) / (13 + i * 3))])
    k.add(plate(at([...ring, ...inner], 150, -166), 0.7 + i * 0.75), i % 2 ? '#d9c6b2' : '#cbb59f', { at: [0, G, 0] })
  }
  k.add(cyl(9.6, 9.6, 1.2, 36), '#8a5f3d', { at: [X + 150, G + 0.7, -168] })
  k.add(new T.SphereGeometry(13, 30, 12, 0, Math.PI, 0, Math.PI / 2), WHITE, { at: [X + 150, G + 0.4, -168], turn: [0, Math.PI, 0], size: [1, 0.86, 0.8] })
  glow.push([X + 150, G + 5, -166, 20, '#ffc887', 0.75])
  water({ x: X + 202, y: G + 0.36, z: -152, line: smooth([[-22, -4], [-12, 18], [8, 22], [24, 8], [18, -16], [0, -22], [-16, -18]], 60) })
  for (const [x, z] of [[84, -120], [92, -140], [120, -116], [180, -196], [214, -188], [236, -150], [238, -44], [84, -32], [150, -32], [176, -60], [196, -118], [128, -66]]) palms.push([X + x, z, rnd(0.8, 1.1)])

  /* ---- 5: the park and its lake ---- */
  const lake = smooth([[-38, 4], [-24, 34], [6, 40], [36, 26], [42, -8], [22, -36], [-10, -40], [-34, -24]], 70)
  water({ x: X, y: G + 0.36, z: -168, line: lake })
  k.add(plate(at(inset(lake, -3.4), 0, -168), 0.12, at(inset(lake, -0.2), 0, -168)), '#c9b29a', { at: [0, G + 0.16, 0] })
  for (const p of along(at(inset(lake, -2), 0, -168), 8.6)) glow.push([p.x, G + 1.2, p.z, 3.2, '#ffc887', 0.95])
  k.add(cyl(9.4, 10, 1, 40), '#d9c8b4', { at: [X + 4, G + 0.7, -170] })
  for (let i = 0; i < 12; i++) k.add(cyl(0.22, 0.22, 5, 8), WHITE, { at: [X + 4 + Math.cos((i / 12) * 6.283) * 7.6, G + 3.6, -170 + Math.sin((i / 12) * 6.283) * 7.6] })
  k.add(cyl(8.8, 8.8, 0.5, 40), WHITE, { at: [X + 4, G + 6.2, -170] })
  k.add(new T.SphereGeometry(7.6, 32, 10, 0, 6.3, 0, 1.5), '#dba965', { at: [X + 4, G + 6.4, -170], size: [1, 0.5, 1] })
  glow.push([X + 4, G + 4, -170, 17, '#ffc887', 0.8])
  k.box('#d9c8b4', 3, 0.5, 32, X + 4, G + 0.7, -146)
  for (let i = 0; i < 104; i++) {
    const a = rnd(6.283)
    const r = rnd(48, 61)
    trees.push([X + Math.cos(a) * r * 0.98, G, -168 + Math.sin(a) * r * 1.08, rnd(0.8, 1.35)])
  }

  /* ---- the gate: two white wings with the name ---- */
  for (const s of [-1, 1]) {
    for (const [r, w, c] of [[1, 1, WHITE], [0.93, 0.34, '#dba965'], [0.74, 0.7, WHITE]]) {
      const arc = new T.CatmullRomCurve3([[43, -0.5], [36, 8.4], [25, 13.6], [12, 15.6], [0, 16]].map(([x, y]) => new T.Vector3(s * x * r, y * r + (1 - r) * 3, 0)))
      k.add(new T.TubeGeometry(arc, 40, 1.05 * w, 10), c, { at: [X, G, -18], size: [1, 1, 2.2] })
    }
    k.box(GLASS, 14, 4.6, 2, X + s * 20, G + 2.4, -17.6, { part: 2 })
  }
  k.box(WHITE, 30, 3.6, 2.4, X, G + 19, -18)
  k.box('#dba965', 30.6, 0.26, 2.8, X, G + 17.1, -18)
  sign('THE BAY ICON', { w: 25, h: 3.6, x: X, y: G + 19.1, z: -16.7, size: 128 })
  /* the pier with a round tea house */
  k.box('#8f7055', 6.4, 0.4, 118, X, G + 0.6, 48)
  for (let i = 0; i < 13; i++) for (const s of [-1, 1]) k.add(cyl(0.22, 0.22, 6, 7), '#5f4a3a', { at: [X + s * 2.7, G - 2.2, 4 + i * 8.6] })
  k.add(cyl(11, 11, 0.5, 40), '#8f7055', { at: [X, G + 0.7, 112] })
  for (let i = 0; i < 12; i++) k.add(cyl(0.18, 0.18, 4.2, 6), WHITE, { at: [X + Math.cos(i * 0.5236) * 7.4, G + 3, 112 + Math.sin(i * 0.5236) * 7.4] })
  k.add(cyl(8.6, 8.6, 0.4, 40), WHITE, { at: [X, G + 5.2, 112] }).add(new T.ConeGeometry(8.4, 3, 40), '#dba965', { at: [X, G + 6.9, 112] })
  glow.push([X, G + 3, 112, 14, '#ffc887', 0.8])
  for (let i = 0; i < 22; i++) for (const s of [-1, 1]) glow.push([X + s * 3, G + 1.2, -2 + i * 4.8, 2, '#ffc887', 0.9])

  /* ---- trees round the town ---- */
  for (let i = 0; i < 300; i++) {
    const s = i % 2 ? 1 : -1
    trees.push(i % 3 ? [X + s * rnd(158, 300), G, rnd(-430, -252), rnd(1, 1.9)] : [X + s * rnd(262, 330), G, rnd(-430, -26), rnd(1, 1.9)])
  }
  for (let i = 0; i < 70; i++) trees.push([X + rnd(-300, 300), G, rnd(-470, -436), rnd(1.3, 2.2)])
  for (let i = 0; i < 28; i++) if (Math.abs(-250 + i * 18.6) > 50) palms.push([X - 250 + i * 18.6 + rnd(-3, 3), -8.4, rnd(0.95, 1.2)])

  one(
    k.done(),
    matte({ side: T.DoubleSide, roughness: 0.75 }, {
      head: 'attribute float aPart;',
      vary: 'varying float vP; varying vec3 vNw;',
      move: 'vP = aPart; vNw = objectNormal;',
      shine: `float side = 1. - abs(normalize(vNw).y); float along = mix(vW.x, vW.z, step(abs(vNw.z), abs(vNw.x)));
        vec2 q = vec2(along*.36, (vW.y - 1.7)*.2857); vec2 cell = floor(q); float room = hash(cell + floor(vW.xz*.02)); vec3 vv = normalize(vW - cameraPosition); vec3 rr = reflect(vv, normalize(vNw)*-sign(dot(vv, vNw))); rr.y = abs(rr.y);
        vec3 warm = mix(vec3(1.,.66,.34), vec3(1.,.84,.58), hash(cell + 9.));
        float on = max(step(.40, room), step(1.5, vP)); float bar = smoothstep(.0,.07, fract(q.x))*smoothstep(1.,.93, fract(q.x));
        float fz = fract(q.y); vec3 glass = skyBase(normalize(rr))*vec3(.42,.36,.40) + vec3(.03,.02,.03);
        glass = mix(glass, warm*(.55 + .4*hash(cell + 3.))*(.66 + .5*fz), mix(.22, .82, on)); glass *= mix(.45, 1., bar);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, glass, step(.5, vP)*side);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.,.74,.45), step(vP, .5)*smoothstep(-.35, -.8, vNw.y)*.6);
        gl_FragColor.rgb += vec3(.12,.065,.03)*side*step(vP, .5)*.6;
        ${SPOT}`,
    }),
  ).frustumCulled = false
  green.trees(trees, SPOT)
  green.palms(palms)
  lights(glow)

  /* the wheel turns very slowly */
  const rim = kit()
  for (const s of [-2.2, 2.2]) {
    rim.add(new T.TorusGeometry(wheel.r, 0.36, 8, 90), '#e6bb80', { at: [0, 0, s] }).add(new T.TorusGeometry(wheel.r * 0.93, 0.14, 6, 90), WHITE, { at: [0, 0, s] })
    for (let i = 0; i < 24; i++) rim.box(WHITE, wheel.r * 2, 0.12, 0.12, 0, 0, s, { turn: [0, 0, (i / 24) * Math.PI] })
  }
  rim.add(cyl(1.8, 1.8, 7, 22), '#dba965', { turn: [Math.PI / 2, 0, 0] })
  const shine = `gl_FragColor.rgb += vec3(.26,.15,.06); ${SPOT}`
  const disc = one(rim.done(), matte({}, { shine }))
  disc.position.set(wheel.x, wheel.y, wheel.z)
  const cab = kit().add(cyl(1.5, 1.5, 2.4, 16), WHITE).add(cyl(1.55, 1.55, 1, 16), '#ffcf98', { at: [0, 0.2, 0] })
  const cabs = many(cab.done(), matte({}, { shine }), 24, { mirror: true })
  lights([...Array(96)].map((_, i) => [wheel.x + Math.cos((i / 96) * 6.283) * wheel.r, wheel.y + Math.sin((i / 96) * 6.283) * wheel.r, wheel.z + 2.6, 2.2, '#ffc887', 0.9]))
  return {
    move: (t) => {
      disc.rotation.z = t * 0.025
      for (let i = 0; i < 24; i++) {
        const q = t * 0.025 + (i / 24) * 6.283
        put(cabs, i, wheel.x + Math.cos(q) * wheel.r, wheel.y + Math.sin(q) * wheel.r - 1.5, wheel.z)
      }
      cabs.instanceMatrix.needsUpdate = true
    },
  }
}
