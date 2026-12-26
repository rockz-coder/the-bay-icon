/*
 * Bay Icon: the living world of the home design "One day at the hotel".
 * The hotel, the beach of Cox's Bazar and everything that moves there: moon boats, umbrellas,
 * people, kites, traffic, sky lanterns. Everything is made here in code; no model files.
 * three.js r128 (global THREE) is loaded by SeaScene.tsx before this runs.
 *
 * 1 unit = 1 metre. +z = the sea (west), -z = the hotel and the hills (east), y = up.
 */
/* global THREE */

/** The colours of the day. sun = [direction 0 east … 180 west, height] in degrees. */
const DAY = [
  { h: 5.4, top: '#3d4a8c', mid: '#b98bb0', low: '#f09a7c', sea: '#3c4f86', glow: '#ff9a5c', sun: [-13, -3], light: 0.12, sky: 0.5, night: 0.75 },
  { h: 6.2, top: '#7fa6dd', mid: '#f3cfc6', low: '#ffbd7a', sea: '#3f6d9e', glow: '#ffd08a', sun: [-13, 6.5], light: 0.95, sky: 0.74, night: 0.22 },
  { h: 9, top: '#3f93e0', mid: '#a5d6f6', low: '#e6f5fb', sea: '#0f7fb0', glow: '#fff1c9', sun: [62, 42], light: 1.12, sky: 0.74, night: 0 },
  { h: 12, top: '#2f8be0', mid: '#93d0f6', low: '#dff4fb', sea: '#0a86b4', glow: '#fff8e2', sun: [112, 62], light: 1.2, sky: 0.72, night: 0 },
  { h: 16, top: '#4f97d6', mid: '#c4def0', low: '#ffe3b0', sea: '#1b77a6', glow: '#ffd98f', sun: [152, 29], light: 1.12, sky: 0.68, night: 0 },
  { h: 17.6, top: '#5a60ae', mid: '#f2957c', low: '#ffb04f', sea: '#3a4a8a', glow: '#ff9d3d', sun: [180, 6.5], light: 0.95, sky: 0.58, night: 0.22 },
  { h: 18.5, top: '#1f2468', mid: '#7a4583', low: '#e8705c', sea: '#242a66', glow: '#ff6d4a', sun: [181, -5], light: 0.2, sky: 0.5, night: 0.85 },
  { h: 20, top: '#0b0f3c', mid: '#1d2257', low: '#3f3f7c', sea: '#0f1540', glow: '#8fa0ff', sun: [181, -14], light: 0.24, sky: 0.44, night: 1 },
  { h: 22.2, top: '#070a2c', mid: '#141a48', low: '#2f3470', sea: '#0b1036', glow: '#aebcff', sun: [181, -30], light: 0.26, sky: 0.42, night: 1 },
]

/** Where the camera stands. yaw 0 = looks at the hotel, 180 = looks at the sea. */
const SHOTS = [
  { p: [-24, 5, 126], yaw: 5, pitch: 7.5, fov: 34, tall: { p: [-2, 6, 190], yaw: 0.5, pitch: 1.5, fov: 40 } }, // sunrise
  { p: [-9, 40, -27], yaw: 180, pitch: -11, fov: 46 }, // the balcony
  { p: [4, 66, 33], yaw: 203, pitch: -90, fov: 44 }, // the beach from above
  { p: [-62, 3.6, 32], yaw: 270, pitch: 12, fov: 46, tall: { yaw: 274, fov: 58 } }, // kites over the beach
  { p: [3, 2.7, 25], yaw: 180, pitch: 5, fov: 40 }, // sunset
  { p: [-32, 3.4, 3.2], yaw: 343, pitch: 17, fov: 50, tall: { p: [-50, 4, 38], yaw: 329, pitch: 25, fov: 58 } }, // blue hour
  { p: [34, 7, 26], yaw: 373, pitch: 17, fov: 46, tall: { p: [48, 6, 50], yaw: 386, pitch: 21, fov: 58 } }, // the hotel, close
  { p: [-190, 92, 96], yaw: 307, pitch: -17, fov: 42, tall: { yaw: 304, fov: 50 } }, // the coast at night
  { p: [-26, 6, 150], yaw: 365, pitch: 9, fov: 36, tall: { p: [-2, 6, 196], yaw: 360, pitch: 11, fov: 44 } }, // lanterns
]
/** The balcony turns to what the room looks at */
const BALCONY = {
  sea: { p: [-9, 40, -27], yaw: 180, pitch: -11 },
  'partial-sea': { p: [27, 37, -36], yaw: 236, pitch: -10 },
  hill: { p: [-9, 40, -66], yaw: 0, pitch: 1 },
  city: { p: [-26, 36, -48], yaw: 72, pitch: -4 },
}

const GROUND = 1.7
/** Height of the beach; the same line is in the shader below */
const wobble = (x) => 3 * Math.sin(x * 0.021) + 1.5 * Math.sin(x * 0.057)
const beachY = (x, z) => GROUND - Math.max(0, z + wobble(x) - 8) * 0.0514

const NOISE = /* glsl */ `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+7.1; a*=.5; } return v; }
float beachY(vec2 p){ return ${GROUND.toFixed(2)} - max(0., p.y + 3.*sin(p.x*.021) + 1.5*sin(p.x*.057) - 8.)*.0514; }
`
const SKY = /* glsl */ `
uniform vec3 uTop, uMid, uLow, uGlow, uSun, uMoon; uniform float uTime, uNight, uFog, uClip, uSunK;
vec3 skyBase(vec3 d){
  float y = max(d.y, 0.);
  vec2 a = normalize(d.xz + 1e-5), b = normalize(uSun.xz + 1e-5);
  float side = .5 + .5*dot(a, b);
  vec3 low = mix(mix(uMid, uTop, .25), uLow, .3 + .7*side*side);
  vec3 c = mix(low, uMid, smoothstep(0., .2, y));
  c = mix(c, uTop, smoothstep(.08, .6, y));
  float s = max(dot(d, uSun), 0.);
  return mix(c, uGlow, clamp(pow(s, 9.)*.34 + pow(s, 60.)*.5, 0., 1.)*uSunK);
}
vec3 far(vec3 c, vec3 w, vec3 eye){
  vec3 v = w - eye; float l = length(v);
  float f = 1. - exp(-pow(l*uFog, 1.5));
  return mix(c, skyBase(normalize(vec3(v.x, max(v.y, 0.)*.6, v.z))), f);
}
`

export const World = (canvas, { small = false, calm = false } = {}) => {
  const T = THREE
  const rad = Math.PI / 180
  const lin = (hex) => new T.Color(hex).convertSRGBToLinear()
  const raw = (hex) => new T.Color(hex)
  const mix = (a, b, t) => a + (b - a) * t
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const step = (a, b, x) => {
    const t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)
  }
  let seed = 7
  const rnd = (a = 1, b) => {
    seed = (seed * 16807) % 2147483647
    const v = seed / 2147483647
    return b === undefined ? v * a : a + v * (b - a)
  }
  const pick = (list) => list[Math.floor(rnd(list.length))]

  const renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' })
  renderer.outputEncoding = T.sRGBEncoding
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(40, 1, 0.5, 2600)
  camera.rotation.order = 'YXZ'
  camera.layers.enable(1)

  const U = {
    uTop: { value: raw('#fff') }, uMid: { value: raw('#fff') }, uLow: { value: raw('#fff') },
    uGlow: { value: raw('#fff') }, uSea: { value: raw('#fff') },
    uSun: { value: new T.Vector3(0, 1, 0) }, uSunK: { value: 1 },
    uMoon: { value: new T.Vector3(-0.17, 0.37, -1) },
    uTime: { value: 0 }, uNight: { value: 0 }, uFog: { value: 0.0011 }, uClip: { value: 0 },
    uOpen: { value: 1 }, uShut: { value: 0 },
  }

  /* ---------- light ---------- */
  const hemi = new T.HemisphereLight(0xffffff, 0xffffff, 0.7)
  const sun = new T.DirectionalLight(0xffffff, 1)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  Object.assign(sun.shadow.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 10, far: 420 })
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.2
  scene.add(hemi, sun, sun.target)

  /* ---------- materials: every one gets the air of the hour ---------- */
  /** head = extra lines at the top of the vertex shader, move = change `transformed` */
  const matte = (o = {}, { head = '', move = '', tint = '', paint = '', vary = '', shine = '' } = {}) => {
    const m = new T.MeshStandardMaterial({ roughness: 0.92, vertexColors: true, ...o })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U)
      s.vertexShader = s.vertexShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uTime, uOpen, uShut, uNight;\n${vary}\n${head}`)
        .replace('#include <color_vertex>', tint || '#include <color_vertex>')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\n${move}`)
        .replace(
          '#include <project_vertex>',
          `#include <project_vertex>
          vec4 w4 = vec4(transformed, 1.);
          #ifdef USE_INSTANCING
            w4 = instanceMatrix * w4;
          #endif
          vW = (modelMatrix * w4).xyz;`,
        )
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vW; ${vary}\n${NOISE}${SKY}`)
        .replace('#include <clipping_planes_fragment>', 'if(uClip > .5 && vW.y < -.05) discard;')
        .replace('#include <color_fragment>', `#include <color_fragment>\n${paint}`)
        .replace('#include <dithering_fragment>', `${shine} gl_FragColor.rgb = far(gl_FragColor.rgb, vW, cameraPosition);`)
    }
    m.customProgramCacheKey = () => head + move + tint + paint + shine
    return m
  }
  const plain = matte()

  /* ---------- small geometry kit: many coloured pieces become one mesh ---------- */
  const kit = () => {
    const pos = []
    const nor = []
    const col = []
    const tag = []
    const api = {
      add: (g, color, { at = [0, 0, 0], turn = [0, 0, 0], size = [1, 1, 1], part = 0 } = {}) => {
        const n = g.index ? g.toNonIndexed() : g.clone()
        const o = new T.Object3D()
        o.position.set(...at)
        o.rotation.set(...turn)
        o.scale.set(...size)
        o.updateMatrix()
        n.applyMatrix4(o.matrix)
        const c = lin(color)
        for (let i = 0; i < n.attributes.position.count; i++) {
          pos.push(n.attributes.position.getX(i), n.attributes.position.getY(i), n.attributes.position.getZ(i))
          nor.push(n.attributes.normal.getX(i), n.attributes.normal.getY(i), n.attributes.normal.getZ(i))
          col.push(c.r, c.g, c.b)
          tag.push(part)
        }
        return api
      },
      box: (color, w, h, d, x = 0, y = 0, z = 0, more) => api.add(BOX, color, { at: [x, y, z], size: [w, h, d], ...more }),
      done: () => {
        const g = new T.BufferGeometry()
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
        g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3))
        g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
        g.setAttribute('aPart', new T.Float32BufferAttribute(tag, 1))
        return g
      },
    }
    return api
  }
  const BOX = new T.BoxGeometry(1, 1, 1)
  const BALL = new T.IcosahedronGeometry(1, 1)
  const cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n)

  const o3 = new T.Object3D()
  /** Many copies; each may have a colour and a random phase */
  const many = (g, m, n, { shadow = true, mirror = false, colors } = {}) => {
    const mesh = new T.InstancedMesh(g, m, n)
    mesh.frustumCulled = false
    mesh.castShadow = shadow
    mesh.receiveShadow = shadow
    if (mirror) mesh.layers.set(1)
    const phase = new Float32Array(n).map(() => rnd(100))
    g.setAttribute('aPhase', new T.InstancedBufferAttribute(phase, 1))
    if (colors) for (let i = 0; i < n; i++) mesh.setColorAt(i, lin(colors(i)))
    scene.add(mesh)
    return mesh
  }
  const put = (mesh, i, x, y, z, turn = 0, s = 1, tiltX = 0, tiltZ = 0) => {
    o3.position.set(x, y, z)
    o3.rotation.set(tiltX, turn, tiltZ)
    if (typeof s === 'number') o3.scale.setScalar(Math.max(s, 0.0001))
    else o3.scale.set(...s)
    o3.updateMatrix()
    mesh.setMatrixAt(i, o3.matrix)
  }
  const one = (g, m = plain, { shadow = true, mirror = true } = {}) => {
    const mesh = new T.Mesh(g, m)
    mesh.castShadow = mesh.receiveShadow = shadow
    if (mirror) mesh.layers.set(1)
    scene.add(mesh)
    return mesh
  }
  const shader = (o, uniforms = {}) =>
    new T.ShaderMaterial({ ...o, uniforms: { ...U, ...uniforms } })

  /* ---------- sky ---------- */
  const dome = new T.Mesh(
    new T.SphereGeometry(2000, 32, 20),
    shader({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vD; ${NOISE}${SKY}
      void main(){
        vec3 d = normalize(vD);
        vec3 c = skyBase(d);
        // clouds: thin layers that move and take the light of the sun
        float up = max(d.y, .015);
        vec2 q = d.xz/(up + .11);
        float n = fbm(q*1.15 + vec2(uTime*.012, uTime*.004));
        float m = fbm(q*3.1 + n*1.4 - vec2(uTime*.018, 0.));
        float cl = smoothstep(.5, .86, n*.72 + m*.36)*smoothstep(.02, .2, d.y);
        float s = max(dot(d, uSun), 0.);
        vec3 lit = mix(mix(vec3(1.), uMid, .35), uGlow, .25 + .6*pow(s, 3.));
        lit = mix(lit, uMid*1.25 + .02, uNight*.92);
        c = mix(c, lit, cl*mix(.82, .4, uNight));
        // sun
        c = mix(c, vec3(1., .97, .86), smoothstep(.99955, .99985, s)*uSunK);
        // stars
        vec2 g = d.xz/(d.y + .45)*95.; vec2 id = floor(g);
        float r = hash(id); vec2 f = fract(g) - .5 - (vec2(hash(id + 3.1), hash(id + 7.7)) - .5)*.7;
        float tw = .55 + .45*sin(uTime*(1. + r*3.) + r*60.);
        c += vec3(.9, .94, 1.)*step(.93, r)*smoothstep(.09, .0, length(f))*tw*smoothstep(.55, 1., uNight)*smoothstep(.04, .3, d.y)*(1. - cl);
        // moon
        vec3 md = normalize(uMoon);
        float mo = dot(d, md);
        vec2 mp = vec2(dot(d, normalize(cross(md, vec3(0,1,0)))), d.y - md.y)/.03;
        float full = smoothstep(1.04, .96, length(mp)), cut = smoothstep(1.02, .94, length(mp - vec2(-.42, .24)));
        c += vec3(1., .96, .84)*clamp(full - cut, 0., 1.)*smoothstep(.92, 1., uNight);
        c += vec3(.42, .5, .9)*pow(max(mo, 0.), 120.)*.4*smoothstep(.92, 1., uNight);
        gl_FragColor = vec4(c, 1.);
      }`,
    }),
  )
  dome.renderOrder = -10
  dome.frustumCulled = false
  dome.layers.set(1)
  scene.add(dome)

  /* ---------- hills, town, ground ---------- */
  {
    const g = new T.PlaneGeometry(2600, 520, 130, 26)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    const c = new Float32Array(p.count * 3)
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i)
      const z = p.getZ(i)
      const t = clamp((250 - z) / 330)
      const h =
        (46 + 30 * Math.sin(x * 0.0061 + 1) + 22 * Math.sin(x * 0.0147) + 11 * Math.sin(x * 0.041 + z * 0.02) + rnd(9)) *
        t * t * (3 - 2 * t)
      p.setY(i, h)
      const k = lin(pick(['#3f7d4c', '#4b8a52', '#5b9458', '#37704a']))
      c.set([k.r, k.g, k.b], i * 3)
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3))
    g.computeVertexNormals()
    const hills = one(g, plain, { shadow: false })
    hills.position.set(0, 1, -470)
  }
  {
    const k = kit()
    k.box('#8fae72', 2600, 1, 480, 0, GROUND - 0.56, -234)
    k.box('#d9cdb4', 2600, 0.24, 3.2, 0, GROUND, 4.4) // pavement on the beach side
    k.box('#d9cdb4', 2600, 0.24, 3, 0, GROUND, -10.7)
    k.box('#5b5f72', 2600, 0.12, 12.4, 0, GROUND, -3.3)
    for (let x = -600; x < 600; x += 8) k.box('#f5efdd', 3.4, 0.02, 0.22, x, GROUND + 0.075, -3.3)
    k.box('#f3eee0', 2600, 0.02, 0.18, 0, GROUND + 0.075, 2.3)
    k.box('#f3eee0', 2600, 0.02, 0.18, 0, GROUND + 0.075, -8.9)
    one(k.done())
    // the town behind the hotel
    const t = kit()
    for (let i = 0; i < 150; i++) {
      const x = rnd(-560, 560)
      const z = rnd(-240, -92)
      if (Math.abs(x) < 34 && z > -120) continue
      const h = rnd(6, 24)
      const w = rnd(10, 20)
      const wall = pick(['#f3e6d2', '#e8d3bd', '#dfe6ea', '#f0d6c4', '#cfdbd9', '#f7efe2'])
      t.box(wall, w, h, w * rnd(0.7, 1.1), x, GROUND + h / 2, z)
      for (let y = 3; y < h - 1; y += 3.2) t.box('#7d8aa0', w * 0.86, 1.3, 0.2, x, GROUND + y, z + w * 0.56, { part: 1 })
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const x = s * (62 + i * 38 + rnd(8))
        const h = s < 0 && i < 3 ? rnd(8, 12) : rnd(12, 34) // low ones where the words of the first screen are
        const w = rnd(17, 26)
        t.box(pick(['#f5e8d6', '#e6ecef', '#f1d9c6', '#e4d6ea']), w, h, 18, x, GROUND + h / 2, -42 - rnd(12))
        for (let y = 3.4; y < h - 1; y += 3.4) {
          t.box('#7185a3', w * 0.9, 1.5, 0.3, x, GROUND + y, -32.9, { part: 1 })
          t.box('#fffaf0', w * 0.98, 0.3, 1.4, x, GROUND + y - 1, -32.4)
        }
      }
    one(t.done(), matte({}, {
      head: 'attribute float aPart;', vary: 'varying float vP;', move: 'vP = aPart;',
      shine: `vec2 cell = floor(vec2(vW.x*.42 + vW.z*.3, vW.y*.31)); float room = hash(cell);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(1.,.72,.36), vec3(1.,.90,.66), hash(cell + 9.)), step(.5, vP)*step(.42, room)*smoothstep(.45, 1., uNight)*step(.12, fract(vW.x*.42 + vW.z*.3)));`,
    }))
  }

  /* ---------- the beach ---------- */
  const beach = (() => {
    const g = new T.PlaneGeometry(1800, 130, 180, 40)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      const z = p.getZ(i) + 71
      p.setZ(i, z)
      p.setY(i, beachY(p.getX(i), z))
    }
    g.computeVertexNormals()
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3))
    return one(
      g,
      matte({}, {
        paint: `
        float grain = noise(vW.xz*1.7)*.5 + noise(vW.xz*.21)*.5;
        float line = sin(vW.z*1.1 + noise(vW.xz*.32)*7.)*.5 + .5;
        vec3 sand = mix(vec3(.80,.62,.38), vec3(.93,.78,.55), grain*.8 + line*.14);
        // footprints
        vec2 fp = vW.xz*vec2(1.5,1.1); vec2 fi = floor(fp);
        float st = step(.84, hash(fi))*smoothstep(.2,.08,length((fract(fp)-.5)*vec2(1.,.6)));
        sand *= 1. - st*.16;
        float wet = smoothstep(.62, .1, vW.y + (noise(vec2(vW.x*.09, 3.))-.5)*.3);
        diffuseColor.rgb = mix(sand, sand*vec3(.50,.47,.50), wet);`,
      }),
    )
  })()
  beach.castShadow = false

  /* ---------- the sea ---------- */
  const mirror = new T.WebGLRenderTarget(8, 8, { encoding: T.sRGBEncoding })
  const mirrorCam = new T.PerspectiveCamera()
  mirrorCam.layers.set(1)
  const SEA = {
    uMirror: { value: mirror.texture },
    uMat: { value: new T.Matrix4() },
    uUse: { value: 1 },
  }
  const sea = new T.Mesh(
    new T.PlaneGeometry(4200, 1900),
    shader(
      {
        transparent: true,
        vertexShader: `uniform mat4 uMat; varying vec3 vW; varying vec4 vM;
          void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vM = uMat*w; gl_Position = projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `varying vec3 vW; varying vec4 vM; uniform vec3 uSea; uniform sampler2D uMirror; uniform float uUse;
        ${NOISE}${SKY}
        float swell(vec2 p){ float t = uTime;
          return noise(p*.16 + vec2(t*.22, t*.35))*1.1 + noise(p*.42 - vec2(t*.3, -t*.42))*.55 + noise(p*1.25 + vec2(-t*.6, t*.8))*.24; }
        void main(){
          vec3 v = cameraPosition - vW; float l = length(v); v /= l;
          vec2 p = vW.xz;
          float e = .12 + l*.004;
          float h = swell(p);
          float calmFar = 1./(1. + l*.006);
          vec2 g = vec2(swell(p + vec2(e,0.)) - h, swell(p + vec2(0.,e)) - h)/e;
          vec3 n = normalize(vec3(-g.x*.30*calmFar, 1., -g.y*.30*calmFar));
          float depth = vW.y - beachY(p);
          // body: sand → turquoise → blue
          float day = 1. - uNight;
          vec3 shallow = mix(uSea*1.5 + .03, vec3(.36,.83,.80), day*.8);
          vec3 body = mix(shallow, uSea, smoothstep(.15, 4.2, depth));
          body = mix(body, body*1.22, h*.35);
          body *= mix(1., .9 + .2*skyBase(vec3(0.,1.,0.)).b, .5);
          // mirror
          float fr = .03 + .97*pow(1. - max(dot(n, v), 0.), 4.2);
          vec3 r = reflect(-v, n); r.y = abs(r.y);
          vec3 sky = skyBase(normalize(r));
          vec2 uv = vM.xy/vM.w*.5 + .5 + n.xz*vec2(.16,.34)*(.35 + .65*calmFar);
          vec3 mir = mix(sky, texture2D(uMirror, clamp(uv, .002, .998)).rgb, uUse*.92);
          vec3 c = mix(body, mir, clamp(fr*1.1, 0., .92));
          // sparkle
          vec3 n2 = normalize(vec3(-g.x*.8, 1., -g.y*.8));
          float sp = pow(max(dot(reflect(-v, n2), uSun), 0.), 180.);
          float path = pow(max(dot(normalize(vec3(r.x, r.y*.35, r.z)), normalize(vec3(uSun.x, uSun.y*.35, uSun.z))), 0.), 60.);
          float gl = smoothstep(.62, .9, noise(p*2.3 + uTime*vec2(1.1,.7))*.6 + h*.32);
          c += uGlow*(sp*1.6 + path*gl*1.1)*uSunK;
          vec3 md = normalize(uMoon);
          c += vec3(.8,.84,1.)*pow(max(dot(reflect(-v, n2), md), 0.), 90.)*.5*smoothstep(.75,1.,uNight);
          // waves that roll to the beach
          float along = noise(vec2(p.x*.035, uTime*.05))*9. + noise(vec2(p.x*.15, 4.))*2.2;
          float wave = fract((p.y + along)*.052 + uTime*.085);
          float zone = smoothstep(5.2, 1.6, depth)*smoothstep(.02, .2, depth);
          float crest = smoothstep(.80, .97, wave)*smoothstep(1., .985, wave);
          float trail = smoothstep(.25, .97, wave)*step(wave, .985);
          float lace = smoothstep(.42, .72, noise(p*vec2(1.1,1.7) + uTime*.25)*.6 + noise(p*3.3 - uTime*.3)*.4);
          float foam = zone*(crest*(.55 + .45*lace) + trail*lace*.42*smoothstep(3.4,.8,depth));
          // the edge on the sand
          float edge = smoothstep(.30, .02, depth)*(.45 + .55*lace);
          foam = clamp(foam + edge, 0., 1.);
          vec3 white = mix(vec3(1.), uLow*.6 + uMid*.35, uNight*.8);
          white = mix(white, uGlow, .18*(1.-uNight));
          c = mix(c, white, foam*.92);
          float a = mix(smoothstep(.0, .9, depth)*.9 + .06, 1., max(foam, smoothstep(.7, 2.4, depth)));
          a *= smoothstep(-.01, .03, depth);
          gl_FragColor = vec4(far(c, vW, cameraPosition), a);
        }`,
      },
      SEA,
    ),
  )
  sea.rotation.x = -Math.PI / 2
  sea.position.z = 950 + 22
  sea.renderOrder = 2
  scene.add(sea)

  /* ---------- the hotel ---------- */
  const STONE = '#d8bfa9'
  const FRAME = '#b8978a'
  const HOTEL = { z: -46 }
  const front = (w, d, bulge, round) => (x) => {
    const u = (2 * x) / w
    let z = d / 2 + bulge * (1 - u * u)
    if (round && x > w / 2 - round) {
      const k = (x - (w / 2 - round)) / round
      z -= round * (1 - Math.sqrt(Math.max(0, 1 - k * k)))
    }
    return z
  }
  const outline = (w, d, f, n = 22) => {
    const s = new T.Shape()
    s.moveTo(-w / 2, d / 2)
    // extrude goes to +y after the turn, so z becomes -y here
    s.moveTo(-w / 2, -(-d / 2))
    const line = []
    for (let i = 0; i <= n; i++) {
      const x = -w / 2 + (w * i) / n
      line.push([x, f(x)])
    }
    line.forEach(([x, z]) => s.lineTo(x, -z))
    s.lineTo(w / 2, d / 2)
    s.closePath()
    return { s, line }
  }
  const flat = (shape, h) => {
    const g = new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false })
    g.rotateX(-Math.PI / 2)
    return g
  }
  const windows = [] // { x, y, z, turn, w, h, face }
  const slabs = kit()
  const rails = kit()
  const wing = (cx, w, d, bulge, round, floors, y0, bays) => {
    const f = front(w, d, bulge, round)
    const inner = front(w - 0.6, d - 3.6, bulge * 0.96, round)
    const plate = outline(w, d, f)
    const core = outline(w - 0.6, d - 3.6, inner)
    const H = 3.45
    slabs.add(flat(core.s, floors * H), STONE, { at: [cx, y0, HOTEL.z] })
    for (let i = 0; i <= floors; i++) {
      const y = y0 + i * H
      slabs.add(flat(plate.s, i === floors ? 0.7 : 0.42), '#f4e9dc', { at: [cx, y - 0.2, HOTEL.z] })
      if (i === floors) continue
      // glass railing on the edge
      for (let j = 0; j < plate.line.length - 1; j++) {
        const [x1, z1] = plate.line[j]
        const [x2, z2] = plate.line[j + 1]
        const l = Math.hypot(x2 - x1, z2 - z1)
        rails.box('#bfe6e6', l * 1.02, 0.95, 0.06, cx + (x1 + x2) / 2, y + 0.72, HOTEL.z + (z1 + z2) / 2 - 0.12, {
          turn: [0, -Math.atan2(z2 - z1, x2 - x1), 0],
        })
      }
      for (let b = 0; b < bays; b++) {
        const x = -w / 2 + 0.5 + ((w - 1) * (b + 0.5)) / bays
        const s = (inner(x + 0.4) - inner(x - 0.4)) / 0.8
        windows.push({ x: cx + x, y: y + 1.62, z: HOTEL.z + inner(x) + 0.09, turn: -Math.atan(s), w: ((w - 1) / bays) * 0.86, h: 2.55, face: 1 })
        // walls between the balconies
        if (b && b % 2 === 0) {
          const q = x - (w - 1) / bays / 2
          slabs.box(STONE, 0.24, H - 0.4, 1.7, cx + q, y + H / 2, HOTEL.z + inner(q) + 0.8)
        }
      }
      for (let b = 0; b < 4; b++)
        for (const s of [-1, 1])
          windows.push({ x: cx + s * (w / 2 - 0.24), y: y + 1.62, z: HOTEL.z - d / 2 + 2.6 + b * ((d - 5) / 3.6), turn: (s * Math.PI) / 2, w: 2.5, h: 2.2, face: 0 })
      for (let b = 0; b < bays; b++)
        windows.push({ x: cx - w / 2 + 0.5 + ((w - 1) * (b + 0.5)) / bays, y: y + 1.62, z: HOTEL.z - d / 2 - 0.06, turn: Math.PI, w: 2.6, h: 2.2, face: 0 })
    }
    return y0 + floors * H
  }
  const BASE = GROUND + 9.4
  const topA = wing(-9.5, 23, 21, 3.2, 0, 14, BASE, 6)
  const topB = wing(13.2, 20, 18, 2.6, 7.5, 12, BASE, 5)
  {
    // the stone frame with the name
    slabs.box(FRAME, 1.5, topA - BASE + 9, 15, -21.9, (topA + BASE + 9) / 2, HOTEL.z + 5.2)
    slabs.box(FRAME, 26.6, 7.6, 11, -9.4, topA + 5.2, HOTEL.z + 8.2)
    slabs.box('#a58377', 26.9, 0.5, 11.4, -9.4, topA + 9.1, HOTEL.z + 8.2)
    slabs.box(FRAME, 1.5, topA - BASE + 2, 3.2, 2.6, (topA + BASE) / 2 + 1, HOTEL.z + 12.2)
    slabs.box('#e8dccd', 16, 3, 9, 12, topB + 1.6, HOTEL.z - 2)
    slabs.box('#e8dccd', 12, 3.4, 8, -9, topA + 3, HOTEL.z - 5)
    // podium: round floors
    const disc = (rx, rz, h, y, color) => slabs.add(cyl(1, 1, 1, 56), color, { at: [0, y + h / 2, HOTEL.z + 1], size: [rx, h, rz] })
    disc(31, 22, 0.5, GROUND, '#e6d9c8')
    disc(25.5, 17.5, 9, GROUND, STONE)
    disc(29.5, 21, 0.9, GROUND + 4.1, '#fbf4ea')
    disc(32.5, 23.4, 1.1, GROUND + 8.6, '#fffaf2')
    for (let i = 0; i < 56; i++) {
      const a = (i / 56) * Math.PI * 2
      const l = 3.4
      rails.box('#a9dfe0', l, 1, 0.07, Math.sin(a) * 32.2, GROUND + 10.2, HOTEL.z + 1 + Math.cos(a) * 23.1, {
        turn: [0, Math.atan2(Math.sin(a) * 23.1, Math.cos(a) * 32.2), 0],
      })
      if (Math.cos(a) < -0.5) continue
      for (const y of [1.0, 5.9])
        windows.push({ x: Math.sin(a) * 25.6, y: GROUND + y + 1.2, z: HOTEL.z + 1 + Math.cos(a) * 17.6, turn: Math.atan2(Math.sin(a) * 17.5, Math.cos(a) * 25.5), w: 2.2, h: 2.6, face: 2 })
    }
    // gate and wall
    const gz = -14.6
    for (const s of [-1, 1]) {
      slabs.box('#cdb59f', 2.2, 6.4, 2.2, s * 5.4, GROUND + 3.2, gz)
      slabs.box('#cdb59f', 5, 4.4, 2.6, s * 11, GROUND + 2.2, gz)
      slabs.box('#e6d5c2', 5.6, 0.5, 3.2, s * 11, GROUND + 4.5, gz)
      for (let i = 0; i < 6; i++) {
        slabs.box('#cdb59f', 1, 3, 1, s * (15.5 + i * 5), GROUND + 1.5, gz)
        slabs.box('#e2d0bc', 4.6, 1.9, 0.5, s * (18 + i * 5), GROUND + 0.95, gz)
      }
    }
    slabs.box('#cdb59f', 14, 2, 2.6, 0, GROUND + 7, gz)
    slabs.box('#e6d5c2', 15, 0.5, 3.2, 0, GROUND + 8.2, gz)
    slabs.box('#efe6d8', 66, 0.1, 16, 0, GROUND + 0.02, -21)
    // pool terrace beside the hotel
    slabs.box('#f3e8d8', 22, 0.5, 14, 47, GROUND + 0.2, -28)
  }
  one(slabs.done())
  one(rails.done(), matte({ transparent: true, opacity: 0.5, roughness: 0.2, depthWrite: false }), { shadow: false })
  const pool = one(new T.BoxGeometry(17, 0.1, 9), shader({
    vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: `varying vec3 vW; ${NOISE}${SKY} void main(){ float n=noise(vW.xz*1.6+uTime*.6)*noise(vW.xz*2.3-uTime*.5);
      vec3 c=mix(vec3(.16,.72,.82),vec3(.75,.97,1.),smoothstep(.3,.6,n)); c*=mix(1.,.75,uNight); gl_FragColor=vec4(far(c,vW,cameraPosition),1.); }`,
  }), { shadow: false })
  pool.position.set(47, GROUND + 0.45, -28)

  // the name: on the stone frame and on the gate
  const sign = (w, h, x, y, z, size) => {
    const c = document.createElement('canvas')
    c.width = 1024
    c.height = Math.round((1024 * h) / w)
    const q = c.getContext('2d')
    q.fillStyle = '#fff'
    q.textAlign = 'center'
    q.textBaseline = 'middle'
    q.font = `800 ${size}px "Manrope", Arial, sans-serif`
    q.fillText('BAY ICON', 512, c.height / 2 + size * 0.05)
    const map = new T.CanvasTexture(c)
    map.anisotropy = 8
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      shader(
        {
          transparent: true,
          vertexShader: 'varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
          fragmentShader: `varying vec2 vU; varying vec3 vW; uniform sampler2D map; ${SKY}
            void main(){ float a=texture2D(map,vU).a; if(a<.02) discard; vec3 c=mix(vec3(1.,.985,.95),vec3(1.,.93,.74)*1.06,uNight); gl_FragColor=vec4(far(c,vW,cameraPosition),a); }`,
        },
        { map: { value: map } },
      ),
    )
    m.position.set(x, y, z)
    m.layers.set(1)
    m.renderOrder = 1
    scene.add(m)
  }
  sign(20, 5, -9.4, topA + 5.2, HOTEL.z + 13.78, 178)
  sign(9, 1.8, 0, GROUND + 7.02, -13.26, 150)

  // windows: one is one light
  const glass = (() => {
    const n = windows.length
    const g = new T.PlaneGeometry(1, 1)
    const lit = new T.InstancedBufferAttribute(new Float32Array(n), 1)
    const own = new T.InstancedBufferAttribute(new Float32Array(n), 1)
    g.setAttribute('aLit', lit)
    g.setAttribute('aOwn', own)
    const mesh = new T.InstancedMesh(
      g,
      shader({
        vertexShader: `attribute float aLit, aOwn; varying float vL, vO, vR; varying vec2 vU; varying vec3 vW, vN;
          void main(){ vU=uv; vL=aLit; vO=aOwn; vR=fract(instanceMatrix[3].x*3.17+instanceMatrix[3].y*7.31+instanceMatrix[3].z);
          vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*vec3(0.,0.,1.));
          gl_Position=projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `varying float vL, vO, vR; varying vec2 vU; varying vec3 vW, vN; ${SKY}
          void main(){
            if(uClip>.5 && vW.y<0.) discard;
            vec3 v=normalize(vW-cameraPosition); vec3 r=reflect(v,normalize(vN)); r.y=abs(r.y);
            vec3 c=mix(vec3(.10,.16,.27),skyBase(normalize(r)),mix(.55,.3,uNight));
            // curtain and frame
            float cur=smoothstep(.0,.02,vU.x-(.16+.2*vR))*smoothstep(.0,.02,(.98-.18*vR)-vU.x);
            vec3 warm=mix(vec3(1.,.74,.40),vec3(1.,.88,.62),vR)*(.72+.38*vU.y);
            warm*=mix(.74,1.,cur);
            vec3 gold=mix(vec3(1.,.74,.16),vec3(1.,.85,.50),.8*step(.45,fract(vR*7.3)))*(.80+.30*vU.y+.08*vR)*mix(.86,1.,cur);
            c=mix(c,warm,vL*mix(.55,1.,uNight));
            c=mix(c,gold,vO);
            float bar=step(.485,vU.x)*step(vU.x,.515)+step(vU.y,.03);
            c*=1.-.45*clamp(bar,0.,1.);
            gl_FragColor=vec4(far(c,vW,cameraPosition),1.);
          }`,
      }),
      n,
    )
    windows.forEach((w, i) => put(mesh, i, w.x, w.y, w.z, w.turn, [w.w, w.h, 1]))
    mesh.frustumCulled = false
    mesh.layers.set(1)
    scene.add(mesh)
    // Order in which "your" lights go on, seen from the sea
    const order = windows.map((w, i) => ({ i, s: rnd() + (w.face === 1 ? 0 : 9) })).sort((a, b) => a.s - b.s)
    const place = new Float32Array(n)
    order.forEach((q, k) => (place[q.i] = k))
    const wake = new Float32Array(n).map(() => rnd())
    let last = ''
    return {
      set: (night, mine, hour) => {
        const key = `${night.toFixed(2)}${mine.toFixed(1)}${hour.toFixed(1)}`
        if (key === last) return
        last = key
        for (let i = 0; i < n; i++) {
          const want = windows[i].face === 2 ? clamp(night * 1.6) : clamp((night * (hour > 20.2 ? 1 : 0.86) - wake[i]) * 7)
          lit.array[i] = want
          own.array[i] = clamp(mine - place[i])
        }
        lit.needsUpdate = own.needsUpdate = true
      },
    }
  })()

  /* ---------- palms and beach trees ---------- */
  {
    const k = kit()
    let x = 0
    for (let i = 0; i < 7; i++) {
      x = 0.055 * i * i * 0.62
      k.add(cyl(0.17 + (6 - i) * 0.012, 0.21 + (6 - i) * 0.016, 1.34, 7), i % 2 ? '#8b6b4a' : '#9a7a57', { at: [x, 0.62 + i * 1.24, 0], turn: [0, 0, -0.035 * i] })
    }
    const crown = [x + 0.2, 8.5, 0]
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + (i % 2) * 0.2
      const lift = i % 2 ? 0.55 : 0.18
      const pos = []
      const S = 6
      const P = (t, side) => {
        const r = t * 3.9
        const y = lift * r * 0.9 - 0.2 * r * r
        const w = side * Math.sin(Math.min(1, t * 1.05 + 0.08) * Math.PI) * 0.6
        return [Math.cos(a) * r - Math.sin(a) * w, y - Math.abs(w) * 0.55, Math.sin(a) * r + Math.cos(a) * w]
      }
      for (let j = 0; j < S; j++) {
        const [t1, t2] = [j / S, (j + 1) / S]
        for (const s of [-1, 1]) {
          const q = [P(t1, 0), P(t2, 0), P(t2, s), P(t1, 0), P(t2, s), P(t1, s)]
          q.forEach((v) => pos.push(...v))
        }
      }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.computeVertexNormals()
      k.add(g, i % 3 ? '#4d9a4a' : '#6cae4f', { at: crown, part: 1 })
    }
    for (let i = 0; i < 4; i++) k.add(BALL, '#7a5a34', { at: [crown[0] + Math.cos(i * 1.6) * 0.3, 8.2, Math.sin(i * 1.6) * 0.3], size: [0.2, 0.22, 0.2] })
    const spots = []
    for (let i = -17; i <= 17; i++) if (Math.abs(i) > 1) spots.push([i * 13 + rnd(-2, 2), 6.8 + rnd(-0.4, 1.2), rnd(0.85, 1.25)])
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) spots.push([s * (17 + i * 5.4), -17.5 - rnd(3), rnd(0.75, 1)])
    for (let i = 0; i < 8; i++) spots.push([37 + rnd(22), pick([-19.5, -36.5]) + rnd(1), rnd(0.8, 1.1)])
    for (let i = 0; i < 34; i++) spots.push([pick([-1, 1]) * rnd(40, 330), rnd(-26, -13), rnd(0.8, 1.2)])
    const sway = `float hi = smoothstep(1., 9., position.y); float w = sin(uTime*1.15 + aPhase)*.5 + sin(uTime*2.3 + aPhase*1.7)*.2;
      transformed.x += hi*hi*w*.55; transformed.z += hi*w*.22;
      transformed.y += aPart*sin(uTime*2.6 + position.x*1.4 + position.z*1.1 + aPhase)*.13*length(position.xz)*.4;`
    const palms = many(k.done(), matte({ side: T.DoubleSide }, { head: 'attribute float aPhase, aPart;', move: sway }), spots.length, { mirror: true })
    spots.forEach(([a, z, s], i) => put(palms, i, a, z > 5 ? beachY(a, z) - 0.1 : GROUND, z, rnd(6), s))

    // casuarina (jhau) trees: soft and dark green
    const j = kit()
    j.add(cyl(0.12, 0.2, 5, 6), '#7a5f49', { at: [0, 2.4, 0] })
    for (let i = 0; i < 6; i++) {
      const r = 1.9 - i * 0.24
      j.add(BALL, pick(['#2f6b4a', '#39774f', '#2a6147']), { at: [rnd(-0.4, 0.4), 4 + i * 1.35, rnd(-0.4, 0.4)], size: [r, 1.25, r] })
    }
    const trees = many(j.done(), matte({ flatShading: true }, { head: 'attribute float aPhase;', move: 'float hi=smoothstep(2.,12.,position.y); transformed.x += hi*(sin(uTime*1.1+aPhase)*.35+sin(uTime*2.7+aPhase*2.)*.1);' }), 170, { mirror: true })
    for (let i = 0; i < 170; i++) {
      const back = i < 105
      const a = back ? rnd(-420, 420) : pick([-1, 1]) * rnd(120, 520)
      const z = back ? rnd(-92, -66) : rnd(8, 15)
      const free = back || Math.abs(a) > 120
      put(trees, i, a, back ? GROUND : beachY(a, z) - 0.1, z, rnd(6), free ? rnd(0.8, 1.45) : 0)
    }
  }

  /* ---------- umbrellas with their beds ---------- */
  const COLORS = ['#e5383b', '#ffb703', '#1d7fd1', '#0fa3a3', '#f3722c', '#e84a8a', '#7a4fc9', '#38a34a']
  const umbrellas = (() => {
    const k = kit()
    const N = 10
    const pos = []
    const stripe = []
    for (let i = 0; i < N; i++) {
      const [a, b] = [i, i + 1].map((q) => (q / N) * Math.PI * 2)
      const q = (r, y, g) => [Math.cos(g) * r, y, Math.sin(g) * r]
      const tri = [q(0, 2.95, 0), q(1.15, 2.7, b), q(1.15, 2.7, a), q(1.15, 2.7, a), q(1.15, 2.7, b), q(1.95, 2.2, b), q(1.15, 2.7, a), q(1.95, 2.2, b), q(1.95, 2.2, a)]
      tri.forEach((v) => {
        pos.push(...v)
        stripe.push(i % 2)
      })
    }
    const top = new T.BufferGeometry()
    top.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    top.computeVertexNormals()
    // part: 1 = coloured cloth, 2 = white cloth, 0 = wood
    k.add(cyl(0.045, 0.045, 3, 6), '#e9dcc4', { at: [0, 1.5, 0] })
    const g0 = top.toNonIndexed ? top : top
    const split = (s) => {
      const p = []
      stripe.forEach((v, i) => v === s && p.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]))
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
      g.computeVertexNormals()
      return g
    }
    void g0
    k.add(split(0), '#ffffff', { part: 1 })
    k.add(split(1), '#fffaf0', { part: 2 })
    for (const s of [-1, 1]) {
      k.box('#a9764a', 0.86, 0.1, 1.5, s * 0.95, 0.42, 0.55)
      k.box('#a9764a', 0.86, 0.1, 1, s * 0.95, 0.72, -0.55, { turn: [0.65, 0, 0] })
      k.box('#ffffff', 0.74, 0.1, 1.4, s * 0.95, 0.5, 0.55, { part: 1 })
      k.box('#ffffff', 0.74, 0.1, 0.94, s * 0.95, 0.8, -0.52, { turn: [0.65, 0, 0], part: 1 })
      for (const z of [-0.6, 1.1]) k.box('#8a5d38', 0.8, 0.4, 0.08, s * 0.95, 0.2, z)
    }
    const spots = []
    for (let r = 0; r < 3; r++)
      for (let x = -150; x <= 150; x += 5.6) {
        if (rnd() < 0.17 || (Math.abs(x - 3) < 11 && r > 0) || (Math.abs(x + 54) < 13 && r > 0)) continue // free places for the camera
        spots.push([x + rnd(-0.8, 0.8) + r * 2, 17.5 + r * 5.6 + rnd(-0.7, 0.7)])
      }
    const mesh = many(
      k.done(),
      matte({ side: T.DoubleSide }, {
        head: 'attribute float aPhase, aPart;',
        tint: 'vColor = color; vColor = mix(vColor, vColor*instanceColor, step(.5,aPart)*step(aPart,1.5));',
        move: `float cl = step(2., position.y)*step(.5, aPart);
          float op = clamp(uOpen*1.6 - fract(aPhase)*.6, 0., 1.);
          float k0 = mix(.12, 1., op);
          transformed.xz *= mix(1., k0, cl); transformed.y -= cl*(1.-op)*(2.95-position.y)*.0;
          transformed.y -= cl*(1.-op)*length(position.xz)*.55;
          transformed.y += cl*op*sin(uTime*3.+aPhase+position.x*2.)*.03*length(position.xz);`,
      }),
      spots.length,
      { colors: () => pick(COLORS) },
    )
    spots.forEach(([x, z], i) => put(mesh, i, x, beachY(x, z), z, rnd(-0.25, 0.25)))
    return { mesh, spots }
  })()

  /* ---------- people ---------- */
  const people = (() => {
    const build = (woman) => {
      const k = kit()
      const skin = '#a8714a'
      // part 1/2 legs, 3/4 arms, 5 shirt, 0 rest
      for (const s of [-1, 1]) {
        k.box(skin, 0.13, 0.82, 0.15, s * 0.1, 0.42, 0, { part: s < 0 ? 1 : 2 })
        if (!woman) k.box('#33415f', 0.17, 0.44, 0.19, s * 0.1, 0.66, 0, { part: s < 0 ? 1 : 2 })
        k.box(skin, 0.09, 0.6, 0.1, s * 0.27, 1.12, 0, { part: s < 0 ? 3 : 4 })
      }
      if (woman) k.add(cyl(0.17, 0.34, 0.95, 8), '#ffffff', { at: [0, 0.72, 0], part: 5 })
      k.add(cyl(0.21, 0.17, 0.6, 8), '#ffffff', { at: [0, 1.16, 0], size: [1, 1, 0.72], part: 5 })
      k.add(BALL, skin, { at: [0, 1.62, 0], size: [0.13, 0.155, 0.14] })
      k.add(BALL, '#1d1a1c', { at: [0, 1.67, -0.03], size: [0.145, 0.14, 0.145] })
      if (woman) k.box('#1d1a1c', 0.2, 0.42, 0.08, 0, 1.44, -0.12)
      return k.done()
    }
    const M = () =>
      matte({}, {
        head: 'attribute float aPhase, aPart, aWalk;',
        tint: 'vColor = color; vColor = mix(vColor, vColor*instanceColor, step(4.5,aPart));',
        move: `float sw = sin(uTime*7.*max(aWalk,.2) + aPhase)*.62*aWalk;
          float leg = (aPart>.5&&aPart<1.5) ? 1. : ((aPart>1.5&&aPart<2.5) ? -1. : 0.);
          float arm = (aPart>2.5&&aPart<3.5) ? -1. : ((aPart>3.5&&aPart<4.5) ? 1. : 0.);
          float a = leg*sw + arm*sw*.8; float py = leg!=0. ? .86 : 1.4;
          vec2 q = vec2(transformed.z, transformed.y - py);
          transformed.z = q.x*cos(a) - q.y*sin(a); transformed.y = py + q.x*sin(a) + q.y*cos(a);
          transformed.y += abs(sin(uTime*7.*max(aWalk,.2)+aPhase))*.05*aWalk;`,
      })
    const n = small ? 60 : 110
    const sets = [false, true].map((w) => {
      const g = build(w)
      const walk = new T.InstancedBufferAttribute(new Float32Array(n), 1)
      g.setAttribute('aWalk', walk)
      const mesh = many(g, M(), n, { colors: () => pick(['#e5383b', '#ffd166', '#118ab2', '#06a77d', '#f28482', '#ffffff', '#6a4c93', '#ff7b00', '#f15bb5', '#2ec4b6']) })
      return { mesh, walk }
    })
    // what everyone does: walk along the water, swim, stand and look, play ball, stroll on the pavement
    const list = []
    sets.forEach((s, w) => {
      for (let i = 0; i < n; i++) {
        const r = rnd()
        const x = rnd(-95, 95)
        const kid = rnd() < 0.2 ? 0.66 : rnd(0.92, 1.06)
        const job = r < 0.36 ? 'shore' : r < 0.56 ? 'swim' : r < 0.74 ? 'look' : r < 0.86 ? 'play' : 'road'
        list.push({ set: s, i, job, x, kid, w, v: rnd(0.7, 1.5) * pick([-1, 1]), ph: rnd(100), z: rnd(), order: rnd() })
        s.walk.array[i] = job === 'shore' || job === 'road' ? 0.8 : job === 'play' ? 1.25 : 0
      }
      s.walk.needsUpdate = true
    })
    const crowd = (h) => (h < 9 ? mix(0.3, 0.7, step(6.2, 9, h)) : h < 16.8 ? mix(0.7, 1, step(9, 11.5, h)) : h < 18.2 ? 0.95 : mix(0.95, 0.3, step(18.2, 20.5, h)))
    return (t, hour) => {
      const many2 = crowd(hour)
      for (const p of list) {
        let { x } = p
        let z = 0
        let y = 0
        let turn = 0
        let s = p.order < many2 ? p.kid : 0
        const span = 210
        const go = (((x + p.v * t + 105) % span) + span) % span
        if (p.job === 'shore') {
          x = go - 105
          z = 33 + p.z * 6 - wobble(x)
          turn = p.v > 0 ? Math.PI / 2 : -Math.PI / 2
        } else if (p.job === 'road') {
          x = go - 105
          z = 4.4 + (p.z - 0.5) * 2
          turn = p.v > 0 ? Math.PI / 2 : -Math.PI / 2
        } else if (p.job === 'swim') {
          z = 46 + p.z * 13 - wobble(x)
          x += Math.sin(t * 0.1 + p.ph) * 3
          y = Math.sin(t * 1.3 + p.ph) * 0.16 - 0.42 + p.z * -0.35
          turn = p.ph
          if (hour > 18.4 || hour < 7) s = 0
        } else if (p.job === 'look') {
          z = 31 + p.z * 9 - wobble(x)
          turn = Math.sin(p.ph) * 0.7
        } else {
          // two groups that run after a ball
          const c = p.ph > 50 ? [-26, 34] : [27, 33]
          const a = t * 0.5 * p.v + p.ph
          const r = 2.4 + p.z * 4.5 + Math.sin(t * 0.7 + p.ph) * 1.6
          x = c[0] + Math.cos(a) * r * 1.4
          z = c[1] + Math.sin(a) * r * 0.7
          turn = -a + (p.v > 0 ? 0 : Math.PI)
          if (hour > 18.6 || hour < 7.5) s = 0
        }
        if (p.job !== 'swim') y = p.job === 'road' ? GROUND + 0.12 : beachY(x, z)
        put(p.set.mesh, p.i, x, y, z, turn, s)
      }
      sets.forEach((q) => (q.mesh.instanceMatrix.needsUpdate = true))
    }
  })()
  const balls = many(kit().add(BALL, '#ffffff', { size: [0.24, 0.24, 0.24] }).add(BALL, '#e5383b', { size: [0.245, 0.09, 0.245] }).done(), plain, 2)

  /* ---------- moon boats (chander nouka) ---------- */
  const boats = (() => {
    const hull = (() => {
      const pos = []
      const N = 18
      const P = (i, j) => {
        const u = -1 + (2 * i) / N
        const a = Math.abs(u)
        const w = Math.pow(1 - Math.pow(a, 2.4), 0.8) * 1.15
        const keel = 3.7 * Math.pow(a, 2.7)
        const rim = keel + 1.15 * (1 - a * 0.72)
        const x = u * 6.2
        return [[x, rim, -w], [x, keel + 0.12, -w * 0.55], [x, keel - 0.25, 0], [x, keel + 0.12, w * 0.55], [x, rim, w]][j]
      }
      for (let i = 0; i < N; i++)
        for (let j = 0; j < 4; j++) [P(i, j), P(i + 1, j + 1), P(i + 1, j), P(i, j), P(i, j + 1), P(i + 1, j + 1)].forEach((v) => pos.push(...v))
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.computeVertexNormals()
      return g
    })()
    const k = kit()
    k.add(hull, '#2b2a33')
    k.add(hull, '#ffffff', { at: [0, 0.42, 0], size: [0.985, 0.94, 1.03], part: 5 })
    k.add(hull, '#fff3d6', { at: [0, 0.74, 0], size: [0.96, 0.9, 1.0] })
    k.box('#8a5d38', 5.6, 0.08, 1.5, 0, 0.9, 0)
    k.add(cyl(0.06, 0.08, 5.6, 6), '#d9c29a', { at: [0.4, 3.6, 0] })
    for (const [x, c] of [[-1.7, '#e5383b'], [1.9, '#1d7fd1']]) {
      k.add(cyl(0.2, 0.17, 0.7, 7), c, { at: [x, 1.7, 0] })
      k.add(BALL, '#a8714a', { at: [x, 2.2, 0], size: [0.15, 0.17, 0.15] })
      k.box('#26304d', 0.34, 0.5, 0.3, x, 1.15, 0)
    }
    const flag = new T.PlaneGeometry(1.7, 1, 6, 1)
    k.add(flag, '#ffffff', { at: [1.28, 5.9, 0], part: 6 })
    const spots = [
      [-48, 74, 0.5, 1], [-14, 96, -0.35, 1], [26, 82, 0.25, 0.95], [-88, 118, 0.8, 1], [62, 112, -0.5, 1], [6, 150, 0.1, 1], [104, 160, 0.4, 1],
      [-140, 170, -0.2, 1], [-20, 33.5, 1.15, 0.9], [58, 34.5, 1.9, 0.9],
    ]
    const mesh = many(
      k.done(),
      matte({ side: T.DoubleSide }, {
        head: 'attribute float aPhase, aPart;',
        tint: 'vColor = color; vColor = mix(vColor, vColor*instanceColor, step(4.5,aPart));',
        move: 'float fl = step(5.5,aPart)*(position.x-.42); transformed.z += sin(position.x*3.4-uTime*6.+aPhase)*.2*fl;',
      }),
      spots.length,
      { mirror: true, colors: (i) => COLORS[(i * 3) % COLORS.length] },
    )
    return (t) => {
      spots.forEach(([x, z, r, s], i) => {
        const land = z < 40
        const go = land ? 0 : Math.sin(t * 0.03 + i * 2) * 14
        put(
          mesh, i, x + go, land ? beachY(x, z) + 0.05 : Math.sin(t * 0.9 + i) * 0.22 - 0.32, z, r + (land ? 0 : Math.sin(t * 0.2 + i) * 0.08), s,
          land ? 0.12 : Math.sin(t * 0.8 + i * 2) * 0.06, land ? 0 : Math.sin(t * 0.95 + i) * 0.07,
        )
      })
      mesh.instanceMatrix.needsUpdate = true
      return spots
    }
  })()

  /* ---------- gulls ---------- */
  const gulls = (() => {
    const pos = []
    for (const s of [-1, 1]) pos.push(0, 0, 0.16, s * 0.62, 0.05, 0.05, 0, 0, -0.16, s * 0.62, 0.05, 0.05, s * 1.3, 0, -0.16, 0, 0, -0.16)
    const w = new T.BufferGeometry()
    w.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    w.computeVertexNormals()
    const k = kit().add(w, '#ffffff', { part: 1 }).add(BALL, '#ffffff', { size: [0.1, 0.1, 0.34] })
    const n = 22
    const mesh = many(k.done(), matte({ side: T.DoubleSide }, {
      head: 'attribute float aPhase, aPart;',
      move: 'float f = sin(uTime*7.+aPhase)*smoothstep(-.4,.5,sin(uTime*.6+aPhase)); transformed.y += aPart*abs(position.x)*f*.75;',
    }), n, { mirror: true })
    return (t, on) => {
      for (let i = 0; i < n; i++) {
        const c = i % 3
        const r = 14 + (i % 7) * 5
        const a = t * (0.12 + (i % 5) * 0.012) * (i % 2 ? 1 : -1) + i * 1.7
        const [cx, cz, cy] = [[-24, 84, 13], [30, 60, 19], [-6, 40, 11]][c]
        put(mesh, i, cx + Math.cos(a) * r, cy + (i % 6) * 1.4 + Math.sin(t * 0.5 + i) * 1.5, cz + Math.sin(a) * r * 0.6, -a + (i % 2 ? 0 : Math.PI), on ? 1.15 : 0, 0, i % 2 ? 0.3 : -0.3)
      }
      mesh.instanceMatrix.needsUpdate = true
    }
  })()

  /* ---------- kites with their strings ---------- */
  const kites = (() => {
    const s = new T.Shape()
    s.moveTo(0, 1.25)
    s.lineTo(0.85, 0.2)
    s.lineTo(0, -1.25)
    s.lineTo(-0.85, 0.2)
    s.closePath()
    const k = kit().add(new T.ShapeGeometry(s), '#ffffff', { part: 5 })
    k.box('#ffffff', 0.07, 2.4, 0.03, 0, 0, 0.02).box('#ffffff', 1.6, 0.07, 0.03, 0, 0.2, 0.02)
    k.add(new T.PlaneGeometry(0.2, 5.2, 1, 14), '#ffffff', { at: [0, -3.8, 0], part: 6 })
    const n = 13
    const mesh = many(k.done(), matte({ side: T.DoubleSide }, {
      shine: 'gl_FragColor.rgb = min(gl_FragColor.rgb*1.7, vec3(1.));',
      head: 'attribute float aPhase, aPart;',
      tint: 'vColor = color; vColor = mix(vColor, vColor*instanceColor, step(4.5,aPart));',
      move: 'float tl = step(5.5,aPart)*(-1.2-position.y); transformed.x += sin(position.y*1.7+uTime*5.+aPhase)*.16*tl;',
    }), n, { colors: (i) => COLORS[i % COLORS.length], shadow: false })
    const pts = new Float32Array(n * 6)
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(pts, 3))
    const lines = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.4 }))
    lines.frustumCulled = false
    scene.add(lines)
    return (t, on) => {
      lines.visible = on > 0.5
      for (let i = 0; i < n; i++) {
        const x0 = -18 + i * 10
        const z0 = 25 + (i % 4) * 3
        const x = x0 + 9 + Math.sin(t * 0.5 + i * 2) * 3.4
        const y = 14 + (i % 5) * 5.4 + Math.sin(t * 0.8 + i) * 1.7
        const z = z0 - 5 + Math.cos(t * 0.45 + i) * 3
        put(mesh, i, x, y, z, 1.4 + Math.sin(t * 0.6 + i) * 0.5, on * 1.5, 0, Math.sin(t * 1.1 + i * 3) * 0.3)
        pts.set([x0, beachY(x0, z0) + 1.2, z0, x, y, z], i * 6)
      }
      g.attributes.position.needsUpdate = true
      mesh.instanceMatrix.needsUpdate = true
    }
  })()

  /* ---------- traffic on Marine Drive ---------- */
  const glows = [] // points of light: [x, y, z, size, colour, strength]
  const traffic = (() => {
    const wheels = (k, xs, w, r) => xs.forEach((x) => [-1, 1].forEach((s) => k.add(cyl(r, r, 0.22, 12), '#22242c', { at: [x, r, s * w], turn: [Math.PI / 2, 0, 0] })))
    // tomtom: the little electric taxi
    const tom = kit()
    tom.box('#ffffff', 2.5, 0.55, 1.3, -0.1, 0.72, 0, { part: 5 }).box('#ffffff', 2.7, 0.12, 1.42, -0.1, 1.95, 0, { part: 5 })
    tom.box('#2b2f3d', 1.5, 0.34, 1.1, -0.4, 1.1, 0).box('#ffffff', 0.5, 0.66, 1, 1.22, 0.82, 0, { part: 5 })
    tom.box('#9cc7d8', 0.05, 0.6, 1, 1.3, 1.5, 0, { turn: [0, 0, 0.2] })
    for (const x of [-1.3, 0.2, 1.1]) for (const s of [-1, 1]) tom.box('#f3f0e6', 0.06, 1, 0.06, x, 1.45, s * 0.62)
    wheels(tom, [-0.95], 0.62, 0.3)
    tom.add(cyl(0.3, 0.3, 0.2, 12), '#22242c', { at: [1.25, 0.3, 0], turn: [Math.PI / 2, 0, 0] })
    // chander gari: the open yellow jeep
    const jeep = kit()
    jeep.box('#f2b705', 4.2, 0.8, 1.7, 0, 1, 0).box('#f2b705', 1.2, 0.5, 1.6, 1.6, 1.45, 0).box('#2b2f3d', 2.4, 0.2, 1.3, -0.7, 1.5, 0)
    jeep.box('#9cc7d8', 0.06, 0.7, 1.5, 0.95, 1.95, 0).box('#c1121f', 4.22, 0.18, 1.74, 0, 0.95, 0)
    for (const [x, c] of [[-1.5, '#e5383b'], [-0.8, '#0fa3a3'], [-0.2, '#ffffff'], [0.4, '#7a4fc9']])
      jeep.add(cyl(0.2, 0.22, 0.7, 7), c, { at: [x, 1.95, x > 0 ? -0.35 : 0.3] }).add(BALL, '#a8714a', { at: [x, 2.45, x > 0 ? -0.35 : 0.3], size: [0.15, 0.17, 0.15] })
    wheels(jeep, [-1.3, 1.35], 0.8, 0.44)
    const car = kit()
    car.box('#ffffff', 4.3, 0.62, 1.8, 0, 0.72, 0, { part: 5 }).box('#33415f', 2.3, 0.56, 1.56, -0.2, 1.28, 0).box('#ffffff', 2, 0.1, 1.5, -0.2, 1.6, 0, { part: 5 })
    wheels(car, [-1.35, 1.35], 0.84, 0.36)
    const tint = { head: 'attribute float aPart;', tint: 'vColor = color; vColor = mix(vColor, vColor*instanceColor, step(4.5,aPart));' }
    const kinds = [
      [tom, 14, 7], [jeep, 5, 9], [car, 8, 11],
    ].map(([k, n, v]) => ({ n, v, mesh: many(k.done(), matte({}, tint), n, { colors: () => pick(['#1f9d57', '#e5383b', '#1d7fd1', '#f7f3ea', '#ff8c1a', '#0fa3a3']) }), at: Array.from({ length: n }, () => [rnd(-260, 260), pick([-1, 1]), rnd(0.75, 1.15)]) }))
    return (t) => {
      const lights = []
      for (const k of kinds) {
        k.at.forEach(([x0, dir, sp], i) => {
          const x = ((((x0 + dir * k.v * sp * t) % 520) + 780) % 520) - 260
          const z = dir > 0 ? -0.6 : -6 // the traffic keeps left
          const far = Math.min(1, (260 - Math.abs(x)) / 14)
          put(k.mesh, i, x, GROUND + 0.06 + Math.abs(Math.sin(t * 9 + i)) * 0.015, z, dir > 0 ? 0 : Math.PI, far)
          lights.push([x + dir * 2.3, GROUND + 0.85, z], [x - dir * 2.3, GROUND + 0.9, z])
        })
        k.mesh.instanceMatrix.needsUpdate = true
      }
      return lights
    }
  })()

  /* ---------- street lamps, light strings, fire, boat lamps: points that glow at night ---------- */
  {
    const k = kit()
    k.add(cyl(0.07, 0.11, 7, 6), '#6d7387', { at: [0, 3.5, 0] }).box('#6d7387', 0.1, 0.1, 2, 0, 7, -0.9).box('#fff3d0', 0.3, 0.12, 0.7, 0, 6.95, -1.8)
    const xs = Array.from({ length: 41 }, (_, i) => -500 + i * 25)
    const lamps = many(k.done(), matte({}, { head: 'attribute float aPhase;' }), xs.length, { mirror: true })
    xs.forEach((x, i) => {
      put(lamps, i, x, GROUND, 3.4)
      glows.push([x, GROUND + 6.8, 1.6, 7.5, '#ffcf7d', 1])
    })
    // cafés on the sand: strings of warm bulbs
    const p = kit()
    for (const c of [-58, -36, 38, 60]) {
      for (const dx of [-8, 0, 8]) p.add(cyl(0.06, 0.07, 4, 5), '#8a5d38', { at: [c + dx, beachY(c, 12) + 2, 12.6] })
      p.box('#c98d55', 5.4, 0.16, 3.6, c - 4, beachY(c, 11) + 2.9, 10.2, { turn: [0.12, 0, 0] })
      p.box('#a9764a', 4.6, 1.1, 0.5, c - 4, beachY(c, 11) + 0.55, 11.6)
      for (let i = 0; i <= 26; i++) {
        const u = (i / 26) * 2
        const q = u - Math.floor(u)
        glows.push([c - 8 + u * 8, beachY(c, 12) + 3.9 - Math.sin(q * Math.PI) * 0.75, 12.6, 1.15, '#ffd58a', 1.25])
      }
    }
    one(p.done(), plain, { mirror: false })
    for (const [x, z] of [[-48, 74], [-14, 96], [26, 82], [-88, 118], [62, 112], [6, 150], [104, 160], [-140, 170]]) glows.push([x, 2.6, z, 4.2, '#ffc36b', 1])
    for (let i = 0; i < 26; i++) glows.push([rnd(-520, 520), 1.6, rnd(330, 900), rnd(5, 9), '#ffe2ad', 0.9])
    for (let i = 0; i < 150; i++) glows.push([rnd(-540, 540), GROUND + rnd(3, 16), rnd(-235, -90), rnd(2.4, 5), pick(['#ffcf7d', '#ffe6b8', '#ffb45e']), 0.8])
    for (const s of [-1, 1]) for (let i = 0; i < 40; i++) glows.push([s * rnd(54, 380), GROUND + rnd(3, 26), -31.6, 2.6, '#ffd48a', 0.9])
    for (const s of [-1, 1]) glows.push([s * 11, GROUND + 5.4, -13.4, 5, '#ffd58a', 1])
  }
  const CARS = 27 * 2
  const lightPoints = (() => {
    const n = glows.length + CARS
    const g = new T.BufferGeometry()
    const pos = new Float32Array(n * 3)
    const col = new Float32Array(n * 3)
    const siz = new Float32Array(n)
    glows.forEach(([x, y, z, s, c, k], i) => {
      pos.set([x, y, z], i * 3)
      const q = raw(c)
      col.set([q.r * k, q.g * k, q.b * k], i * 3)
      siz[i] = s
    })
    for (let i = 0; i < CARS; i++) {
      const j = glows.length + i
      col.set(i % 2 ? [1, 0.2, 0.14] : [1, 0.95, 0.8], j * 3)
      siz[j] = i % 2 ? 2 : 4.6
    }
    g.setAttribute('position', new T.BufferAttribute(pos, 3))
    g.setAttribute('aCol', new T.BufferAttribute(col, 3))
    g.setAttribute('aSize', new T.BufferAttribute(siz, 1))
    const m = shader(
      {
        transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: `attribute vec3 aCol; attribute float aSize; uniform float uPx, uTime, uNight, uClip; varying vec3 vC;
          void main(){ vec4 q = modelViewMatrix*vec4(position,1.); float on = smoothstep(.3,.8,uNight);
          vC = aCol*on*(.88+.12*sin(uTime*3.+position.x)); gl_Position = projectionMatrix*q; gl_PointSize = clamp(aSize*1.5*uPx/-q.z, 0., uPx*.12)*step(.01,on); }`,
        fragmentShader: 'varying vec3 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=pow(max(1.-r,0.),2.4)*.62+smoothstep(.2,.06,r); gl_FragColor=vec4(vC*a,1.); }',
      },
      { uPx: { value: 1000 } },
    )
    const mesh = new T.Points(g, m)
    mesh.frustumCulled = false
    mesh.layers.set(1)
    mesh.renderOrder = 5
    scene.add(mesh)
    return {
      cars: (list) => {
        list.forEach((p, i) => pos.set(p, (glows.length + i) * 3))
        g.attributes.position.needsUpdate = true
      },
      px: m.uniforms.uPx,
    }
  })()
  // pools of light on the road
  {
    const g = new T.PlaneGeometry(1, 1)
    g.rotateX(-Math.PI / 2)
    const mesh = new T.InstancedMesh(
      g,
      shader({
        transparent: true, depthWrite: false, blending: T.AdditiveBlending,
        vertexShader: 'varying vec2 vU; void main(){ vU=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }',
        fragmentShader: 'varying vec2 vU; uniform float uNight; void main(){ float r=length(vU)*2.; gl_FragColor=vec4(vec3(1.,.72,.36)*pow(max(1.-r,0.),1.5)*.95*smoothstep(.3,.9,uNight),1.); }',
      }),
      41 + 4,
    )
    for (let i = 0; i < 41; i++) put(mesh, i, -500 + i * 25, GROUND + 0.14, 0.6, 0, [22, 1, 15])
    ;[-58, -36, 38, 60].forEach((x, i) => put(mesh, 41 + i, x, beachY(x, 14) + 0.12, 14, 0, [24, 1, 12]))
    mesh.frustumCulled = false
    mesh.renderOrder = 1
    scene.add(mesh)
  }

  /* ---------- sky lanterns (fanush) ---------- */
  const lanterns = (() => {
    const n = small ? 70 : 130
    const WISH = 14
    const wishes = []
    let next = 0
    let clockNow = 0
    const g = new T.CylinderGeometry(0.72, 0.46, 1.7, 10, 4, true)
    const top = kit().add(g, '#ffffff').add(new T.SphereGeometry(0.72, 10, 4, 0, 6.3, 0, 1.57), '#ffffff', { at: [0, 0.84, 0], size: [1, 0.5, 1] }).done()
    const mesh = new T.InstancedMesh(
      top,
      shader({
        side: T.DoubleSide,
        vertexShader: 'varying float vY; varying vec3 vW; varying float vR; void main(){ vY=position.y; vR=fract(instanceMatrix[3].x*7.7); vec4 w=instanceMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
        fragmentShader: `varying float vY; varying vec3 vW; varying float vR; ${SKY} void main(){ if(uClip>.5&&vW.y<0.) discard; float k=smoothstep(1.2,-.9,vY);
          vec3 c=mix(vec3(.93,.30,.12),vec3(1.,.84,.46),k)*(.9+.14*sin(uTime*7.+vR*40.)); gl_FragColor=vec4(mix(c,skyBase(vec3(0.,.2,-1.)),clamp(length(vW-cameraPosition)*.0006,0.,.5)),1.); }`,
      }),
      n + WISH,
    )
    mesh.frustumCulled = false
    mesh.layers.set(1)
    scene.add(mesh)
    const list = Array.from({ length: n }, () => [rnd(-130, 130), rnd(20, 92), rnd(1), rnd(0.8, 1.35), rnd(6.3)])
    const draw = (t, on) => {
      clockNow = t
      mesh.visible = on > 0.01
      if (!mesh.visible) return
      for (let i = 0; i < WISH; i++) {
        const w = wishes[i]
        const age = w ? t - w.t : 99
        // starts in front of the visitor and flies to the sea sky above the hotel
        put(mesh, n + i, w ? w.x + age * 0.35 + Math.sin(age * 0.6 + i) * 0.8 : 0, 1.5 + age * 2.1 + age * age * 0.03, 121 - age * 1.7, i, age < 40 ? 1.5 * Math.min(1, age * 2 + 0.1) : 0, Math.sin(age * 1.1) * 0.07, 0)
      }
      list.forEach(([x, z, p, s, a], i) => {
        const k = (p + t * 0.0135 * s) % 1
        const y = beachY(0, 34) + 1 + Math.pow(k, 1.15) * 96
        const grow = Math.min(1, k * 14) * Math.min(1, (1 - k) * 8)
        put(mesh, i, x + Math.sin(t * 0.22 + a) * 4 + k * 16, y, z - k * 26, a, i / n < on ? s * grow * 1.25 : 0, Math.sin(t * 0.8 + a) * 0.08, Math.cos(t * 0.7 + a) * 0.08)
      })
      mesh.instanceMatrix.needsUpdate = true
    }
    return {
      draw,
      wish: () => {
        wishes[next] = { t: clockNow, x: -36 + rnd(18) }
        next = (next + 1) % WISH
      },
    }
  })()

  /* ---------- your balcony: railing, tea for two, curtains ---------- */
  const balcony = new T.Group()
  const curtains = matte({ side: T.DoubleSide, roughness: 1 }, {
    head: 'attribute float aPart;',
    tint: 'float fold = position.x*mix(26., 15., uShut) + uTime*.4; vColor = color*(.84 + .16*cos(fold))*mix(vec3(1.), vec3(1.,.95,.86), .5 + .5*cos(fold));',
    move: `float side = aPart; float x = position.x; // 0 at the wall, 1 at the free edge
      float w = mix(1.15, 3.15, uShut);
      float low = smoothstep(2.9, -.6, position.y);
      transformed.x = side*(2.75 - x*w - low*low*(1.-uShut)*x*(.18+.16*sin(uTime*.9)));
      transformed.z += sin(x*mix(26.,15.,uShut)+uTime*.4)*.075 + low*sin(uTime*1.25 + x*3.)*.2*x*(1.-uShut);`,
  })
  {
    const k = kit()
    k.box('#e9dccb', 7.6, 0.2, 3.4, 0, -1.72, -1.8)
    k.box('#f7efe3', 7.6, 0.09, 0.14, 0, -0.52, -3.3)
    for (const s of [-1, 1]) k.box('#efe3d3', 0.5, 5, 0.5, s * 3.55, 0.6, -3.1)
    // table with two cups
    const tea = kit()
    tea.add(cyl(0.44, 0.44, 0.05, 28), '#8a5d38', { at: [-0.95, -0.86, -2.35] }).add(cyl(0.05, 0.05, 0.8, 8), '#5f4026', { at: [-0.95, -1.28, -2.35] }).add(cyl(0.28, 0.3, 0.05, 20), '#5f4026', { at: [-0.95, -1.62, -2.35] })
    for (const [x, z] of [[-1.13, -2.28], [-0.8, -2.5]])
      tea.add(cyl(0.062, 0.045, 0.1, 16), '#ffffff', { at: [x, -0.76, z] }).add(cyl(0.056, 0.056, 0.01, 16), '#a5582a', { at: [x, -0.712, z] }).add(cyl(0.1, 0.09, 0.014, 18), '#ffffff', { at: [x, -0.825, z] })
    tea.add(new T.TorusGeometry(0.036, 0.01, 6, 14), '#ffffff', { at: [-1.2, -0.76, -2.28] })
    const g = new T.Mesh(k.done(), plain)
    const rail = new T.Mesh(kit().box('#d2f0f0', 7, 1.1, 0.04, 0, -1.1, -3.3).done(), matte({ transparent: true, opacity: 0.22, depthWrite: false }))
    rail.renderOrder = 4
    const c = kit()
    for (const s of [-1, 1]) {
      const p = new T.PlaneGeometry(1, 5.2, 40, 10)
      p.translate(0.5, 0.35, 0)
      c.add(p, '#fffaf0', { part: s })
    }
    const cloth = new T.Mesh(c.done(), curtains)
    cloth.position.z = -2.0
    cloth.frustumCulled = false
    const table = new T.Mesh(tea.done(), plain)
    g.position.y = rail.position.y = table.position.y = -0.24
    balcony.add(g, rail, cloth, table)
    table.position.z = -0.3 // behind the curtains
    balcony.userData = { cloth, table }
    scene.add(balcony)
  }

  /* ---------- the picture: glow at night, a little film ---------- */
  const lens = (() => {
    const flatCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2))
    quad.frustumCulled = false
    const stage = new T.Scene()
    stage.add(quad)
    const pass = (uniforms, f) =>
      new T.ShaderMaterial({
        uniforms, depthTest: false, depthWrite: false, blending: T.NoBlending,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
        fragmentShader: `varying vec2 vUv; ${f}`,
      })
    const main = new T.WebGLMultisampleRenderTarget(4, 4, { encoding: T.sRGBEncoding })
    const soft = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, { depthBuffer: false }))
    const wide = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, { depthBuffer: false }))
    const bright = pass({ map: { value: main.texture }, uCut: { value: 0.8 } }, `uniform sampler2D map; uniform float uCut;
      void main(){ vec3 c = texture2D(map, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c*smoothstep(uCut, 1., l), 1.); }`)
    const blur = pass({ map: { value: null }, go: { value: new T.Vector2() } }, `uniform sampler2D map; uniform vec2 go;
      void main(){ vec3 s = vec3(0.); float n = 0.; for(int i=-5;i<=5;i++){ float w = exp(-float(i*i)/11.); s += texture2D(map, vUv + go*float(i)*1.35).rgb*w; n += w; } gl_FragColor = vec4(s/n, 1.); }`)
    const last = pass({ map: { value: main.texture }, a: { value: soft[0].texture }, b: { value: wide[0].texture }, k: { value: 0 }, uTime: U.uTime, uAsp: { value: 1 } }, `
      uniform sampler2D map, a, b; uniform float k, uTime, uAsp;
      void main(){ vec3 c = texture2D(map, vUv).rgb;
        c += (texture2D(a, vUv).rgb*.55 + texture2D(b, vUv).rgb*.8)*k;
        c = mix(vec3(dot(c, vec3(.3,.59,.11))), c, 1.08);
        vec2 q = (vUv - .5)*vec2(min(uAsp, 1.5), 1.); c *= 1. - dot(q, q)*.2;
        c += (fract(sin(dot(gl_FragCoord.xy + uTime, vec2(12.9898,78.233)))*43758.5453) - .5)*.016;
        gl_FragColor = vec4(c, 1.); }`)
    const draw = (m, to) => {
      quad.material = m
      renderer.setRenderTarget(to)
      renderer.render(stage, flatCam)
    }
    const spread = (pair, from) => {
      const [w, h] = [pair[0].width, pair[0].height]
      blur.uniforms.map.value = from
      blur.uniforms.go.value.set(1 / w, 0)
      draw(blur, pair[1])
      blur.uniforms.map.value = pair[1].texture
      blur.uniforms.go.value.set(0, 1 / h)
      draw(blur, pair[0])
    }
    return {
      main,
      size: (w, h) => {
        main.setSize(w, h)
        soft.forEach((t) => t.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)))
        wide.forEach((t) => t.setSize(Math.max(2, w >> 4), Math.max(2, h >> 4)))
        last.uniforms.uAsp.value = w / h
      },
      show: (night) => {
        bright.uniforms.uCut.value = mix(0.94, 0.66, night)
        draw(bright, soft[0])
        spread(soft, soft[0].texture)
        spread(wide, soft[0].texture)
        last.uniforms.k.value = mix(0.16, 0.95, night)
        draw(last, null)
      },
      destroy: () => [main, ...soft, ...wide, bright, blur, last, quad.geometry].forEach((o) => o.dispose()),
    }
  })()

  /* ---------- the day ---------- */
  const colors = DAY.map((d) => ({ ...d, c: ['top', 'mid', 'low', 'sea', 'glow'].map((k) => raw(d[k])) }))
  let now = { night: 0, light: 1, sky: 1 }
  const setHour = (h) => {
    let i = 0
    while (i < colors.length - 2 && h > colors[i + 1].h) i++
    const [a, b] = [colors[i], colors[i + 1]]
    const t = clamp((h - a.h) / (b.h - a.h))
    ;[U.uTop, U.uMid, U.uLow, U.uSea, U.uGlow].forEach((u, j) => u.value.copy(a.c[j]).lerp(b.c[j], t))
    const az = mix(a.sun[0], b.sun[0], t) * rad
    const el = mix(a.sun[1], b.sun[1], t) * rad
    U.uSun.value.set(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el))
    U.uSunK.value = step(-9 * rad, 1.5 * rad, el)
    now = { night: mix(a.night, b.night, t), light: mix(a.light, b.light, t), sky: mix(a.sky, b.sky, t) }
    U.uNight.value = now.night
    U.uFog.value = mix(0.0011, 0.00062, now.night)
    // In the dark the light comes from the sea side, so the front of the hotel is never black
    const dark = step(0.5, 0.95, now.night)
    const dir = U.uSun.value.clone()
    dir.y = Math.max(dir.y, 0.16)
    dir.lerp(new T.Vector3(-0.35, 0.62, 0.7), dark).normalize()
    sun.userData.dir = dir
    sun.color.copy(U.uGlow.value).convertSRGBToLinear().lerp(new T.Color(1, 1, 1), 0.32)
    sun.intensity = now.light * 0.86
    hemi.color.copy(U.uMid.value).convertSRGBToLinear().lerp(new T.Color(1, 1, 1), 0.38 * (1 - now.night))
    hemi.groundColor.copy(U.uLow.value).convertSRGBToLinear().lerp(lin('#d9b98a'), 0.45)
    hemi.intensity = now.sky * 0.74
  }

  /* ---------- camera ---------- */
  let width = 1
  let height = 1
  let pixel = 1
  let slow = 0
  let frames = 0
  const pointer = { x: 0, y: 0 }
  const lean = { x: 0, y: 0 }
  let look = 'sea'
  let want = 'sea'
  let shut = 0
  const shotOf = (i) => {
    const s = SHOTS[clamp(i, 0, SHOTS.length - 1)]
    const v = i === 1 ? { ...s, ...BALCONY[look] } : s
    return width < height && s.tall ? { ...v, ...s.tall } : v
  }
  const near = (a, b) => a + ((((b - a) % 360) + 540) % 360) - 180
  const aim = (v, t) => {
    const i = Math.min(SHOTS.length - 2, Math.floor(v))
    const [a, b] = [shotOf(i), shotOf(i + 1)]
    const x = clamp((v - i - 0.06) / 0.88)
    const f = x * x * x * (x * (x * 6 - 15) + 10)
    const drift = calm ? 0 : 1
    const yb = Math.abs(b.yaw - a.yaw) > 200 ? near(a.yaw, b.yaw) : b.yaw
    const lift = Math.sin(f * Math.PI)
    const free = Math.min(1, Math.abs(v - 1) * 3) // the balcony does not swim
    camera.position.set(
      mix(a.p[0], b.p[0], f) + drift * Math.sin(t * 0.11) * 0.9 * free,
      Math.max(2, mix(a.p[1], b.p[1], f) + lift * (i === 0 ? 14 : 7) + drift * Math.sin(t * 0.17) * 0.25 * free),
      mix(a.p[2], b.p[2], f) + drift * Math.cos(t * 0.09) * 0.5 * free,
    )
    const top = Math.abs(mix(a.pitch, b.pitch, f)) > 60 ? 0.25 : 1
    camera.rotation.y = (mix(a.yaw, yb, f) + drift * Math.sin(t * 0.13) * 0.5 - lean.x * 2.4 * top) * rad
    camera.rotation.x = clamp(mix(a.pitch, b.pitch, f) - lean.y * 1.5 * top + (top < 1 ? drift * Math.sin(t * 0.1) * 0.8 : 0), -90, 60) * rad
    const wideFix = width < height ? 1.18 : width / height < 1.45 ? 1.08 : 1
    camera.fov = Math.min(72, mix(a.fov, b.fov, f) * (a.tall && b.tall && width < height ? 1 : wideFix))
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    // the balcony stands around the camera of shot 1
    const on = v > 0.45 && v < 1.55
    balcony.visible = on
    if (on) {
      const s = shotOf(1)
      balcony.position.set(...s.p)
      balcony.rotation.y = s.yaw * rad
      const narrow = Math.min(1, width / height / 1.6)
      balcony.userData.cloth.scale.x = narrow
      balcony.userData.table.position.x = narrow < 1 ? (1 - narrow) * 0.95 : 0
    }
  }

  const size = () => {
    width = canvas.clientWidth || 1
    height = canvas.clientHeight || 1
    pixel = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.6) * (slow ? 0.72 : 1)
    renderer.setPixelRatio(pixel)
    renderer.setSize(width, height, false)
    const [w, h] = [Math.round(width * pixel), Math.round(height * pixel)]
    lens.size(w, h)
    mirror.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1))
    lightPoints.px.value = h * 0.9
    camera.aspect = width / height
    // the moon stands where no words are
    U.uMoon.value.set(width < height ? 0.12 : -0.17, width < height ? 0.5 : 0.37, -1)
  }
  size()

  const up = new T.Vector3()
  const ahead = new T.Vector3()
  const reflect = () => {
    const steep = camera.rotation.x < -1
    SEA.uUse.value = steep ? 0 : 1
    if (steep) return
    mirrorCam.position.copy(camera.position)
    mirrorCam.position.y *= -1
    camera.getWorldDirection(ahead)
    up.set(0, 1, 0).applyQuaternion(camera.quaternion)
    mirrorCam.up.set(up.x, -up.y, up.z)
    mirrorCam.lookAt(mirrorCam.position.x + ahead.x, mirrorCam.position.y - ahead.y, mirrorCam.position.z + ahead.z)
    mirrorCam.projectionMatrix.copy(camera.projectionMatrix)
    mirrorCam.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
    mirrorCam.updateMatrixWorld()
    mirrorCam.matrixWorldInverse.copy(mirrorCam.matrixWorld).invert()
    SEA.uMat.value.multiplyMatrices(mirrorCam.projectionMatrix, mirrorCam.matrixWorldInverse)
    U.uClip.value = 1
    sea.visible = false
    const b = balcony.visible
    balcony.visible = false
    dome.position.copy(mirrorCam.position)
    renderer.setRenderTarget(mirror)
    renderer.render(scene, mirrorCam)
    U.uClip.value = 0
    sea.visible = true
    balcony.visible = b
  }

  return {
    size,
    point: (x, y) => {
      if (!calm) Object.assign(pointer, { x, y })
    },
    /** One more lantern, let go by the visitor */
    wish: () => lanterns.wish(),
    /** What the balcony looks at: the curtains close, the view changes, they open again */
    view: (kind) => {
      if (BALCONY[kind]) want = kind
    },
    /** v = place in the list of shots, hour = time of day, mine = number of lit windows */
    draw: ({ time, dt, hour, v, mine }) => {
      const t = calm ? 40 : time
      U.uTime.value = t
      lean.x += (pointer.x - lean.x) * Math.min(1, dt * 2.4)
      lean.y += (pointer.y - lean.y) * Math.min(1, dt * 2.4)
      if (want !== look) {
        const close = v > 0.55 && v < 1.45 && !calm
        shut = close ? Math.min(1, shut + dt * 2.6) : 1
        if (shut >= 1) {
          look = want
          if (!close) shut = 0
        }
      } else shut = Math.max(0, shut - dt * 1.7)
      U.uShut.value = shut * shut * (3 - 2 * shut)
      setHour(hour)
      U.uOpen.value = step(7.2, 9.4, hour) * (1 - step(18.3, 19.4, hour))
      umbrellas.mesh.castShadow = U.uOpen.value > 0.5
      sea.position.y = calm ? 0 : Math.sin(t * 0.55) * 0.09
      glass.set(now.night, mine, hour)
      people(t, hour)
      boats(t)
      gulls(t, hour < 18.4)
      kites(t, step(14.2, 15.2, hour) * (1 - step(17.9, 18.4, hour)))
      lightPoints.cars(traffic(t))
      lanterns.draw(t, step(20.6, 21.8, hour))
      ;[[-26, 34], [27, 33]].forEach(([x, z], i) => {
        const bx = x + Math.sin(t * 1.1 + i * 2) * 4.5
        const bz = z + Math.cos(t * 0.83 + i) * 2.4
        put(balls, i, bx, beachY(bx, bz) + 0.25 + Math.abs(Math.sin(t * 2.2 + i)) * 1.8, bz, t * 3, hour > 7.5 && hour < 18.6 ? 1 : 0)
      })
      balls.instanceMatrix.needsUpdate = true
      aim(v, t)
      // the shadow follows the camera
      camera.getWorldDirection(ahead)
      const d = camera.rotation.x < -1 ? 0 : Math.min(75, 30 + camera.position.y)
      sun.target.position.set(camera.position.x + ahead.x * d, 0, camera.position.z + ahead.z * d)
      if (v < 0.8 || (v > 4.5 && v < 6.6) || v > 7.6) sun.target.position.set(0, 10, -18)
      sun.position.copy(sun.target.position).addScaledVector(sun.userData.dir, 210)
      sun.target.updateMatrixWorld()
      renderer.shadowMap.needsUpdate = frames % 2 === 0
      reflect()
      dome.position.copy(camera.position)
      renderer.setRenderTarget(lens.main)
      renderer.render(scene, camera)
      lens.show(now.night)
      // A slow computer gets a smaller picture, not a slower page
      frames++
      if (frames > 40 && !slow && dt > 0) {
        U.avg = (U.avg || 0.016) * 0.95 + dt * 0.05
        if (U.avg > 0.03 && frames > 120) {
          slow = 1
          size()
        }
      }
    },
    destroy: () => {
      scene.traverse((o) => {
        o.geometry?.dispose()
        o.material?.dispose?.()
      })
      mirror.dispose()
      lens.destroy()
      renderer.dispose()
    },
  }
}
