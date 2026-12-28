/* global THREE */
/*
 * Bay Icon: the 3D of the home design "The pearl of the bay" (three.js r128 from the CDN).
 *
 * One pearl is cut into 14 slices. Every point of a slice knows three places: on the pearl, on
 * Sugandha and on Kolatoli. The graphics card moves the points, so the pearl becomes the hotel.
 *   stage 0 pearl · 1 open · 2 Sugandha · 3 Kolatoli · 4 the gold frame of the planned city · 6 pearl again
 * The string of pearls (one pearl = 50 square feet) is a second small scene on the same canvas.
 */
const F = 14 // slices = floors
const J = 220 // points around one floor
const K = 8 // points over the edge of one floor
const R = 1.72 // the pearl
const FLOOR = 0.27
const SLAB = 0.115

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const smooth = (a, b, x) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const mix = (a, b, t) => a + (b - a) * t

/* ---------------- the shapes, seen from above ---------------- */

const SHAPES = {
  // Two soft towers around a hollow, on a wide base
  sugandha: (s, sign, f) => {
    const low = f < 2
    const L = low ? 9.4 : 8.3 - Math.max(0, f - 9) * 0.42
    const x = (s - 0.5) * L + (low ? 0 : Math.max(0, f - 9) * -0.12)
    const bay = Math.exp(-(((s - 0.52) / 0.12) ** 2))
    const wave = 1 + 0.26 * Math.sin(s * 12.5 + 0.9 + f * 0.5) - (low ? -0.1 : 0.62 * bay)
    const depth = (low ? 1.75 : 1.5) * (sign > 0 ? wave : 0.8)
    return [x, 1.35 * (2 * s - 1) ** 2 - 0.45, depth]
  },
  // One long wave
  kolatoli: (s, sign, f) => {
    const L = f < 2 ? 10.8 : 10 - Math.max(0, f - 11) * 0.5
    const x = (s - 0.5) * L
    return [
      x,
      1.2 * Math.sin(s * 6.3 + 0.2 + f * 0.05),
      (f < 2 ? 1.45 : 1.1) * (1 + 0.16 * Math.sin(s * 9 + f * 0.55) * sign),
    ]
  },
}
/** Points of one floor, front edge from left to right, then the back edge from right to left */
const outline = (shape, f, grow = 0) => {
  const at = (th) => {
    const s = (1 - Math.cos(th)) / 2
    const sign = Math.sin(th) >= 0 ? 1 : -1
    const e = Math.abs(Math.sin(th)) ** 0.42
    const c = (q) => SHAPES[shape](clamp(q), sign, f)
    const [x, z, d] = c(s)
    const [x1, z1] = c(s - 0.004)
    const [x2, z2] = c(s + 0.004)
    const l = Math.hypot(x2 - x1, z2 - z1) || 1
    return [x - ((z2 - z1) / l) * d * e * sign, z + ((x2 - x1) / l) * d * e * sign]
  }
  const pts = Array.from({ length: J }, (_, j) => at((j / J) * Math.PI * 2 + 1e-4))
  const nor = pts.map((_, j) => {
    const a = pts[(j + J - 1) % J]
    const b = pts[(j + 1) % J]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1
    return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]
  })
  // the way round is left → right at the front (z+), so "outside" is on the left of the way
  let run = 0
  return pts.map((p, j) => {
    const q = pts[(j + J - 1) % J]
    run += j ? Math.hypot(p[0] - q[0], p[1] - q[1]) : 0
    return {
      x: p[0] + nor[j][0] * grow,
      z: p[1] + nor[j][1] * grow,
      nx: nor[j][0],
      nz: nor[j][1],
      run,
    }
  })
}
const circle = (j) => {
  const th = (j / J) * Math.PI * 2
  return [-Math.cos(th), Math.sin(th)]
}

const build = () => {
  const make = () => ({
    position: [],
    normal: [],
    bPos: [],
    bNor: [],
    cPos: [],
    cNor: [],
    info: [],
    index: [],
  })
  const slabs = make()
  const glass = make()
  const put = (g, a, an, b, bn, c, cn, info) => {
    g.position.push(...a)
    g.normal.push(...an)
    g.bPos.push(...b)
    g.bNor.push(...bn)
    g.cPos.push(...c)
    g.cNor.push(...cn)
    g.info.push(...info)
    return g.position.length / 3 - 1
  }
  const h = (2 * R) / F
  for (let f = 0; f < F; f++) {
    const B = outline('sugandha', f)
    const C = outline('kolatoli', f)
    const y0 = -R + f * h
    const base = f * FLOOR + 0.05
    // the edge
    const first = slabs.position.length / 3
    for (let k = 0; k <= K; k++) {
      const v = k / K
      const y = y0 + v * h
      const r = Math.sqrt(Math.max(0, R * R - y * y))
      const a = (v - 0.5) * Math.PI
      const out = Math.cos(a) * SLAB * 0.5
      const up = Math.sin(a)
      for (let j = 0; j <= J; j++) {
        const q = j % J
        const [cx, cz] = circle(q)
        const hotel = (o) => [
          [o.x + o.nx * out, base + SLAB / 2 + (up * SLAB) / 2, o.z + o.nz * out],
          [o.nx * Math.cos(a), up, o.nz * Math.cos(a)],
        ]
        put(
          slabs,
          [cx * r, y, cz * r],
          [(cx * r) / R, y / R, (cz * r) / R],
          ...hotel(B[q]),
          ...hotel(C[q]),
          [f, v, B[q].run, 0],
        )
      }
    }
    for (let k = 0; k < K; k++)
      for (let j = 0; j < J; j++) {
        const a = first + k * (J + 1) + j
        const b = a + J + 1
        slabs.index.push(a, a + 1, b, a + 1, b + 1, b)
      }
    // top and bottom: strips from the front edge to the back edge
    for (const side of [0, 1]) {
      const y = y0 + side * h
      const r = Math.sqrt(Math.max(0, R * R - y * y))
      const n = [0, side ? 1 : -1, 0]
      const start = slabs.position.length / 3
      for (let j = 0; j < J; j++) {
        const [cx, cz] = circle(j)
        const flat = (o) => [[o.x, base + side * SLAB, o.z], n]
        put(slabs, [cx * r, y, cz * r], n, ...flat(B[j]), ...flat(C[j]), [f, side, 0, 1])
      }
      for (let j = 0; j < J / 2; j++) {
        const [a, b, c, d] = [j, j + 1, (J - j) % J, J - j - 1].map((x) => start + x)
        if (side) slabs.index.push(a, b, c, b, d, c)
        else slabs.index.push(a, c, b, b, c, d)
      }
    }
    // the glass between two floors; in the open pearl it is the light between the slices
    const gB = outline('sugandha', f, -0.17)
    const gC = outline('kolatoli', f, -0.17)
    const ry = y0 + h
    const rr = Math.sqrt(Math.max(0, R * R - ry * ry)) * 0.9
    const g0 = glass.position.length / 3
    for (const v of [0, 1])
      for (let j = 0; j <= J; j++) {
        const q = j % J
        const [cx, cz] = circle(q)
        const y = base + SLAB + v * (FLOOR - SLAB)
        put(
          glass,
          [cx * rr, ry, cz * rr],
          [cx, 0, cz],
          [gB[q].x, y, gB[q].z],
          [gB[q].nx, 0, gB[q].nz],
          [gC[q].x, y, gC[q].z],
          [gC[q].nx, 0, gC[q].nz],
          [f, v, j === J ? gB[J - 1].run : gB[q].run, 0],
        )
      }
    if (f < F - 1)
      for (let j = 0; j < J; j++) {
        const a = g0 + j
        const b = a + J + 1
        glass.index.push(a, a + 1, b, a + 1, b + 1, b)
      }
  }
  return [slabs, glass].map((g) => {
    const geo = new THREE.BufferGeometry()
    for (const k of ['position', 'normal', 'bPos', 'bNor', 'cPos', 'cNor'])
      geo.setAttribute(k, new THREE.Float32BufferAttribute(g[k], 3))
    geo.setAttribute('info', new THREE.Float32BufferAttribute(g.info, 4))
    geo.setIndex(g.index)
    return geo
  })
}

/* ---------------- materials ---------------- */

/** Every shader gets the same light: the sky of the moment and four soft lamps, as in a photo studio */
const LIGHT = `
uniform vec3 uTop, uMid, uLow, uSun; uniform float uPower, uDay, uTime;
const float PI2 = 6.2831853;
vec3 lampDir(int i){ return i == 0 ? vec3(-0.56, 0.56, 0.61) : i == 1 ? vec3(0.86, 0.36, 0.36) : i == 2 ? vec3(0.05, 0.93, -0.36) : vec3(-0.91, 0.12, -0.40); }
vec3 studio(vec3 d, float rough){
  float h = d.y;
  vec3 c = mix(uLow, uMid, smoothstep(0.0, 0.3 + rough * 0.4, h));
  c = mix(c, uTop, smoothstep(0.2, 0.95, h));
  vec3 below = mix(uLow * 0.75, uTop * 0.35, smoothstep(0.0, 0.6, -h));
  c = mix(below, c, smoothstep(-0.03 - rough * 0.5, 0.03 + rough * 0.5, h));
  // the light at the horizon, behind the pearl
  c += uSun * uPower * exp(-abs(h) * mix(9.0, 3.0, rough)) * pow(max(0.0, -d.z * 0.5 + 0.5), mix(6.0, 2.0, rough)) * 0.8;
  float w = 0.012 + rough * 0.42;
  c += vec3(1.0, 0.94, 0.88) * smoothstep(0.93 - w, 0.93 + w, dot(d, lampDir(0))) * mix(3.4, 1.3, rough);
  c += vec3(1.0, 0.82, 0.70) * smoothstep(0.965 - w, 0.965 + w, dot(d, lampDir(1))) * mix(2.2, 0.8, rough);
  c += vec3(0.80, 0.88, 1.0) * smoothstep(0.93 - w, 0.93 + w, dot(d, lampDir(2))) * mix(1.5, 0.7, rough);
  c += vec3(0.72, 0.92, 0.94) * smoothstep(0.95 - w, 0.95 + w, dot(d, lampDir(3))) * mix(1.6, 0.6, rough);
  return c;
}
/** soft light that falls on a dull surface */
vec3 soft(vec3 n){
  vec3 c = mix(uLow * 0.42 + uTop * 0.1, uMid * 0.55 + uTop * 0.25, n.y * 0.5 + 0.5);
  float k = max(0.0, dot(n, lampDir(0)) * 0.72 + 0.28);
  c += vec3(1.0, 0.93, 0.87) * k * k * mix(0.78, 0.62, uDay);
  c += vec3(1.0, 0.70, 0.52) * pow(max(0.0, dot(n, lampDir(1)) * 0.6 + 0.4), 2.0) * 0.22;
  c += uSun * uPower * pow(max(0.0, -n.z * 0.6 + 0.4), 2.0) * 0.3;
  return c;
}
vec4 show(vec3 x){
  x = max(vec3(0.0), x);
  x = (x * (2.2 * x + 0.10)) / (x * (2.0 * x + 0.62) + 0.13);
  return vec4(pow(clamp(x, 0.0, 1.0), vec3(1.0 / 2.2)), 1.0);
}
/** mother-of-pearl: the colour changes with the angle you look from */
vec3 nacre(vec3 n, vec3 v, float shade){
  float f0 = clamp(dot(n, v), 0.0, 1.0);
  float layer = f0 * 1.9 + sin(n.x * 3.1 + n.y * 2.3) * 0.26 + sin(n.y * 6.0 - n.z * 4.0) * 0.09;
  vec3 band = 0.5 + 0.5 * cos(PI2 * (layer + vec3(0.02, 0.36, 0.66)));
  vec3 tone = mix(vec3(1.0, 0.64, 0.62), vec3(0.50, 0.90, 0.88), band.g);
  tone = mix(tone, vec3(0.84, 0.70, 1.0), band.b * 0.5);
  float edge = pow(1.0 - f0, 1.35);
  vec3 base = vec3(0.90, 0.83, 0.80) * mix(vec3(1.0), tone * 1.1, 0.28 + 0.6 * edge);
  vec3 r = reflect(-v, n);
  float fres = 0.06 + 0.94 * pow(1.0 - f0, 4.0);
  // light goes a little way into the pearl: darker to the side, warm where it comes out
  float body = 0.42 + 0.58 * smoothstep(-0.55, 0.8, dot(n, normalize(vec3(-0.45, 0.62, 0.65))));
  vec3 c = base * soft(n) * shade * body * 0.92;
  c += studio(r, 0.75) * tone * (0.13 + 0.42 * edge) * shade;
  c += studio(r, 0.03) * fres * mix(0.5, 1.0, shade) * 1.15;
  c += vec3(1.0, 0.97, 0.93) * pow(max(0.0, dot(r, lampDir(0))), 90.0) * 0.9 * shade;
  return c;
}
vec3 gold(vec3 n, vec3 v){
  vec3 r = reflect(-v, n);
  float f0 = clamp(dot(n, v), 0.0, 1.0);
  vec3 g = mix(vec3(0.86, 0.50, 0.20), vec3(1.0, 0.80, 0.55), pow(1.0 - f0, 5.0));
  return g * (studio(r, 0.28) * 0.85 + soft(n) * 0.35 + 0.03);
}
`
const MOVE = (glass) => `
attribute vec3 bPos; attribute vec3 bNor; attribute vec3 cPos; attribute vec3 cNor; attribute vec4 info;
uniform float uS; uniform float uTime;
varying vec4 vInfo; varying float vOpen, vWire, vHotel; varying vec3 vPlace, vNor;
float ss(float a, float b, float x){ return smoothstep(a, b, x); }
void main(){
  float f = info.x;
  float d = f * 0.022;
  float open = ss(0.12, 0.95, uS) * (1.0 - ss(1.12 + d, 1.5 + d, uS)) + 0.62 * ss(3.15, 3.8, uS);
  float b = ss(1.18 + d, 1.62 + d, uS);
  float c = ss(2.18 + d, 2.62 + d, uS);
  float e = ss(3.12 + d * 0.6, 3.6 + d * 0.6, uS);
  float gap = 0.17 * open;
  float lift = (f - 6.5) * gap ${glass ? '+ info.y * gap' : ''};
  vec3 pearl = position;
  pearl.xz += open * 0.16 * vec2(sin(f * 1.31 + uTime * 0.35), cos(f * 1.9 + uTime * 0.28));
  pearl.y += lift + ${(R + 0.2).toFixed(2)} + open * 1.15 + sin(uTime * 0.7) * 0.035;
  vec3 q = mix(mix(pearl, bPos, b), cPos, c);
  // the floors arrive like a wave
  q.y += (b * (1.0 - b) + c * (1.0 - c)) * 1.4;
  vec3 again = position;
  again.xz += 0.1 * vec2(sin(f * 1.31 + uTime * 0.35), cos(f * 1.9 + uTime * 0.28));
  again.y += lift + ${(R + 1.05).toFixed(2)};
  q = mix(q, again, e);
  vNor = normalize(mix(mix(mix(normal, bNor, b), cNor, c), normal, e) + 1e-5);
  vInfo = info; vOpen = open; vWire = e; vHotel = max(b, c) * (1.0 - e); vPlace = q;
  gl_Position = projectionMatrix * viewMatrix * vec4(q, 1.0);
}`
const PARTS = 'varying vec4 vInfo; varying float vOpen, vWire, vHotel; varying vec3 vPlace, vNor;'
const SLABS = `${LIGHT}${PARTS}
void main(){
  vec3 v = normalize(cameraPosition - vPlace);
  vec3 n = normalize(vNor);
  if (dot(n, v) < 0.0) n = -n;
  // gold on the cut edges of the open pearl, and on the upper lip of every floor
  float lip = mix(smoothstep(0.86, 0.90, vInfo.y) + 1.0 - smoothstep(0.10, 0.14, vInfo.y), smoothstep(0.64, 0.70, vInfo.y), vHotel);
  float isGold = clamp(lip, 0.0, 1.0) * (1.0 - step(0.5, vInfo.w)) * smoothstep(0.02, 0.2, vOpen + vHotel);
  // the planned city: only the gold frame is there
  if (vWire > 0.02 && isGold < 0.5 && vWire > fract(sin(dot(floor(vPlace.xy * 26.0), vec2(12.98, 78.23))) * 43758.5)) discard;
  float shade = mix(1.0, mix(0.42, 1.0, smoothstep(0.0, 0.55, vInfo.y)), vHotel);
  shade *= mix(1.0, 0.3, vHotel * step(0.5, vInfo.w) * step(n.y, -0.5));
  vec3 c = nacre(n, v, shade);
  // light between the slices, and from the rooms under each floor
  float cut = step(0.5, vInfo.w);
  // terraces are gardens
  float garden = cut * vHotel * step(0.5, n.y);
  c = mix(c, soft(n) * vec3(0.10, 0.30, 0.20) * (0.7 + 0.5 * sin(vPlace.x * 19.0) * sin(vPlace.z * 23.0)), garden * 0.9);
  c += vec3(1.0, 0.36, 0.10) * cut * vOpen * (1.0 - vWire) * 0.42;
  c += vec3(1.0, 0.56, 0.26) * (1.0 - smoothstep(0.0, 0.4, vInfo.y)) * (1.0 - cut) * vHotel * (1.0 - uDay) * 0.3;
  c = mix(c, gold(n, v) + vec3(0.9, 0.45, 0.16) * vWire * 0.32, isGold);
  gl_FragColor = show(c);
}`
const GLASS = `${LIGHT}${PARTS}
void main(){
  if (vWire > 0.4) discard;
  vec3 v = normalize(cameraPosition - vPlace);
  vec3 n = normalize(vNor);
  if (dot(n, v) < 0.0) n = -n;
  float f0 = clamp(dot(n, v), 0.0, 1.0);
  float fres = 0.09 + 0.8 * pow(1.0 - f0, 4.0);
  vec3 c = vec3(0.045, 0.036, 0.034) * (1.0 + 3.0 * uDay) + studio(reflect(-v, n), 0.12) * fres * 0.8;
  float cell = vInfo.z / 0.2;
  float room = floor(cell);
  float x = fract(cell);
  float wall = smoothstep(0.0, 0.05, x) * (1.0 - smoothstep(0.95, 1.0, x));
  float luck = fract(sin(dot(vec2(room, vInfo.x), vec2(41.3, 289.1))) * 9173.7);
  float mood = fract(luck * 17.0);
  float awake = step(mix(0.3, 0.55, uDay), luck) * (0.8 + 0.2 * sin(uTime * 0.2 + luck * 60.0));
  // a lamp in the room, a curtain at one side
  vec3 warm = mix(vec3(1.0, 0.36, 0.09), vec3(1.0, 0.62, 0.30), mood);
  float lamp = exp(-pow(abs(x - 0.3 - 0.4 * mood) * 2.2, 2.0)) * (0.35 + 0.65 * smoothstep(1.1, 0.2, abs(vInfo.y - 0.62) * 2.0));
  float curtain = mix(1.0, 0.55 + 0.15 * sin(x * 90.0), step(x, 0.28 * fract(luck * 31.0)));
  c += warm * awake * (0.16 + lamp * 0.95) * curtain * mix(1.0, 0.6, uDay) * vHotel;
  c = mix(vec3(0.30, 0.19, 0.12) * (0.35 + 0.5 * uDay), c, max(wall, 1.0 - vHotel));
  // the light inside the open pearl: bright at the bottom, ember at the top
  vec3 ember = mix(vec3(1.0, 0.42, 0.13), vec3(0.72, 0.17, 0.05), vInfo.y) * (0.85 + 0.2 * sin(uTime * 1.3 + vInfo.x)) * (0.35 + 0.9 * pow(f0, 1.5));
  c = mix(ember, c, vHotel);
  gl_FragColor = show(c);
}`
/** Many balls or a thread in the second scene */
const PLAIN = `varying vec3 vPlace, vNor;
void main(){
  mat4 m = modelMatrix;
  #ifdef USE_INSTANCING
  m = modelMatrix * instanceMatrix;
  #endif
  vec4 q = m * vec4(position, 1.0);
  vPlace = q.xyz; vNor = normalize(mat3(m) * normal);
  gl_Position = projectionMatrix * viewMatrix * q;
}`

export function Pearl(canvas, { small = false, calm = false } = {}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance',
  })
  renderer.autoClear = false
  const trash = []
  const keep = (x) => (trash.push(x), x)
  const uS = { value: 0 }
  const uTime = { value: 0 }

  const linear = (c) => new THREE.Color(c).convertSRGBToLinear()
  const light = () => ({
    uTop: { value: new THREE.Color() },
    uMid: { value: new THREE.Color() },
    uLow: { value: new THREE.Color() },
    uSun: { value: new THREE.Color() },
    uPower: { value: 1 },
    uDay: { value: 0 },
    uTime,
  })
  const shader = (uniforms, vertexShader, fragmentShader, extra) =>
    keep(new THREE.ShaderMaterial({ uniforms, vertexShader, fragmentShader, ...extra }))

  /* ---- scene 1: still water and the pearl ---- */
  const scene = new THREE.Scene()
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 400)
  const [slabGeo, glassGeo] = build().map(keep)
  const sky = light()
  const both = { ...sky, uS }
  const slabs = new THREE.Mesh(
    slabGeo,
    shader(both, MOVE(false), SLABS, { side: THREE.DoubleSide }),
  )
  const glass = new THREE.Mesh(
    glassGeo,
    shader(both, MOVE(true), GLASS, { side: THREE.DoubleSide }),
  )
  slabs.frustumCulled = glass.frustumCulled = false
  scene.add(slabs, glass)

  // The sky. [top, middle, horizon, colour of the light, strength, is it night]
  const PALETTE = [
    ['#08070d', '#1d1622', '#6b4350', '#ffb08c', 0.8, 1],
    ['#120e18', '#43303f', '#c47a5e', '#ffb27c', 1, 1],
    ['#2b2a42', '#8a7690', '#eebba6', '#ffd0a8', 0.75, 0.62],
    ['#08131a', '#213c48', '#8ba6a6', '#ffdcb8', 0.55, 1],
    ['#0d0a13', '#36242f', '#b06a4c', '#ffae7a', 1, 1],
  ].map((r) => [linear(r[0]), linear(r[1]), linear(r[2]), linear(r[3]), r[4], r[5]])
  const uStars = { value: 1 }
  const skyMesh = new THREE.Mesh(
    keep(new THREE.SphereGeometry(180, 48, 32)),
    keep(
      new THREE.ShaderMaterial({
        uniforms: { ...sky, uStars },
        side: THREE.BackSide,
        depthWrite: false,
        vertexShader:
          'varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `
          varying vec3 p; uniform vec3 uTop, uMid, uLow, uSun; uniform float uPower, uDay, uTime, uStars;
          float hash(vec2 v){ return fract(sin(dot(v, vec2(127.1, 311.7))) * 43758.5453); }
          void main(){
            vec3 d = normalize(p);
            float h = abs(d.y);
            float a = atan(d.x, -d.z);
            vec3 c = mix(uLow, uMid, smoothstep(0.0, 0.17, h));
            c = mix(c, uTop, smoothstep(0.12, 0.62, h));
            float glow = exp(-a * a * 2.2) * exp(-h * 7.0);
            c += uSun * glow * 0.55 * uPower;
            // the hills behind the coast, far away in the mist
            for (int i = 0; i < 2; i++) {
              float k = float(i);
              float w = a * (3.0 + k * 1.7) + k * 2.4;
              float top = 0.024 + 0.011 * sin(w * 2.1 + 0.7) + 0.007 * sin(w * 4.7 + 1.9) + 0.003 * sin(w * 11.3) + 0.0012 * sin(w * 29.0);
              top *= smoothstep(0.1, 0.75, abs(a + 0.1)) * (1.0 - 0.3 * k);
              float in_ = 1.0 - smoothstep(top - 0.0015, top + 0.0015, h);
              c = mix(c, mix(uMid, uTop, 0.35 + 0.3 * k) * mix(0.62, 0.9, uDay), in_ * (0.42 + 0.3 * k));
            }
            // stars
            vec2 g = vec2(a * 60.0, d.y * 70.0);
            float star = step(0.985, hash(floor(g))) * smoothstep(0.35, 0.0, length(fract(g) - 0.5));
            c += uStars * star * (1.0 - uDay) * smoothstep(0.14, 0.45, h) * 0.55 * (0.6 + 0.4 * sin(uTime + hash(floor(g)) * 40.0));
                        gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0 / 2.2)) + (hash(gl_FragCoord.xy) - 0.5) / 160.0, 1.0);
          }`,
      }),
    ),
  )
  scene.add(skyMesh)

  // The water shows a mirrored picture of the scene, bent by small waves
  const mirror = keep(new THREE.WebGLRenderTarget(4, 4))
  const eye = new THREE.PerspectiveCamera()
  const water = {
    tMirror: { value: mirror.texture },
    uSize: { value: new THREE.Vector2(1, 1) },
    uDeep: { value: new THREE.Color() },
    uLow: sky.uLow,
    uRing: { value: 1 },
    uTime,
  }
  const waterMesh = new THREE.Mesh(
    keep(new THREE.CircleGeometry(170, 64)),
    keep(
      new THREE.ShaderMaterial({
        uniforms: water,
        vertexShader:
          'varying vec3 w; void main(){ vec4 q = modelMatrix * vec4(position, 1.0); w = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }',
        fragmentShader: `
          varying vec3 w; uniform sampler2D tMirror; uniform vec2 uSize; uniform vec3 uDeep, uLow; uniform float uTime, uRing;
          void main(){
            vec3 v = cameraPosition - w;
            float far = length(v);
            float face = clamp(normalize(v).y, 0.0, 1.0);
            vec2 q = w.xz;
            vec2 n = vec2(0.0);
            n += vec2(0.9, 0.5) * cos(dot(q, vec2(1.9, 0.9)) + uTime * 0.7) * 0.5;
            n += vec2(-0.5, 0.9) * cos(dot(q, vec2(-1.3, 2.7)) + uTime * 0.9) * 0.45;
            n += vec2(0.7, -0.7) * cos(dot(q, vec2(3.9, -4.3)) - uTime * 1.3) * 0.28;
            n += vec2(-0.3, 0.9) * cos(dot(q, vec2(-1.7, 8.3)) + uTime * 1.7) * 0.2;
            // rings that run out from under the pearl
            float r = length(q);
            n += uRing * normalize(q + 1e-4) * sin(r * 5.0 - uTime * 1.9) * exp(-abs(r - 2.6) * 0.42) * 0.9;
            n *= 1.0 / (1.0 + far * 0.055);
            vec2 uv = gl_FragCoord.xy / uSize;
            uv.x = 1.0 - uv.x;
            uv += n * vec2(0.011, 0.024);
            vec3 m = pow(texture2D(tMirror, clamp(uv, 0.002, 0.998)).rgb, vec3(2.2));
            float shine = mix(0.94, 0.4, smoothstep(0.02, 0.5, face));
            vec3 c = mix(uDeep, m, shine);
            c = mix(c, uLow, smoothstep(60.0, 165.0, far) * 0.8);
            gl_FragColor = vec4(pow(max(c, 0.0), vec3(1.0 / 2.2)), 1.0);
          }`,
      }),
    ),
  )
  waterMesh.rotation.x = -Math.PI / 2
  scene.add(waterMesh)

  // Gold dust when the pearl opens
  const DUST = small ? 90 : 190
  const dustGeo = keep(new THREE.BufferGeometry())
  const seeds = Array.from({ length: DUST }, (_, i) =>
    [Math.sin(i * 12.9) * 43758.5, Math.sin(i * 78.2) * 12543.1, Math.sin(i * 37.7) * 9341.7].map(
      (x) => x - Math.floor(x),
    ),
  )
  dustGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(
      seeds.flatMap(([a, b, c]) => [
        Math.cos(a * 6.283) * (1.6 + c * 4),
        b * 5,
        Math.sin(a * 6.283) * (1.6 + c * 4),
      ]),
      3,
    ),
  )
  dustGeo.setAttribute(
    'seed',
    new THREE.Float32BufferAttribute(
      seeds.map((s) => s[2]),
      1,
    ),
  )
  const uDust = { value: 0 }
  const uPixel = { value: 1 }
  const dust = new THREE.Points(
    dustGeo,
    keep(
      new THREE.ShaderMaterial({
        uniforms: { uTime, uDust, uPixel },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: `attribute float seed; uniform float uTime, uPixel; varying float vS;
          void main(){ vec3 q = position; q.y = mod(q.y + uTime * (0.1 + seed * 0.16), 5.2) + 0.1; float t = uTime * 0.08 * (seed - 0.5); q.xz = mat2(cos(t), -sin(t), sin(t), cos(t)) * q.xz;
          vS = seed; vec4 m = modelViewMatrix * vec4(q, 1.0); gl_PointSize = uPixel * (14.0 + seed * 34.0) / -m.z; gl_Position = projectionMatrix * m; }`,
        fragmentShader: `uniform float uDust, uTime; varying float vS; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(vec3(1.0, 0.72, 0.42) * a * a * uDust * (0.5 + 0.5 * sin(uTime * 1.4 + vS * 50.0)), 1.0); }`,
      }),
    ),
  )
  scene.add(dust)

  /* ---- where the camera stands at every stage: place, look at, move the picture (part of the screen) ---- */
  const wide = [
    { p: [0, 1.25, 11.2], l: [0, 1.95, 0], x: 0.215, y: 0 },
    { p: [2.6, 3.1, 12.4], l: [0, 3, 0], x: 0.2, y: 0 },
    { p: [-7, 4.7, 17.6], l: [0, 1.75, 0], x: 0.205, y: 0.02 },
    { p: [8.6, 6.4, 20], l: [0, 1.7, 0], x: 0.2, y: 0.02 },
    { p: [0.6, 1.5, 12.6], l: [0, 2.7, 0], x: 0.2, y: 0 },
  ]
  const tall = [
    { p: [0, 1.35, 16.4], l: [0, 2.15, 0], x: 0, y: 0.03 },
    { p: [3.1, 3.4, 23.5], l: [0, 3, 0], x: 0, y: 0.05 },
    { p: [-13.5, 9, 34], l: [0, 1.9, 0], x: 0, y: 0.13 },
    { p: [15.5, 11.5, 38.5], l: [0, 1.9, 0], x: 0, y: 0.13 },
    { p: [0.6, 1.8, 19], l: [0, 2.8, 0], x: 0, y: 0.13 },
  ]

  /* ---- scene 2: the string, one pearl = 50 square feet ---- */
  const MAX = 100
  const jewel = new THREE.Scene()
  const cam2 = new THREE.PerspectiveCamera(24, 1, 0.1, 100)
  cam2.position.set(0, 0, 24)
  const string = new THREE.Group()
  jewel.add(string)
  const ball = keep(new THREE.SphereGeometry(1, small ? 24 : 40, small ? 16 : 28))
  const lamp2 = light()
  lamp2.uTop.value = linear('#1b1620')
  lamp2.uMid.value = linear('#5a4048')
  lamp2.uLow.value = linear('#b9806a')
  lamp2.uSun.value = linear('#ffb98c')
  lamp2.uPower.value = 0.5
  lamp2.uDay.value = 0.2
  const head = `${LIGHT}varying vec3 vPlace, vNor; void main(){ vec3 v = normalize(cameraPosition - vPlace); vec3 n = normalize(vNor); gl_FragColor = show(`
  const goldMat = shader(lamp2, PLAIN, head + 'gold(n, v)); }')
  const pearls = new THREE.InstancedMesh(
    ball,
    shader(lamp2, PLAIN, head + 'nacre(n, v, 0.92)); }'),
    MAX,
  )
  const beads = new THREE.InstancedMesh(ball, goldMat, MAX)
  pearls.frustumCulled = beads.frustumCulled = false
  string.add(pearls, beads)
  let thread = null
  let places = []
  let radius = []
  const grown = new Float32Array(MAX)
  const pace = new Float32Array(MAX)
  let unit = 0.2
  const m4 = new THREE.Matrix4()

  let W = 1
  let H = 1
  const isTall = () => W / H < 0.86
  const size = () => {
    W = canvas.clientWidth || 1
    H = canvas.clientHeight || 1
    const px = Math.min(window.devicePixelRatio || 1, small ? 1.75 : 2)
    renderer.setPixelRatio(px)
    renderer.setSize(W, H, false)
    uPixel.value = px
    const part = small ? 0.5 : 0.6
    mirror.setSize(Math.round(W * px * part), Math.round(H * px * part))
    water.uSize.value.set(W * px, H * px)
    cam.aspect = cam2.aspect = W / H
    cam2.updateProjectionMatrix()
    // the string hangs from the top of the screen around the words
    const h = 2 * 24 * Math.tan((12 * Math.PI) / 180)
    const w = h * cam2.aspect
    const half = isTall() ? w * 0.43 : Math.min(w * 0.37, h * 0.74)
    const low = isTall() ? h * 0.14 : -h * 0.398
    const top = h * 0.56
    const at = (s) => {
      // half an ellipse with straight upper ends, s from -1 to 1
      const a = s * Math.PI * 0.5
      const k = Math.abs(Math.sin(a)) ** 0.92 * Math.sign(s)
      return new THREE.Vector3(half * k, top + (low - top) * Math.cos(a) ** 0.72, Math.cos(a) * 0.9)
    }
    const line = new THREE.CatmullRomCurve3(Array.from({ length: 81 }, (_, i) => at(i / 40 - 1)))
    line.arcLengthDivisions = 600
    const long = line.getLength()
    // pearl 0 hangs in the middle, the next ones go left and right and get smaller, as on a real string
    const big = (k) => mix(2.1, 0.62, (k / 50) ** 0.62)
    let sum = big(0)
    for (let k = 1; k <= 50; k++) sum += 2 * big(k)
    unit = (long * 0.995) / sum / 2
    radius = []
    places = []
    const side = [0.5, 0.5]
    for (let i = 0; i < MAX; i++) {
      const k = Math.ceil(i / 2)
      const r = big(k) * unit
      const d = i % 2 ? 1 : 0
      if (i) side[d] += ((d ? 1 : -1) * (big(k - 1) * unit + r)) / long
      radius[i] = r
      places[i] = line.getPointAt(clamp(side[d]))
    }
    if (thread) {
      string.remove(thread)
      thread.geometry.dispose()
    }
    thread = new THREE.Mesh(new THREE.TubeGeometry(line, 260, 0.014, 6), goldMat)
    string.add(thread)
  }

  let mx = 0
  let my = 0
  let px = 0
  let py = 0
  const col = new THREE.Color()
  const look = new THREE.Vector3()
  const up = new THREE.Vector3()

  const drawPearl = (t, S) => {
    const s = S >= 5.5 ? 0 : clamp(S, 0, 4)
    uS.value = s
    const i = Math.min(3, Math.floor(s))
    const u = smooth(0, 1, s - i)
    const list = isTall() ? tall : wide
    const [a, b] = [list[i], list[i + 1]]
    const v = (k) => [0, 1, 2].map((n) => mix(a[k][n], b[k][n], u))
    const p = v('p')
    look.set(...v('l'))
    const drift = calm ? 0 : Math.sin(t * 0.09) * 0.5
    cam.position.set(
      p[0] + px * 0.7 + drift,
      Math.max(0.5, p[1] - py * 0.35),
      p[2] + (S >= 5.5 && !isTall() ? 2.4 : 0),
    )
    // at the end of the page the pearl lies in the middle, further away
    const end = S >= 5.5
    const ox = end ? (isTall() ? 0 : -0.24) : mix(a.x, b.x, u)
    const oy = end ? (isTall() ? 0.1 : -0.225) : mix(a.y, b.y, u)
    cam.setViewOffset(W, H, -ox * W, oy * H, W, H)
    cam.lookAt(look)
    cam.updateMatrixWorld()

    const [c, d] = [PALETTE[i], PALETTE[i + 1]]
    sky.uTop.value.copy(c[0]).lerp(d[0], u)
    sky.uMid.value.copy(c[1]).lerp(d[1], u)
    sky.uLow.value.copy(c[2]).lerp(d[2], u)
    sky.uSun.value.copy(c[3]).lerp(d[3], u)
    sky.uPower.value = mix(c[4], d[4], u)
    const night = mix(c[5], d[5], u)
    sky.uDay.value = 1 - night
    water.uDeep.value
      .copy(sky.uTop.value)
      .lerp(col.set('#0f2226').convertSRGBToLinear(), 0.55)
      .multiplyScalar(mix(0.9, 0.5, night))
    water.uRing.value = 1 - smooth(1.1, 1.7, s) + smooth(3.4, 3.9, s)
    uDust.value = smooth(0.3, 0.9, s) * (1 - smooth(1.2, 1.7, s)) + smooth(3.4, 3.9, s) * 0.9
    dust.visible = uDust.value > 0.01

    // 1. the mirrored picture
    waterMesh.visible = false
    uStars.value = 0
    eye.position.set(cam.position.x, -cam.position.y, cam.position.z)
    up.set(0, -1, 0)
    eye.up.copy(up)
    eye.lookAt(look.x, -look.y, look.z)
    eye.projectionMatrix.copy(cam.projectionMatrix)
    eye.projectionMatrix.elements[8] *= -1
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert()
    eye.updateMatrixWorld()
    renderer.setRenderTarget(mirror)
    renderer.clear()
    renderer.render(scene, eye)
    // 2. the scene
    renderer.setRenderTarget(null)
    waterMesh.visible = true
    uStars.value = 1
    renderer.clear()
    renderer.render(scene, cam)
  }

  const drawString = (t, dt, own, lift) => {
    const want = clamp(Math.round(own), 1, MAX)
    for (let i = 0; i < MAX; i++) {
      const goal = i < want ? 1 : 0
      if (calm) grown[i] = goal
      else {
        // a soft spring; pearls further out come a little later
        const wait = goal && i > 0 && grown[i - 1] < 0.35 ? 0 : goal
        pace[i] += ((wait - grown[i]) * 190 - pace[i] * 17) * dt
        grown[i] = Math.max(0, grown[i] + pace[i] * dt)
      }
      const p = places[i]
      const swing = calm ? 0 : Math.sin(t * 0.8 + p.x * 0.5) * 0.035
      const r = radius[i] * grown[i] * 0.985
      m4.makeScale(r, r, r).setPosition(p.x, p.y + swing, p.z)
      pearls.setMatrixAt(i, m4)
      const g = radius[i] * 0.34 * (1 - Math.min(1, grown[i]))
      m4.makeScale(g, g, g).setPosition(p.x, p.y + swing, p.z)
      beads.setMatrixAt(i, m4)
    }
    pearls.instanceMatrix.needsUpdate = beads.instanceMatrix.needsUpdate = true
    string.position.y = lift
    string.rotation.set(py * 0.03, px * 0.08, calm ? 0 : Math.sin(t * 0.5) * 0.006)
    renderer.setRenderTarget(null)
    renderer.clear()
    renderer.render(jewel, cam2)
  }

  size()
  return {
    size,
    point: (x, y) => ((mx = x), (my = y)),
    /** lift: how far the string is scrolled away, in screens */
    draw({ t, dt, stage, own = 6, lift = 0 }) {
      uTime.value = calm ? 0 : t
      const k = 1 - Math.exp(-dt * 2.5)
      px += (mx - px) * k
      py += (my - py) * k
      if (stage === 5)
        drawString(t, Math.min(dt, 0.033), own, lift * 2 * 24 * Math.tan((12 * Math.PI) / 180))
      else drawPearl(t, stage)
    },
    destroy() {
      thread?.geometry.dispose()
      trash.forEach((x) => x.dispose())
      pearls.dispose()
      beads.dispose()
      renderer.dispose()
      renderer.forceContextLoss()
    },
  }
}
