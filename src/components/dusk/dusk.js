/*
 * Bay Icon: the quiet world of the design "Still water": one golden dusk, a sea like a mirror,
 * soft hills, and our three places: Sugandha (x = 0), Kolatoli and Sabrang City further south.
 * No crowds, no traffic, no hours of the day. The hotels are the same models as before
 * (src/components/world), with richer glass, light and gold edges.
 * three.js r128 (global THREE) is loaded by DuskScene.tsx before this runs.
 *
 * 1 unit = 1 metre. +z = the sea (west), -z = the hills (east), y = up.
 */
/* global THREE */
import { kolatoli } from '../world/kolatoli.js'
import { plate } from '../world/shapes.js'
import { sugandha } from '../world/sugandha.js'
import { city } from './city.js'
import { CENTRE, SHOTS, SPOTS, ZONE_LIGHT } from './places.js'

const GROUND = 1.7
const MIDDLE = 800 // of the whole coast
const SABRANG0 = CENTRE.b[0]

const NOISE = /* glsl */ `
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+7.1; a*=.5; } return v; }
float shore(vec2 p){ return 10. + 5.*sin(p.x*.0135) + 1.8*sin(p.x*.041); }
float beachY(vec2 p){ return ${GROUND.toFixed(2)} - max(0., p.y - shore(p))*.075; }
`
const shore = (x) => 10 + 5 * Math.sin(x * 0.0135) + 1.8 * Math.sin(x * 0.041)
const beachY = (x, z) => GROUND - Math.max(0, z - shore(x)) * 0.075

/** Colours of the evening. The words of the page stand in front of the plum part of the sky. */
const AIR = { uTop: '#191229', uMid: '#563a57', uLow: '#cf9079', uGlow: '#ffcf98', uSea: '#1f1728' }

const SKY = /* glsl */ `
uniform vec3 uTop, uMid, uLow, uGlow, uSun; uniform float uTime, uNight, uFog, uClip, uGrow; uniform vec4 uSpot; uniform vec2 uSpotB;
float inZone(vec2 p){ vec2 q = abs(p - uSpot.xy) - uSpotB + 26.; return 1. - smoothstep(18., 40., length(max(q, 0.)) + min(max(q.x, q.y), 0.)); }
vec3 skyBase(vec3 d){
  float y = max(d.y, 0.);
  float side = .5 + .5*dot(normalize(d.xz + 1e-5), normalize(uSun.xz));
  vec3 low = mix(uLow, uGlow, .12 + .6*side*side*side);
  vec3 c = mix(low, mix(uMid, uLow, .42), smoothstep(0., .07, y));
  c = mix(c, uMid, smoothstep(.035, .16, y));
  c = mix(c, uTop, smoothstep(.14, .62, y));
  float s = max(dot(d, uSun), 0.);
  return mix(c, uGlow, clamp(pow(s, 14.)*.35 + pow(s, 120.)*.4, 0., 1.));
}
vec3 far(vec3 c, vec3 w, vec3 eye){
  vec3 v = w - eye; float l = length(v);
  float f = 1. - exp(-pow(l*uFog, 1.4));
  return mix(c, skyBase(normalize(vec3(v.x, max(v.y, 0.)*.7, v.z))), f*.94);
}
`
/** Day colours of the hotel models that are too bright for the evening */
const EVENING = { '#6fa64f': '#3c4a2b', '#efe2cc': '#b9a48f', '#e9ddc9': '#8d7c70', '#efe6d8': '#a3917f', '#bd8854': '#8a5f3e', '#c39562': '#8a5f3e', '#b27c4a': '#85593a' }

/** One zone of the city in the light, the rest sinks into the dusk */
const SPOT = /* glsl */ `
if(uSpot.w > .004){ float inn = inZone(vW.xz); float g0 = dot(gl_FragColor.rgb, vec3(.3,.59,.11));
  gl_FragColor.rgb = mix(gl_FragColor.rgb, mix(vec3(g0)*vec3(.33,.26,.38) + vec3(.012,.008,.02), gl_FragColor.rgb*1.1, inn), uSpot.w); }
`

export const Dusk = (canvas, { small = false, calm = false } = {}) => {
  const T = THREE
  const lin = (hex) => new T.Color(hex).convertSRGBToLinear()
  const raw = (hex) => new T.Color(hex)
  const mix = (a, b, t) => a + (b - a) * t
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
  const soft = (a, b, x) => {
    const t = clamp((x - a) / (b - a))
    return t * t * (3 - 2 * t)
  }
  let seed = 11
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
  let stage = scene // new things are added here: the coast, or one of the places
  const camera = new T.PerspectiveCamera(40, 1, 1, 3200)
  camera.layers.enable(1)

  const sunDir = new T.Vector3(-0.62, 0.2, 0.76).normalize()
  const U = {
    ...Object.fromEntries(Object.entries(AIR).map(([k, v]) => [k, { value: raw(v) }])),
    uSun: { value: sunDir },
    uTime: { value: 0 },
    uNight: { value: 0.72 },
    uFog: { value: 0.00085 },
    uClip: { value: 0 },
    uGrow: { value: 1e4 },
    uSpot: { value: new T.Vector4(0, 0, 0, 0) },
    uSpotB: { value: new T.Vector2(50, 50) },
  }

  /* ---------- light: a last warm light from the sea, violet air from above ---------- */
  const hemi = new T.HemisphereLight(lin('#b6a3c6'), lin('#a87a68'), 0.6)
  const sun = new T.DirectionalLight(lin('#ffd8bc'), 0.72)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  sun.shadow.bias = -0.0006
  scene.add(hemi, sun, sun.target)
  let shadowSize = 0
  const shadowFor = (r, x, z) => {
    if (r !== shadowSize) {
      shadowSize = r
      Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 10, far: r * 5 })
      sun.shadow.camera.updateProjectionMatrix()
      sun.shadow.normalBias = r / 420
    }
    sun.target.position.set(x, 10, z)
    sun.position.copy(sun.target.position).addScaledVector(new T.Vector3(-0.56, 0.42, 0.71).normalize(), r * 2.5)
    sun.target.updateMatrixWorld()
  }

  /* ---------- materials ---------- */
  const matte = (o = {}, { head = '', move = '', tint = '', paint = '', vary = '', shine = '' } = {}) => {
    const m = new T.MeshStandardMaterial({ roughness: 0.86, vertexColors: true, ...o })
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, U)
      s.vertexShader = s.vertexShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform float uTime, uNight;\n${vary}\n${head}`)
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
  const shader = (o, uniforms = {}) => new T.ShaderMaterial({ ...o, uniforms: { ...U, ...uniforms } })

  /* ---------- small geometry kit: many coloured pieces become one mesh ---------- */
  const BOX = new T.BoxGeometry(1, 1, 1)
  const BALL = new T.IcosahedronGeometry(1, 1)
  const cyl = (a, b, h, n = 8) => new T.CylinderGeometry(a, b, h, n)
  const kit = () => {
    const pos = []
    const nor = []
    const col = []
    const tag = []
    const o = new T.Object3D()
    const api = {
      add: (g, color, { at = [0, 0, 0], turn = [0, 0, 0], size = [1, 1, 1], part = 0 } = {}) => {
        const n = g.index ? g.toNonIndexed() : g.clone()
        o.position.set(...at)
        o.rotation.set(...turn)
        o.scale.set(...size)
        o.updateMatrix()
        n.applyMatrix4(o.matrix)
        const c = lin(EVENING[color] || color)
        const [p, q] = [n.attributes.position, n.attributes.normal]
        for (let i = 0; i < p.count; i++) {
          pos.push(p.getX(i), p.getY(i), p.getZ(i))
          nor.push(q.getX(i), q.getY(i), q.getZ(i))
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
  const o3 = new T.Object3D()
  const many = (g, m, n, { shadow = true, mirror = false, colors } = {}) => {
    const mesh = new T.InstancedMesh(g, m, n)
    mesh.frustumCulled = false
    mesh.castShadow = mesh.receiveShadow = shadow
    if (mirror) mesh.layers.set(1)
    g.setAttribute('aPhase', new T.InstancedBufferAttribute(new Float32Array(n).map(() => rnd(100)), 1))
    if (colors) for (let i = 0; i < n; i++) mesh.setColorAt(i, lin(colors(i)))
    stage.add(mesh)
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
    stage.add(mesh)
    return mesh
  }

  /* ---------- sky ---------- */
  const dome = new T.Mesh(
    new T.SphereGeometry(2600, 32, 20),
    shader({
      side: T.BackSide,
      depthWrite: false,
      vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: `varying vec3 vD; ${NOISE}${SKY}
      void main(){
        vec3 d = normalize(vD); vec3 c = skyBase(d);
        // a few long, thin clouds, lit from below
        vec2 q = d.xz/(max(d.y, .02) + .16);
        float n = fbm(vec2(q.x*.55, q.y*1.7) + uTime*.0035);
        float cl = smoothstep(.52, .86, n)*smoothstep(.03, .16, d.y)*(1. - smoothstep(.3, .7, d.y));
        c = mix(c, mix(uLow, uGlow, .35), cl*.34);
        // the first stars
        vec2 g = d.xz/(d.y + .45)*80.; vec2 id = floor(g); float r = hash(id);
        vec2 f = fract(g) - .5 - (vec2(hash(id + 3.1), hash(id + 7.7)) - .5)*.7;
        c += vec3(1., .94, .9)*step(.965, r)*smoothstep(.07, 0., length(f))*(.5 + .3*sin(uTime*(.6 + r) + r*60.))*smoothstep(.24, .6, d.y);
        gl_FragColor = vec4(c, 1.);
      }`,
    }),
  )
  dome.renderOrder = -10
  dome.frustumCulled = false
  dome.layers.set(1)
  scene.add(dome)

  /* ---------- hills, ground, beach ---------- */
  {
    const g = new T.PlaneGeometry(5600, 900, 260, 34)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    const c = new Float32Array(p.count * 3)
    const flat = (x) => soft(SABRANG0 - 460, SABRANG0 - 250, x) * (1 - soft(SABRANG0 + 270, SABRANG0 + 480, x))
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + MIDDLE
      const z = p.getZ(i) // +450 near … -450 far
      const t = clamp((390 - z) / 640)
      const range = 0.55 + 0.45 * Math.sin(z * 0.013 + x * 0.002)
      const h = (62 + 34 * Math.sin(x * 0.0043 + 1) + 24 * Math.sin(x * 0.0102 + z * 0.006) + 9 * Math.sin(x * 0.031 + z * 0.02)) * soft(0, 1, t) * (0.7 + 0.6 * range) * (1 - 0.55 * flat(x))
      p.setY(i, h * (1 - flat(x) * (1 - soft(0.3, 0.7, t))) - flat(x) * 2)
      const k = lin(pick(['#2c3034', '#313436', '#292c31']))
      c.set([k.r, k.g, k.b], i * 3)
    }
    g.setAttribute('color', new T.BufferAttribute(c, 3))
    g.computeVertexNormals()
    const hills = one(g, plain, { shadow: false })
    hills.position.set(MIDDLE, 0.6, -640)
  }
  {
    // garden ground up to the beach: quiet grass
    const g = new T.PlaneGeometry(5200, 560)
    g.rotateX(-Math.PI / 2)
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(12).fill(1), 3))
    const ground = one(
      g,
      matte({}, {
        paint: `float edge = vW.z - shore(vW.xz) + 7.6;
          if(edge > 0.) discard;
          float a = noise(vW.xz*.045)*.6 + noise(vW.xz*.4)*.4; diffuseColor.rgb = mix(vec3(.026,.036,.024), vec3(.055,.066,.036), a);`,
      }),
    )
    ground.castShadow = false
    ground.position.set(MIDDLE, GROUND - 0.02, -262)
  }
  {
    const g = new T.PlaneGeometry(5200, 110, 520, 34)
    g.rotateX(-Math.PI / 2)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) {
      p.setX(i, p.getX(i) + MIDDLE)
      const z = p.getZ(i) + 48
      p.setZ(i, z)
      p.setY(i, beachY(p.getX(i), z) - 0.06)
    }
    g.computeVertexNormals()
    g.setAttribute('color', new T.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3))
    const beach = one(
      g,
      matte({}, {
        paint: `float grain = noise(vW.xz*1.3)*.4 + noise(vW.xz*.16)*.6;
          vec3 sand = mix(vec3(.36,.27,.22), vec3(.46,.36,.30), grain);
          diffuseColor.rgb = mix(sand, sand*vec3(.36,.32,.38), smoothstep(.55, .02, vW.y));`,
      }),
    )
    beach.castShadow = false
  }

  /* ---------- the sea: a mirror that breathes ---------- */
  const mirror = new T.WebGLRenderTarget(8, 8, { encoding: T.sRGBEncoding })
  const mirrorCam = new T.PerspectiveCamera()
  mirrorCam.layers.set(1)
  const SEA = { uMirror: { value: mirror.texture }, uMat: { value: new T.Matrix4() } }
  const sea = new T.Mesh(
    new T.PlaneGeometry(7600, 2600),
    shader(
      {
        transparent: true,
        vertexShader: `uniform mat4 uMat; varying vec3 vW; varying vec4 vM;
          void main(){ vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vM = uMat*w; gl_Position = projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `varying vec3 vW; varying vec4 vM; uniform vec3 uSea; uniform sampler2D uMirror;
        ${NOISE}${SKY}
        float swell(vec2 p){ float t = uTime;
          return noise(p*vec2(.05,.12) + vec2(t*.06, t*.1))*1.3 + noise(p*vec2(.22,.5) - vec2(t*.12, -t*.16))*.42 + noise(p*vec2(.8,1.7) + vec2(-t*.25, t*.3))*.12; }
        vec3 look(vec2 uv){ return texture2D(uMirror, clamp(uv, .002, .998)).rgb; }
        void main(){
          vec3 v = cameraPosition - vW; float l = length(v); v /= l; vec2 p = vW.xz;
          float e = .2 + l*.004; float h = swell(p); float still = 1./(1. + l*.0035);
          vec2 g = vec2(swell(p + vec2(e,0.)) - h, swell(p + vec2(0.,e)) - h)/e;
          vec3 n = normalize(vec3(-g.x*.15*still, 1., -g.y*.15*still));
          float depth = vW.y - beachY(p);
          float fr = .2 + .8*pow(1. - max(dot(n, v), 0.), 2.6);
          vec2 uv = vM.xy/vM.w*.5 + .5 + n.xz*vec2(.10,.30);
          // long, soft reflections
          vec3 mir = look(uv)*.5 + look(uv + vec2(.0008,.0026))*.25 + look(uv - vec2(.0008,.0026))*.25;
          vec3 body = mix(uSea*1.9 + vec3(.05,.03,.02), uSea, smoothstep(.0, 2.4, depth));
          vec3 c = mix(body, mir*vec3(.96,.93,.97), clamp(fr, 0., .93));
          vec3 r = reflect(-v, normalize(vec3(-g.x*.5, 1., -g.y*.5)));
          c += uGlow*pow(max(dot(normalize(vec3(r.x, abs(r.y)*.4, r.z)), normalize(vec3(uSun.x, uSun.y*.4, uSun.z))), 0.), 90.)*.35;
          // one thin line of foam on the sand, coming and going slowly
          float reach = .10 + .07*sin(uTime*.45 + p.x*.05 + noise(vec2(p.x*.12, uTime*.08))*4.);
          float foam = smoothstep(reach, reach*.35, depth)*(.35 + .65*noise(p*2.4 + uTime*.12))*smoothstep(-.01, .02, depth);
          c = mix(c, vec3(.93,.80,.74), foam*.5);
          float a = max(smoothstep(0., .55, depth), foam*.6)*smoothstep(-.01, .03, depth);
          gl_FragColor = vec4(far(c, vW, cameraPosition), a);
        }`,
      },
      SEA,
    ),
  )
  sea.rotation.x = -Math.PI / 2
  sea.position.set(MIDDLE, 0, 1300 + 8)
  sea.renderOrder = 2
  scene.add(sea)

  /* ---------- helpers for the places ---------- */
  /** White, wood and stone of the houses: warm light under every balcony */
  const house = matte({ side: T.DoubleSide, roughness: 0.7 }, {
    vary: 'varying vec3 vNw;',
    move: 'vNw = normalize(mat3(modelMatrix)*objectNormal);',
    shine: `float under = smoothstep(-.35, -.8, vNw.y); float wall = 1. - abs(vNw.y);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.,.77,.50), under*.58);
      gl_FragColor.rgb += vec3(.10,.05,.025)*wall;`,
  })
  const pane = {
    vertexShader: 'varying vec3 vW; varying vec2 vU; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
  }
  const water = ({ x, y, z, line }) => {
    const m = one(plate(line, 0.05), shader({
      ...pane,
      fragmentShader: `varying vec3 vW; ${NOISE}${SKY} void main(){ if(uClip>.5 && vW.y<0.) discard; float n=noise(vW.xz*.42+uTime*.16)*noise(vW.xz*.7-uTime*.12);
        vec3 v=normalize(vW-cameraPosition); vec3 r=reflect(v,normalize(vec3(n*.12-.03,1.,n*.1-.03))); float f=.12+.88*pow(1.-max(-v.y,0.),3.);
        vec3 c=mix(vec3(.05,.27,.32),vec3(.20,.55,.56),smoothstep(.05,.7,n)*.6+.1); c=mix(c,skyBase(normalize(vec3(r.x,abs(r.y),r.z))),f*.8);
        gl_FragColor=vec4(c,1.); ${SPOT} gl_FragColor.rgb=far(gl_FragColor.rgb,vW,cameraPosition); }`,
    }), { shadow: false })
    m.position.set(x, y, z)
    return m
  }
  const fall = ({ x, z, w, top, low, turn = 0 }) => {
    const g = new T.PlaneGeometry(w, top - low, 24, 4)
    const p = g.attributes.position
    for (let i = 0; i < p.count; i++) p.setZ(i, -Math.pow((p.getX(i) * 2) / w, 2) * 0.9 + (0.5 - p.getY(i) / (top - low)) * 0.35)
    const m = one(g, shader({
      ...pane, side: T.DoubleSide, transparent: true,
      fragmentShader: `varying vec3 vW; varying vec2 vU; ${NOISE}${SKY} void main(){
        float a=noise(vec2(vU.x*34., vU.y*2.2+uTime*1.3)); float b=noise(vec2(vU.x*96., vU.y*5.+uTime*2.2)); float k=a*.6+b*.4;
        vec3 c=mix(vec3(.62,.55,.58),vec3(1.,.95,.90),smoothstep(.3,.72,k)); c=mix(c,vec3(1.,.80,.52),(1.-vU.y)*.55);
        gl_FragColor=vec4(far(c,vW,cameraPosition), .74+.26*smoothstep(.25,.6,k)); }`,
    }), { shadow: false })
    m.position.set(x, (top + low) / 2, z)
    m.rotation.y = turn
  }

  const serif = getComputedStyle(document.body).getPropertyValue('--font-marcellus').trim() || 'Georgia'
  const sign = (text, { w, h, x, y, z, size, turn = 0 }) => {
    const c = document.createElement('canvas')
    c.width = 1024
    c.height = Math.round((1024 * h) / w)
    const q = c.getContext('2d')
    Object.assign(q, { fillStyle: '#fff', textAlign: 'center', textBaseline: 'middle', font: `400 ${size}px ${serif}, Georgia, serif` })
    if ('letterSpacing' in q) q.letterSpacing = '12px'
    q.fillText(text, 512, c.height / 2 + size * 0.05, 1000)
    const map = new T.CanvasTexture(c)
    map.anisotropy = 8
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      shader({
        ...pane, transparent: true,
        fragmentShader: `varying vec2 vU; varying vec3 vW; uniform sampler2D map; ${SKY}
          void main(){ float a=texture2D(map,vU).a; if(a<.02) discard; gl_FragColor=vec4(far(vec3(1.,.86,.62),vW,cameraPosition),a); }`,
      }, { map: { value: map } }),
    )
    m.position.set(x, y, z)
    m.rotation.y = turn
    m.layers.set(1)
    m.renderOrder = 1
    stage.add(m)
  }

  /** All windows of one hotel: { x, y, z, turn, w, h, face }. Behind the glass is a real little
      room (drawn in the shader): ceiling light, wooden floor, a bed wall with two lamps. */
  const glassOf = (windows) => {
    const n = windows.length
    const g = new T.PlaneGeometry(1, 1)
    const info = new Float32Array(n * 3)
    windows.forEach((w, i) => {
      const r = rnd()
      info.set([w.w, w.h, w.face === 2 ? 2 : r < 0.74 ? 1 : 0.2 + r * 0.2], i * 3)
    })
    g.setAttribute('aInfo', new T.InstancedBufferAttribute(info, 3))
    const mesh = new T.InstancedMesh(
      g,
      shader({
        vertexShader: `attribute vec3 aInfo; varying float vR; varying vec2 vU; varying vec3 vW, vN, vT, vI;
          void main(){ vU=uv; vI=aInfo; vR=fract(instanceMatrix[3].x*3.17+instanceMatrix[3].y*7.31+instanceMatrix[3].z);
          vec4 w=modelMatrix*instanceMatrix*vec4(position,1.); vW=w.xyz; mat3 m=mat3(modelMatrix)*mat3(instanceMatrix);
          vec3 X=normalize(m[0]), Y=normalize(m[1]), Z=normalize(m[2]); vN=Z; vec3 e=w.xyz-cameraPosition; vT=vec3(dot(e,X),dot(e,Y),dot(e,Z));
          gl_Position=projectionMatrix*viewMatrix*w; }`,
        fragmentShader: `varying float vR; varying vec2 vU; varying vec3 vW, vN, vT, vI; ${SKY}
          void main(){
            if(uClip>.5 && vW.y<0.) discard;
            float hall=step(1.5,vI.z); float on=min(vI.z,1.);
            vec3 rd=normalize(vT); rd.z=min(rd.z,-.02); vec2 s=vI.xy*.5; vec2 p=(vU-.5)*vI.xy; float D=mix(4.6,8.5,hall);
            vec3 k=vec3((sign(rd.x)*s.x-p.x)/rd.x,(sign(rd.y)*s.y-p.y)/rd.y,-D/rd.z); float t=min(k.x,min(k.y,k.z)); vec3 q=vec3(p,0.)+rd*t; float deep=clamp(-q.z/D,0.,1.);
            vec3 tone=mix(vec3(1.,.70,.40),vec3(1.,.82,.58),vR);
            vec3 c;
            if(t==k.z){ // the wall at the back
              float lamp=exp(-14.*dot(q.xy-vec2(-.95,-.25),q.xy-vec2(-.95,-.25)))+exp(-14.*dot(q.xy-vec2(.95,-.25),q.xy-vec2(.95,-.25)));
              float bed=step(abs(q.x),1.05)*step(q.y,-.42)*(1.-hall);
              c=mix(vec3(.52,.37,.25),vec3(.34,.22,.15),step(.92,fract(q.x*2.4)))*(.75+.5*smoothstep(-1.,1.3,q.y)); c=mix(c,vec3(.80,.70,.60),bed*.8); c+=vec3(1.,.72,.40)*lamp*.75*(1.-hall)+vec3(.35,.22,.10)*hall;
            } else if(t==k.y) c=rd.y>0. ? vec3(1.,.90,.74)*(.72+.45*smoothstep(.62,1.,max(deep,abs(q.x)/s.x))) : mix(vec3(.38,.24,.15),vec3(.43,.28,.18),step(.5,fract(q.x*2.3)))*(.55+.4*deep);
            else c=vec3(.66,.49,.34)*(.55+.5*deep);
            c*=tone*mix(1.12,1.35,hall);
            // curtains at both sides
            float open=mix(.30+.16*fract(vR*9.1),.5,hall); float cur=smoothstep(open,open+.012,abs(vU.x-.5)); float fold=.78+.22*sin(vU.x*70.+vR*9.);
            c=mix(c,vec3(.96,.72,.48)*fold*.86,cur*.86);
            c*=mix(.13,1.,smoothstep(.15,.95,on)); c+=vec3(.05,.035,.05)*(1.-on);
            // the sky in the glass
            vec3 v=normalize(vW-cameraPosition), N=normalize(vN); vec3 r=reflect(v,N); r.y=abs(r.y); float f=.06+.94*pow(1.-max(dot(-v,N),0.),3.6);
            c=mix(c,skyBase(normalize(r)),clamp(f,0.,.86)*.9);
            float bar=step(vU.x,.016)+step(.984,vU.x)+step(vU.y,.02)+step(.975,vU.y)+step(.49,vU.x)*step(vU.x,.51)*hall;
            c=mix(c,vec3(.33,.22,.14),clamp(bar,0.,1.)*.9);
            gl_FragColor=vec4(far(c,vW,cameraPosition),1.);
          }`,
      }),
      n,
    )
    windows.forEach((w, i) => put(mesh, i, w.x, w.y, w.z, w.turn, [w.w, w.h, 1]))
    mesh.frustumCulled = false
    mesh.layers.set(1)
    stage.add(mesh)
    return null
  }

  /** Edge of a floor: a thin gold line and a glass rail with a gold handrail */
  let rails = null
  const edge = (line, y, { rail = true, h = 1.02, band = 0.92 } = {}) => {
    const [cx, cz] = line.reduce((s, [x, z]) => [s[0] + x / line.length, s[1] + z / line.length], [0, 0])
    const strip = (list, out, y1, y2) => {
      for (let i = 0; i < line.length; i++) {
        const [a, b] = [line[i], line[(i + 1) % line.length]]
        const [dx, dz] = [b[0] - a[0], b[1] - a[1]]
        const l = Math.hypot(dx, dz) || 1
        const s = Math.sign(dz * (a[0] - cx) - dx * (a[1] - cz)) || 1
        const [nx, nz] = [(dz / l) * out * s, (-dx / l) * out * s]
        const [ax, az, bx, bz] = [a[0] + nx, a[1] + nz, b[0] + nx, b[1] + nz]
        list.push(ax, y1, az, bx, y1, bz, bx, y2, bz, ax, y1, az, bx, y2, bz, ax, y2, az)
      }
    }
    strip(rails.gold, 0.05, y - 0.02, y + 0.1)
    if (rail) {
      strip(rails.glass, -0.16, y + band, y + band + h)
      strip(rails.gold, -0.13, y + band + h - 0.05, y + band + h + 0.04)
    }
  }
  const raise = () => {
    const made = (list) => {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(list, 3))
      g.computeVertexNormals()
      return g
    }
    const line = one(made(rails.gold), shader({
      side: T.DoubleSide,
      vertexShader: pane.vertexShader,
      fragmentShader: `varying vec3 vW; ${SKY} void main(){ if(uClip>.5 && vW.y<0.) discard; gl_FragColor=vec4(far(vec3(.93,.68,.40),vW,cameraPosition),1.); }`,
    }), { shadow: false })
    line.renderOrder = 1
    const glass = one(made(rails.glass), shader({
      side: T.DoubleSide, transparent: true, depthWrite: false,
      vertexShader: 'varying vec3 vW, vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normal; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: `varying vec3 vW, vN; ${SKY} void main(){ if(uClip>.5 && vW.y<0.) discard; vec3 v=normalize(vW-cameraPosition), N=normalize(vN); if(dot(v,N)>0.) N=-N;
        vec3 r=reflect(v,N); r.y=abs(r.y); float f=.1+.9*pow(1.-max(dot(-v,N),0.),3.); gl_FragColor=vec4(far(mix(vec3(.90,.72,.62),skyBase(normalize(r)),.75),vW,cameraPosition),clamp(.10+f*.55,0.,.7)); }`,
    }), { shadow: false })
    glass.renderOrder = 3
  }

  /* bushes on the terraces, round garden trees, palms */
  const green = {}
  {
    // a ball that is not quite round
    const leaves = new T.IcosahedronGeometry(1, 2)
    {
      const p = leaves.attributes.position
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)]
        const q = 1 + 0.16 * Math.sin(x * 9 + y * 4) * Math.cos(z * 8 - y * 5) + 0.07 * Math.sin(y * 17 + x * 13)
        p.setXYZ(i, x * q, y * q, z * q)
      }
      leaves.setAttribute('normal', p.clone()) // soft light, no edges
    }
    const b = kit()
    for (const [x, y, z, r, c] of [[0, 0.1, 0, 0.7, '#55663f'], [0.6, 0.02, 0.1, 0.5, '#66774a'], [-0.6, 0, -0.1, 0.55, '#465738']])
      b.add(BALL, c, { at: [x, y, z], size: [r, r * 0.62, r * 0.75], turn: [x, z * 5, y * 3] })
    const bush = b.done()
    const leaf = matte({}, { head: 'attribute float aPhase;', move: 'transformed.x += position.y*sin(uTime*.9+aPhase)*.03;' })
    green.bushes = (list) => {
      const l = list.filter((_, i) => (small ? i % 3 === 0 : i % 3 < 2))
      const mesh = many(bush.clone(), leaf, l.length, { colors: () => pick(['#ffffff', '#dfe6c2', '#c3cfae']) })
      l.forEach(([x, y, z, s], i) => put(mesh, i, x, y, z, rnd(6), [s * 1.2, s * 0.78, s * 0.78]))
    }
    const t = kit().add(cyl(0.16, 0.28, 3.6, 6), '#5d4a3b', { at: [0, 1.8, 0] })
    for (const [x, y, z, r, c] of [[0, 4.9, 0, 1.9, '#39482f'], [1.4, 4.1, 0.4, 1.3, '#44533a'], [-1.3, 4.2, -0.5, 1.4, '#334230'], [0.2, 4, 1.35, 1.25, '#3f4e35'], [-0.3, 6.1, -0.2, 1.25, '#4b5b3b'], [0.8, 5.5, -1, 1.2, '#3a4931'], [-1, 5.4, 0.9, 1.1, '#465539']])
      t.add(leaves, c, { at: [x, y, z], size: [r, r * 0.86, r], turn: [x * 3, y, z * 4] })
    const tree = t.done()
    green.trees = (list, shine = '') => {
      const m = matte({}, { shine, paint: 'diffuseColor.rgb *= .62 + .76*noise(vW.xz*2.6 + vW.y*3.1);', head: 'attribute float aPhase;', move: 'float hi = smoothstep(2.,7.,position.y); transformed.x += hi*sin(uTime*.6+aPhase)*.07; vColor *= .42 + .75*smoothstep(2.6, 7., position.y);' })
      const mesh = many(tree.clone(), m, list.length, { mirror: true, colors: () => pick(['#ffffff', '#dcdcc4', '#c4ccb6', '#e2d6bc']) })
      list.forEach(([x, y, z, s], i) => put(mesh, i, x, y, z, rnd(6), s))
    }
    // palms
    const k = kit()
    let x = 0
    for (let i = 0; i < 7; i++) {
      x = 0.034 * i * i
      k.add(cyl(0.15 + (6 - i) * 0.012, 0.18 + (6 - i) * 0.016, 1.34, 7), '#6f5642', { at: [x, 0.62 + i * 1.24, 0], turn: [0, 0, -0.035 * i] })
    }
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * Math.PI * 2 + (i % 2) * 0.2
      const lift = i % 2 ? 0.62 : 0.2
      const pos = []
      const P = (u, side) => {
        const r = u * 3.9
        const w = side * Math.sin(Math.min(1, u * 1.05 + 0.08) * Math.PI) * 0.46
        return [Math.cos(a) * r - Math.sin(a) * w, lift * r * 0.9 - 0.2 * r * r - Math.abs(w) * 0.6, Math.sin(a) * r + Math.cos(a) * w]
      }
      for (let j = 0; j < 7; j++)
        for (const s of [-1, 1]) {
          const [t1, t2] = [j / 7, (j + 1) / 7]
          ;[P(t1, 0), P(t2, 0), P(t2, s), P(t1, 0), P(t2, s), P(t1, s)].forEach((v) => pos.push(...v))
        }
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
      g.computeVertexNormals()
      k.add(g, i % 3 ? '#4f6343' : '#65764b', { at: [x + 0.2, 8.5, 0], part: 1 })
    }
    const palm = k.done()
    const look = matte({ side: T.DoubleSide }, {
      head: 'attribute float aPhase, aPart;',
      move: `float hi = smoothstep(1., 9., position.y); transformed.x += hi*hi*sin(uTime*.6 + aPhase)*.22;
        transformed.y += aPart*sin(uTime*1.1 + position.x*1.4 + position.z*1.1 + aPhase)*.05*length(position.xz)*.4;`,
    })
    green.palms = (list) => {
      const mesh = many(palm.clone(), look, list.length, { mirror: true })
      list.forEach(([a, z, s], i) => put(mesh, i, a, z > shore(a) ? beachY(a, z) - 0.1 : GROUND, z, rnd(6), s))
    }
  }

  /* points that glow: lamps, light strings */
  const uPx = { value: 1000 }
  const lights = (list) => {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(list.flatMap(([x, y, z]) => [x, y, z]), 3))
    g.setAttribute('aCol', new T.Float32BufferAttribute(list.flatMap(([, , , , c, k]) => {
      const q = raw(c)
      return [q.r * k, q.g * k, q.b * k]
    }), 3))
    g.setAttribute('aSize', new T.Float32BufferAttribute(list.map((l) => l[3]), 1))
    const mesh = new T.Points(g, shader({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending,
      vertexShader: `attribute vec3 aCol; attribute float aSize; uniform float uPx; ${SKY} varying vec3 vC;
        void main(){ vec4 q = modelViewMatrix*vec4(position,1.); vC = aCol*.62*mix(1., mix(.1, 1.15, inZone(position.xz)), uSpot.w);
        gl_Position = projectionMatrix*q; gl_PointSize = clamp(aSize*1.25*uPx/-q.z, 0., uPx*.09); }`,
      fragmentShader: 'varying vec3 vC; void main(){ float r=length(gl_PointCoord-.5)*2.; float a=pow(max(1.-r,0.),2.6)*.55+smoothstep(.2,.06,r)*.8; gl_FragColor=vec4(vC*a,1.); }',
    }, { uPx }))
    mesh.frustumCulled = false
    mesh.layers.set(1)
    mesh.renderOrder = 5
    stage.add(mesh)
  }

  /* ---------- the coast between the places: a promenade with low lamps, trees, a few palms ---------- */
  {
    const walk = kit()
    const pos = []
    for (let x = -900; x < 2400; x += 8) {
      const [a, b] = [shore(x) - 7.6, shore(x + 8) - 7.6]
      pos.push(x, 0, a - 1.8, x, 0, a + 1.8, x + 8, 0, b + 1.8, x, 0, a - 1.8, x + 8, 0, b + 1.8, x + 8, 0, b - 1.8)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    g.computeVertexNormals()
    walk.add(g, '#b59c86', { at: [0, GROUND + 0.05, 0] })
    one(walk.done())
    const lamps = []
    for (let x = -700; x < 2200; x += 22) lamps.push([x, GROUND + 0.7, shore(x) - 5.2, 2.6, '#ffc887', 0.8])
    lights(lamps)
    const far = []
    const free = (x, z) => (Math.abs(x) < 78 && z > -84) || (Math.abs(x - 560) < 92 && z > -104) || Math.abs(x - SABRANG0) < 262
    for (let i = 0; i < (small ? 420 : 1100); i++) {
      const [x, z] = [rnd(-760, 2300), -20 - Math.pow(rnd(), 1.9) * 260]
      if (!free(x, z)) far.push([x, GROUND - 0.3, z, rnd(0.9, 1.9)])
    }
    green.trees(far)
    const palms = []
    for (let x = -640; x < 2200; x += 34) if (![0, 560, SABRANG0].some((c) => Math.abs(x - c) < (c === SABRANG0 ? 250 : 66))) palms.push([x + rnd(-12, 12), shore(x) - rnd(11, 20), rnd(1, 1.5)])
    green.palms([...palms, [-58, -2, 1.25], [-66, -9, 1.4], [60, -3, 1.3], [69, -10, 1.45], [72, 1, 1.1]])
  }

  /* ---------- the three places; each is built when somebody comes near ---------- */
  const W = { T, U, kit, one, many, put, matte, house, shader, lin, water, fall, sign, glassOf, green, rnd, pick, cyl, BOX, BALL, GROUND, NOISE, SKY, SPOT, edge, small, quiet: true, stand: () => {}, lights }
  const PLACES = {
    s: { x: 0, make: () => sugandha(W, 0) },
    k: { x: 560, make: () => kolatoli(W, 560) },
    b: { x: SABRANG0, make: () => city(W, SABRANG0) },
  }
  const need = (shot) => {
    const p = PLACES[shot?.[0]]
    if (!p || p.group) return
    p.group = new T.Group()
    stage = p.group
    rails = { gold: [], glass: [] }
    Object.assign(p, p.make())
    if (rails.gold.length) raise()
    stage = scene
    scene.add(p.group)
  }

  /* ---------- the picture: soft glow, a little film ---------- */
  const lens = (() => {
    const flatCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2))
    quad.frustumCulled = false
    const room = new T.Scene()
    room.add(quad)
    const pass = (uniforms, f) =>
      new T.ShaderMaterial({
        uniforms, depthTest: false, depthWrite: false, blending: T.NoBlending,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
        fragmentShader: `varying vec2 vUv; ${f}`,
      })
    const main = new T.WebGLMultisampleRenderTarget(4, 4, { encoding: T.sRGBEncoding })
    const near = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, { depthBuffer: false }))
    const wide = [0, 1].map(() => new T.WebGLRenderTarget(4, 4, { depthBuffer: false }))
    const bright = pass({ map: { value: main.texture } }, `uniform sampler2D map;
      void main(){ vec3 c = texture2D(map, vUv).rgb; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c*smoothstep(.78, 1., l), 1.); }`)
    const blur = pass({ map: { value: null }, go: { value: new T.Vector2() } }, `uniform sampler2D map; uniform vec2 go;
      void main(){ vec3 s = vec3(0.); float n = 0.; for(int i=-5;i<=5;i++){ float w = exp(-float(i*i)/11.); s += texture2D(map, vUv + go*float(i)*1.35).rgb*w; n += w; } gl_FragColor = vec4(s/n, 1.); }`)
    const last = pass({ map: { value: main.texture }, a: { value: near[0].texture }, b: { value: wide[0].texture }, uTime: U.uTime }, `
      uniform sampler2D map, a, b; uniform float uTime;
      void main(){ vec3 c = texture2D(map, vUv).rgb;
        c += texture2D(a, vUv).rgb*.12 + texture2D(b, vUv).rgb*.24;
        c = mix(c, c*c*(3. - 2.*c), .28); c = mix(vec3(dot(c, vec3(.3,.59,.11))), c, 1.05);
        vec2 q = vUv - .5; c *= 1. - dot(q, q)*.34;
        c += (fract(sin(dot(gl_FragCoord.xy + uTime, vec2(12.9898,78.233)))*43758.5453) - .5)*.014;
        gl_FragColor = vec4(c, 1.); }`)
    const draw = (m, to) => {
      quad.material = m
      renderer.setRenderTarget(to)
      renderer.render(room, flatCam)
    }
    const spread = (pair, from) => {
      blur.uniforms.map.value = from
      blur.uniforms.go.value.set(1 / pair[0].width, 0)
      draw(blur, pair[1])
      blur.uniforms.map.value = pair[1].texture
      blur.uniforms.go.value.set(0, 1 / pair[0].height)
      draw(blur, pair[0])
    }
    return {
      main,
      size: (w, h) => {
        main.setSize(w, h)
        near.forEach((t) => t.setSize(Math.max(2, w >> 2), Math.max(2, h >> 2)))
        wide.forEach((t) => t.setSize(Math.max(2, w >> 4), Math.max(2, h >> 4)))
      },
      show: () => {
        draw(bright, near[0])
        spread(near, near[0].texture)
        spread(wide, near[0].texture)
        draw(last, null)
      },
      destroy: () => [main, ...near, ...wide, bright, blur, last, quad.geometry].forEach((o) => o.dispose()),
    }
  })()

  /* ---------- camera ---------- */
  let width = 1
  let height = 1
  let slow = 0
  let frames = 0
  let mean = 0.016
  const pointer = { x: 0, y: 0 }
  const lean = { x: 0, y: 0 }
  const shotOf = (name) => {
    const s = SHOTS[name] || SHOTS['s-open']
    return width < height && s.tall ? { ...s, ...s.tall } : s
  }
  const eye = new T.Vector3()
  const goal = new T.Vector3()
  const pose = { fov: 40, sx: 0, sy: 0 }
  const aim = (A, B, u, t) => {
    const [a, b] = [shotOf(A), shotOf(B)]
    const f = A === B ? 0 : u * u * u * (u * (u * 6 - 15) + 10)
    if (A[0] === B[0] && f > 0) {
      // round the building, never through it
      const [cx, cz] = CENTRE[A[0]]
      const polar = (p) => [Math.atan2(p[0] - cx, p[2] - cz), Math.hypot(p[0] - cx, p[2] - cz)]
      const [[wa, ra], [wb, rb]] = [polar(a.p), polar(b.p)]
      let turn = wb - wa
      if (turn > Math.PI) turn -= Math.PI * 2
      if (turn < -Math.PI) turn += Math.PI * 2
      const w = wa + turn * f
      const r = mix(ra, rb, f) + Math.sin(f * Math.PI) * Math.abs(turn) * (A[0] === 'b' ? 30 : 16)
      eye.set(cx + Math.sin(w) * r, mix(a.p[1], b.p[1], f), cz + Math.cos(w) * r)
    } else {
      const way = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2])
      const out = Math.sin(f * Math.PI)
      eye.set(mix(a.p[0], b.p[0], f), mix(a.p[1], b.p[1], f) + out * Math.min(46, way * 0.05), mix(a.p[2], b.p[2], f) + out * Math.min(60, way * 0.08))
    }
    goal.set(...a.t.map((v, i) => mix(v, b.t[i], f)))
    const d = eye.distanceTo(goal)
    if (!calm) {
      eye.x += Math.sin(t * 0.09) * d * 0.012 + lean.x * d * 0.02
      eye.y = Math.max(2.4, eye.y + Math.sin(t * 0.13) * d * 0.004 - lean.y * d * 0.01)
    }
    camera.position.copy(eye)
    camera.lookAt(goal)
    const fix = width < height ? 1 : clamp(1.72 / (width / height), 0.94, 1.32) // narrow windows see a little more
    pose.fov = Math.min(74, mix(a.fov, b.fov, f) * fix)
    pose.sx = mix(a.shift?.[0] || 0, b.shift?.[0] || 0, f)
    pose.sy = mix(a.shift?.[1] || 0, b.shift?.[1] || 0, f)
    camera.fov = pose.fov
    camera.updateProjectionMatrix()
    // the building stands beside the words: the picture moves, the lines stay straight
    camera.projectionMatrix.elements[8] = -pose.sx * 2
    camera.projectionMatrix.elements[9] = -pose.sy * 2
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
    camera.updateMatrixWorld()
  }

  const size = () => {
    width = canvas.clientWidth || 1
    height = canvas.clientHeight || 1
    const pixel = Math.min(window.devicePixelRatio || 1, small ? 1.6 : 1.7) * (slow ? 0.7 : 1)
    renderer.setPixelRatio(pixel)
    renderer.setSize(width, height, false)
    const [w, h] = [Math.round(width * pixel), Math.round(height * pixel)]
    lens.size(w, h)
    mirror.setSize(Math.max(2, w >> 1), Math.max(2, h >> 1))
    uPx.value = h * 0.9
    camera.aspect = width / height
  }
  size()

  const up = new T.Vector3()
  const ahead = new T.Vector3()
  const reflect = () => {
    mirrorCam.position.copy(camera.position)
    mirrorCam.position.y *= -1
    camera.getWorldDirection(ahead)
    up.set(0, 1, 0).applyQuaternion(camera.quaternion)
    mirrorCam.up.set(up.x, -up.y, up.z)
    mirrorCam.lookAt(mirrorCam.position.x + ahead.x, mirrorCam.position.y - ahead.y, mirrorCam.position.z + ahead.z)
    mirrorCam.projectionMatrix.copy(camera.projectionMatrix)
    mirrorCam.projectionMatrix.elements[8] *= -1
    mirrorCam.projectionMatrixInverse.copy(mirrorCam.projectionMatrix).invert()
    mirrorCam.updateMatrixWorld()
    mirrorCam.matrixWorldInverse.copy(mirrorCam.matrixWorld).invert()
    SEA.uMat.value.multiplyMatrices(mirrorCam.projectionMatrix, mirrorCam.matrixWorldInverse)
    U.uClip.value = 1
    sea.visible = false
    dome.position.copy(mirrorCam.position)
    renderer.setRenderTarget(mirror)
    renderer.render(scene, mirrorCam)
    U.uClip.value = 0
    sea.visible = true
  }

  let spot = 0
  let lit = -1
  const at = new T.Vector3()
  return {
    size,
    need,
    point: (x, y) => {
      if (!calm) Object.assign(pointer, { x, y })
    },
    /** Where the points of a camera place are on the screen now: [x, y] in 0 … 1 */
    spots: (shot) =>
      (SPOTS[shot] || []).map(([x, y, z, under = 0]) => {
        at.set(x, y, z).project(camera)
        return [at.x * 0.5 + 0.5, 0.5 - at.y * 0.5, under]
      }),
    /** a → b = camera places, u = how far between them, zone = the lit zone of the city (-1 = all) */
    draw: ({ t, dt, a, b, u, zone = -1 }) => {
      const time = calm ? 12 : t
      need(u < 0.5 ? a : b)
      if (u > 0.01) need(b)
      U.uTime.value = time
      lean.x += (pointer.x - lean.x) * Math.min(1, dt * 1.6)
      lean.y += (pointer.y - lean.y) * Math.min(1, dt * 1.6)
      aim(a, b, clamp(u), time)
      // the light of one zone
      const z = ZONE_LIGHT[zone]
      spot += ((z ? 1 : 0) - spot) * (calm ? 1 : Math.min(1, dt * 2.6))
      if (z) {
        const s = U.uSpot.value
        const q = lit < 0 || spot < 0.25 || calm ? 1 : Math.min(1, dt * 3)
        s.set(mix(s.x, z[0], q), mix(s.y, z[1], q), 0, 0)
        U.uSpotB.value.set(mix(U.uSpotB.value.x, z[2], q), mix(U.uSpotB.value.y, z[3], q))
      }
      if (spot < 0.01) lit = -1
      else if (z) lit = zone
      U.uSpot.value.w = spot < 0.01 ? 0 : spot
      let here = PLACES.s
      for (const p of Object.values(PLACES)) {
        if (Math.abs(p.x - camera.position.x) < Math.abs(here.x - camera.position.x)) here = p
        if (p.group) p.group.visible = Math.abs(p.x - camera.position.x) < (p.x === SABRANG0 ? 900 : 1000)
      }
      const town = here.x === SABRANG0
      U.uFog.value = mix(U.uFog.value, town ? 0.00042 : 0.0008, frames ? Math.min(1, dt * 2) : 1)
      shadowFor(town ? 300 : 92, here.x, town ? -200 : -34)
      here.move?.(time)
      renderer.shadowMap.needsUpdate = frames % 3 === 0
      reflect()
      dome.position.copy(camera.position)
      renderer.setRenderTarget(lens.main)
      renderer.render(scene, camera)
      lens.show()
      // A slow computer gets a smaller picture, not a slower page
      frames++
      if (frames > 60 && !slow && dt > 0) {
        mean = mean * 0.95 + dt * 0.05
        if (mean > 0.03 && frames > 140) {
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
