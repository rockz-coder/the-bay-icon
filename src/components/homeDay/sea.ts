/*
 * Bay Icon: the sea, the sky and the hotel of the home design "One day at the hotel".
 * One small WebGL program (no library). It draws the time of day it is given and lights as
 * many windows as the visitor owns: one light = 50 square feet.
 */

type RGB = [number, number, number]
type Key = { h: number; top: string; mid: string; low: string; sea: string; sun: [number, number]; glow: string; night: number }

/** The colours of the day. h = hour, sun = place on the screen (0–1, from the bottom left). */
export const DAY: Key[] = [
  { h: 6.2, top: '#a9c3ea', mid: '#f3d9cf', low: '#ffcf94', sea: '#4f78a6', sun: [0.56, 0.42], glow: '#ffdf9e', night: 0.25 },
  { h: 9, top: '#86bdec', mid: '#c9e4f6', low: '#f2f4ea', sea: '#3f86b4', sun: [0.93, 0.86], glow: '#fff3cf', night: 0 },
  { h: 12, top: '#8ac6ee', mid: '#d5edf8', low: '#f3f8f4', sea: '#3f93bb', sun: [0.8, 1.02], glow: '#fff8e2', night: 0 },
  { h: 16, top: '#a3c9e6', mid: '#f3e8d2', low: '#fbdcab', sea: '#4a7ea6', sun: [0.94, 0.72], glow: '#ffe2a8', night: 0 },
  { h: 17.6, top: '#8f86bd', mid: '#f0a98a', low: '#ffc276', sea: '#51558c', sun: [0.9, 0.42], glow: '#ffbe73', night: 0.3 },
  { h: 18.8, top: '#22225f', mid: '#553d7d', low: '#a4505f', sea: '#23285f', sun: [0.88, -0.1], glow: '#f08a62', night: 0.8 },
  { h: 20.5, top: '#0d0f35', mid: '#171a45', low: '#30336f', sea: '#12163d', sun: [0.88, 0.84], glow: '#cfd6ff', night: 1 },
  { h: 22, top: '#0a0c2c', mid: '#14173f', low: '#2e3170', sea: '#0f1238', sun: [0.52, 0.8], glow: '#d5dcff', night: 1 },
]

const rgb = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as RGB
const mix = (a: number, b: number, t: number) => a + (b - a) * t

export const lookAt = (hour: number) => {
  let i = 0
  while (i < DAY.length - 2 && hour > DAY[i + 1].h) i++
  const a = DAY[i]
  const b = DAY[i + 1]
  const t = Math.min(1, Math.max(0, (hour - a.h) / (b.h - a.h)))
  const c = (k: 'top' | 'mid' | 'low' | 'sea' | 'glow') => {
    const x = rgb(a[k])
    const y = rgb(b[k])
    return x.map((v, j) => mix(v, y[j], t)) as RGB
  }
  return {
    top: c('top'),
    mid: c('mid'),
    low: c('low'),
    sea: c('sea'),
    glow: c('glow'),
    sun: [mix(a.sun[0], b.sun[0], t), mix(a.sun[1], b.sun[1], t)] as [number, number],
    night: mix(a.night, b.night, t),
  }
}

const VERTEX = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes; uniform float uTime, uHour, uDrop, uLit, uNight, uHorizon;
uniform vec3 uTop, uMid, uLow, uSea, uGlow; uniform vec2 uSun; uniform vec3 uTower;
float px;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float v=0.,a=.5; for(int i=0;i<4;i++){ v+=a*noise(p); p=p*2.03+7.1; a*=.5; } return v; }
float box(vec2 p, vec2 lo, vec2 hi, float s){
  return smoothstep(lo.x-s,lo.x+s,p.x)*smoothstep(-hi.x-s,-hi.x+s,-p.x)*smoothstep(lo.y-s,lo.y+s,p.y)*smoothstep(-hi.y-s,-hi.y+s,-p.y); }

// One wing of the hotel. q: place, lo/hi: corners, grid: windows across and floors.
vec4 wing(vec2 q, vec2 lo, vec2 hi, vec2 grid, float s, float own, float bend){
  float a = box(q,lo,hi,s);
  if(a<=.001) return vec4(0);
  vec2 u=(q-lo)/(hi-lo);
  float ux = mix(u.x, asin(clamp(u.x*1.9-.95,-1.,1.))/2.5066+.5, bend);
  vec2 g=vec2(ux*grid.x,u.y*grid.y), c=floor(g), f=fract(g);
  float sy=s/(hi.y-lo.y)*grid.y, sx=s/(hi.x-lo.x)*grid.x;
  // light from the east, a little darker to the far side
  float shade = mix(1.02,.7,smoothstep(.0,1.,u.x));
  vec3 stone = mix(vec3(.96,.90,.83), vec3(.30,.30,.50), uNight*.86)*shade;
  vec3 sky = mix(uLow,uTop,clamp(u.y*.8+f.y*.3,0.,1.));
  vec3 glass = mix(vec3(.17,.22,.42), sky, .34)*mix(1.,.42,uNight);
  float slab = 1.-smoothstep(.26-sy,.26+sy,f.y);
  float rail = smoothstep(.26,.30,f.y)*(1.-smoothstep(.50-sy,.50+sy,f.y));
  float mull = 1.-smoothstep(.05,.05+sx,min(f.x,1.-f.x));
  vec3 col = glass;
  col = mix(col, stone*.62, mull*.85);
  // light in the rooms
  float r=hash(c+own*17.);
  float some = step(1.-uNight*.34, r);
  vec3 warm=vec3(1.,.78,.46);
  col = mix(col, warm*(.55+.3*r), some*(1.-mull)*.75);
  if(own>.5){
    float idx=c.y*grid.x+c.x, total=grid.x*grid.y;
    float rank=mod(idx*37.+11.,total);
    float on=smoothstep(rank,rank+1.,uLit);
    vec3 gold=mix(vec3(1.,.72,.20),vec3(1.,.80,.38),uNight);
    col=mix(col,gold*(1.08+.08*sin(uTime*1.3+idx)),on*(1.-mull*.55));
  }
  col = mix(col, col*.72+stone*.26, rail*(1.-.6*step(.5,own)*0.));
  // shadow of the balcony above
  col *= 1.-.32*smoothstep(.72,1.,f.y)*(1.-slab);
  col = mix(col, stone, slab);
  return vec4(col,a);
}
vec4 over(vec4 a, vec4 b){ return vec4(mix(a.rgb,b.rgb,b.a), max(a.a,b.a)); }

vec4 hotel(vec2 p){
  vec2 q=(p-uTower.xy)/uTower.z;           // the hotel is 1 high
  if(abs(q.x)>.62||q.y<-.02||q.y>1.05) return vec4(0);
  float s=px/uTower.z*.75;
  vec4 c=vec4(0);
  c=over(c, wing(q,vec2(.10,.13),vec2(.335,.80),vec2(6.,11.),s,0.,.9));
  vec3 stone = mix(vec3(.93,.85,.77), vec3(.27,.27,.47), uNight*.86);
  c=over(c, vec4(stone*.94, box(q,vec2(.085,.80),vec2(.30,.815),s)));
  c=over(c, wing(q,vec2(-.27,.13),vec2(.115,.93),vec2(10.,13.),s,1.,.35));
  // the crown and the tall wall between the two wings
  vec3 crown=mix(vec3(.80,.67,.60),vec3(.33,.29,.46),uNight*.85);
  c=over(c, vec4(crown, box(q,vec2(.075,.13),vec2(.125,1.),s)));
  c=over(c, vec4(crown*1.05, box(q,vec2(-.30,.925),vec2(.125,1.),s)));
  c=over(c, vec4(mix(vec3(.97,.90,.80),vec3(1.,.84,.5),uNight), box(q,vec2(-.20,.952),vec2(.03,.974),s)*.9));
  // the round floors at the bottom
  float pod=box(q,vec2(-.44,0.),vec2(.44,.115),s);
  float e=1.-pow(abs(q.x)/.45,2.)*.45;
  vec3 pg=mix(mix(vec3(.24,.32,.5),uLow,.35),vec3(1.,.76,.42),uNight*.85)*e;
  float col=step(.93,fract(q.x*24.));
  pg=mix(pg,stone*.8*e,col*.7);
  c=over(c,vec4(pg,pod));
  c=over(c,vec4(stone*e,box(q,vec2(-.46,.112),vec2(.46,.135),s)));
  c=over(c,vec4(stone*e*.96,box(q,vec2(-.45,.054),vec2(.45,.066),s)));
  return c;
}
float palm(vec2 p, float h){
  p.x-=.12*h*pow(max(p.y,0.)/h,2.);
  float t=smoothstep(.0016+px*.6,.0010,abs(p.x))*step(0.,p.y)*step(p.y,h);
  vec2 q=(p-vec2(0.,h))/h; float leaf=0.;
  if(dot(q,q)<.62) for(int i=0;i<8;i++){
    // every leaf is a thin arch, thicker in the middle
    float k=float(i), side=mod(k,2.)*2.-1., x=q.x*side, up=1.15-.42*floor(k*.5), len=.58-.05*floor(k*.5);
    float along=x/len; if(along<0.||along>1.) continue;
    float y=x*up-x*x*(1.9+up*.55);
    float thick=.075*sin(3.1416*pow(along,.75))*(.72+.28*sin(along*70.));
    leaf=max(leaf,smoothstep(thick+px/h,thick-px/h,abs(q.y-y+thick*.5)));
  }
  return max(t,leaf);
}
vec3 sky(vec2 uv, vec2 p, float hy){
  float y=clamp((uv.y-mix(uHorizon,-.22,smoothstep(0.,.8,uDrop)))/.85,0.,1.);
  vec3 c=mix(uLow,uMid,smoothstep(0.,.38,y)); c=mix(c,uTop,smoothstep(.22,1.,y));
  float asp=uRes.x/uRes.y; vec2 s=vec2(uSun.x*asp,uSun.y); float d=length(p-s);
  float moon=step(19.8,uHour), there=1.-moon*(1.-smoothstep(21.2,21.8,uHour));
  c+=uGlow*(exp(-d*5.)*.40+exp(-d*17.)*.35)*(1.-moon*.72)*there;
  float disc=smoothstep(.041+px,.041-px,d);
  disc*=1.-moon*smoothstep(.040+px*2.,.040-px*2.,length(p-s-vec2(.018,.012)));
  c=mix(c,mix(vec3(1.,.985,.93),vec3(.95,.96,1.),moon),disc*there);
  // thin clouds
  vec2 q=vec2(p.x*1.15+uTime*.0045, (uv.y+uDrop*.55)*3.3); float n=fbm(q+fbm(q*1.7)*.5);
  float cl=smoothstep(.50,.86,n)*smoothstep(0.,.3,y);
  c=mix(c,mix(vec3(1.),uLow,.45)*mix(1.,.34,uNight),cl*mix(.62,.16,uNight));
  // stars
  if(uNight>.5){ vec2 g=floor(gl_FragCoord.xy/(uRes.y/260.)); float h=hash(g);
    c+=step(.9978,h)*(.26+.16*sin(uTime*1.4+h*900.))*smoothstep(.72,1.,uNight)*smoothstep(.08,.4,y); }
  return c;
}
vec3 land(vec2 uv, vec2 p, float hy, bool mirror){
  vec3 c=sky(uv,p,hy);
  float y=p.y-hy;
  if(uDrop>1.25) return c;
  // hills behind the town
  float h1=.055+.055*noise(vec2(p.x*1.9+3.,2.))+.012*noise(vec2(p.x*9.,5.));
  c=mix(c,mix(uLow,uSea,.42)*mix(1.,.62,uNight),smoothstep(px,-px,y-h1)*.75);
  float h2=.022+.030*noise(vec2(p.x*3.3+9.,1.))+.012*noise(vec2(p.x*24.,3.));
  vec3 green=mix(vec3(.24,.40,.36),uLow,.24)*mix(1.,.25,uNight);
  c=mix(c,green,smoothstep(px,-px,y-h2));
  vec4 h=hotel(p); c=mix(c,h.rgb,h.a);
  // trees and palms in front
  float h3=.010+.016*noise(vec2(p.x*38.,8.))+.008*noise(vec2(p.x*90.,3.));
  vec3 dark=mix(vec3(.13,.27,.26),uLow,.10)*mix(1.,.3,uNight);
  c=mix(c,dark,smoothstep(px,-px,y-h3));
  if(!mirror && y<.13){ float st=.115; float k=floor(p.x/st);
    for(int i=-1;i<=1;i++){ float id=k+float(i); float r=hash(vec2(id,4.)); if(r<.34) continue;
      float x=(id+.2+.6*r)*st; float d=abs(x-uTower.x)/uTower.z; if(d<.40) continue;
      c=mix(c,dark*.85,palm(vec2((p.x-x)*(r>.65?1.:-1.),y),.05+.045*r)); } }
  c=mix(c,mix(vec3(.95,.87,.74),uLow,.3)*mix(1.,.30,uNight),smoothstep(.0075+px,.0075-px,y));
  return c;
}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes; float asp=uRes.x/uRes.y; px=1./uRes.y;
  vec2 p=vec2(uv.x*asp,uv.y); float hy=uHorizon-uDrop;
  vec3 c;
  if(p.y>hy){ c=land(uv,p,hy,false); }
  else {
    float d=(hy-p.y)/max(uHorizon,.05); float z=1./(d+.035);
    vec2 w=vec2((p.x-.5*asp)*z*2.2,z*3.4);
    float t=uTime*.55;
    float n=noise(w+vec2(t*.6,t))*.6+noise(w*2.3-vec2(t*.8,-t*1.3))*.4;
    float n2=noise(w*vec2(1.6,4.7)+vec2(-t,t*2.))*.65+noise(w*vec2(5.2,11.)+vec2(t,-t*2.4))*.35;
    float amp=mix(.0015,.050,smoothstep(0.,.75,d));
    vec2 q=vec2(p.x+(n-.5)*amp*1.6, hy+(hy-p.y)*.94+(n2-.45)*amp*2.4+.003);
    vec3 r=land(vec2(q.x/asp,q.y),q,hy,true);
    float fr=mix(.80,.34,smoothstep(0.,.85,d));
    vec3 deep=mix(uSea,uSea*.55,smoothstep(0.,1.,d));
    c=mix(deep,r,fr);
    c+=uGlow*.10*smoothstep(.62,.85,n2)*(1.-d*.6)*mix(1.,.4,uNight);
    float sx=abs(p.x-uSun.x*asp); float spread=.035+d*.22;
    c+=uGlow*smoothstep(.55,.9,n*.55+n2*.5)*exp(-sx*sx/(spread*spread))*mix(.85,.12,smoothstep(.1,.8,d))*step(-.02,uSun.y);
    // foam at the beach
    float foam=smoothstep(.02,.0,abs(d-.035-.012*sin(uTime*.5)-.02*noise(vec2(p.x*14.,uTime*.2))));
    c=mix(c,mix(vec3(1.),uLow,.2)*mix(1.,.5,uNight),foam*.55);
  }
  c+=(hash(gl_FragCoord.xy+fract(uTime))-.5)/255.;
  o=vec4(c,1.);
}`

export type Sea = {
  draw: (s: { time: number; hour: number; drop: number; lit: number; end: number }) => void
  size: () => void
  destroy: () => void
}

export const createSea = (canvas: HTMLCanvasElement): Sea | null => {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' })
  if (!gl) return null
  const make = (type: number, src: string) => {
    const s = gl.createShader(type)!
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader')
    return s
  }
  const prog = gl.createProgram()!
  gl.attachShader(prog, make(gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('The sea could not start')
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const at = gl.getAttribLocation(prog, 'a')
  gl.enableVertexAttribArray(at)
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0)
  const places = new Map<string, WebGLUniformLocation | null>()
  const u = (n: string) => {
    if (!places.has(n)) places.set(n, gl.getUniformLocation(prog, n))
    return places.get(n)!
  }

  let wide = true
  let aspect = 1
  const size = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5, 1700 / Math.max(w, h))
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    aspect = w / h
    wide = w >= 900
    gl.viewport(0, 0, canvas.width, canvas.height)
  }
  size()

  return {
    size,
    draw: ({ time, hour, drop, lit, end }) => {
      const c = lookAt(hour)
      // At the end of the page a phone shows the hotel below the text
      const horizon = wide ? 0.33 : 0.5 - 0.24 * end
      // The hotel: right of the text on a computer, in the middle above the text on a phone
      const high = wide ? Math.min(0.56, aspect * 0.36) : Math.min(0.31, aspect * 0.62)
      gl.uniform2f(u('uRes'), canvas.width, canvas.height)
      gl.uniform1f(u('uTime'), time)
      gl.uniform1f(u('uHour'), hour)
      gl.uniform1f(u('uDrop'), drop)
      gl.uniform1f(u('uLit'), lit)
      gl.uniform1f(u('uNight'), c.night)
      gl.uniform1f(u('uHorizon'), horizon)
      gl.uniform3fv(u('uTop'), c.top)
      gl.uniform3fv(u('uMid'), c.mid)
      gl.uniform3fv(u('uLow'), c.low)
      gl.uniform3fv(u('uSea'), c.sea)
      gl.uniform3fv(u('uGlow'), c.glow)
      const sunY = drop < 0.05 && !wide && hour < 7 ? c.sun[1] + 0.16 : c.sun[1]
      gl.uniform2f(u('uSun'), !wide && hour < 7 ? 0.2 : !wide && end > 0 ? 0.16 : c.sun[0], !wide && end > 0 ? 0.52 : sunY)
      gl.uniform3f(u('uTower'), aspect * (wide ? 0.76 : 0.56), horizon - drop + 0.006, high)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    destroy: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  }
}
