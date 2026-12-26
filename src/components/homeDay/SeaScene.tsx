'use client'

import React, { useEffect, useRef } from 'react'

import type { ViewKind, WorldApi } from './world'

/** Tells the hotel how many windows are lit (one light = 50 square feet). */
export const lightWindows = (count: number) =>
  window.dispatchEvent(new CustomEvent('bd-lit', { detail: count }))
/** Turns the balcony to what a room looks at. */
export const showView = (view: string) => window.dispatchEvent(new CustomEvent('bd-view', { detail: view }))
/** Sends one more lantern into the night. */
export const sendLantern = () => window.dispatchEvent(new CustomEvent('bd-wish'))

/** Fixed version with a checksum, so a changed file would not run. */
const THREE_JS = {
  src: 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  integrity:
    'sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1/ey98U3t2vZ0qQ==',
}
let three: Promise<void> | null = null
const loadThree = () =>
  (three ??= new Promise<void>((ok, no) => {
    const s = document.createElement('script')
    Object.assign(s, { ...THREE_JS, crossOrigin: 'anonymous', async: true })
    s.onload = () => ok()
    s.onerror = () => {
      three = null
      no(new Error('three.js could not be loaded'))
    }
    document.head.append(s)
  }))

/** The sky behind the page while the world loads, or when a browser has no 3D. [hour, top, middle, low] */
const SKY: [number, string, string, string][] = [
  [6.2, '#7fa6dd', '#f3cfc6', '#ffbd7a'],
  [9, '#3f93e0', '#a5d6f6', '#e6f5fb'],
  [12, '#2f8be0', '#93d0f6', '#dff4fb'],
  [16, '#4f97d6', '#c4def0', '#ffe3b0'],
  [17.6, '#5a60ae', '#f2957c', '#ffb04f'],
  [18.5, '#1f2468', '#7a4583', '#e8705c'],
  [20, '#0b0f3c', '#1d2257', '#3f3f7c'],
  [22.2, '#070a2c', '#141a48', '#2f3470'],
]
const skyAt = (hour: number) => {
  let i = 0
  while (i < SKY.length - 2 && hour > SKY[i + 1][0]) i++
  const [a, b] = [SKY[i], SKY[i + 1]]
  const t = Math.min(1, Math.max(0, (hour - a[0]) / (b[0] - a[0]))) * 100
  const c = [1, 2, 3].map((k) => `color-mix(in srgb, ${b[k]} ${t.toFixed(0)}%, ${a[k]})`)
  return `linear-gradient(${c[0]}, ${c[1]} 58%, ${c[2]})`
}
const clock = (hour: number) => {
  const h = Math.floor(hour + 0.001)
  const m = Math.floor((hour + 0.001 - h) * 60)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}

/**
 * Bay Icon: scrolling is the day. Every section has its hour (data-hour) and its place in the
 * 3D world (data-shot, see world.js); between two sections the camera travels and the sun moves.
 */
export const SeaScene: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = ref.current
    const root = box?.closest<HTMLElement>('.bd')
    if (!box || !root) return
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
    const stop = new AbortController()
    const { signal } = stop
    const parts = [...root.querySelectorAll<HTMLElement>('[data-hour]')]
    const clocks = [...root.querySelectorAll<HTMLElement>('[data-clock]')]
    let world: WorldApi | null = null
    let canvas: HTMLCanvasElement | null = null
    let stops: { y: number; h: number; v: number }[] = []
    let end = Infinity
    let width = 0
    let height = 0

    const measure = () => {
      const s = window.scrollY
      height = window.innerHeight
      stops = parts.flatMap((p, i) => {
        const r = p.getBoundingClientRect()
        const at = { h: Number(p.dataset.hour), v: Number(p.dataset.shot) }
        const top = r.top + s
        // The camera arrives a little after the section begins and leaves when it is read
        const a = i === 0 ? 0 : top + height * 0.12
        const b = i === parts.length - 1 ? 1e9 : Math.max(a, top + r.height - height * (i === 0 ? 0.9 : 0.5))
        return [
          { y: a, ...at },
          { y: b, ...at },
        ]
      })
      const last = parts[parts.length - 1]?.getBoundingClientRect()
      end = last ? last.bottom + s : Infinity
    }
    const placeAt = (y: number) => {
      let i = 0
      while (i < stops.length - 2 && y > stops[i + 1].y) i++
      const [a, b] = [stops[i], stops[i + 1]]
      if (!a || !b) return { h: 6.2, v: 0 }
      const t = Math.min(1, Math.max(0, (y - a.y) / Math.max(1, b.y - a.y)))
      return { h: a.h + (b.h - a.h) * t, v: a.v + (b.v - a.v) * t }
    }

    let want = 6
    let lit = 0
    let view: ViewKind = 'sea'
    let raf = 0
    let before = 0
    let began = 0
    let shown = ''
    let hour = -1
    let v = 0
    window.addEventListener('bd-lit', (e) => (want = (e as CustomEvent<number>).detail), { signal })
    window.addEventListener(
      'bd-view',
      (e) => {
        view = (e as CustomEvent<ViewKind>).detail
        world?.view(view)
      },
      { signal },
    )
    window.addEventListener('bd-wish', () => world?.wish(), { signal })
    window.addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse')
          world?.point((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
      },
      { signal, passive: true },
    )

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden) return
      const dt = Math.min(0.1, (t - before) / 1000)
      before = t
      const y = window.scrollY
      const go = placeAt(y)
      // The page opens before sunrise; then the sun comes up
      if (world && !calm && began >= 0) {
        began ||= t
        const k = Math.min(1, (t - began) / 5200)
        if (k >= 1 || y > height * 0.5) began = -1
        else go.h = 5.62 + (go.h - 5.62) * k * k * (3 - 2 * k)
      }
      const soft = calm || hour < 0 ? 1 : 1 - Math.exp(-dt * 5.5)
      if (hour < 0 || Math.abs(go.v - v) > 2.5) [hour, v] = [go.h, go.v]
      hour += (go.h - hour) * soft
      v += (go.v - v) * soft
      const goal = hour > 21 ? 400 : want
      lit += (goal - lit) * (calm ? 1 : 1 - Math.exp(-dt * (goal > 200 ? 1.4 : 5)))

      const text = clock(Math.abs(go.h - hour) < 0.02 ? go.h : hour)
      if (text !== shown) {
        shown = text
        clocks.forEach((c) => (c.textContent = text))
        root.classList.toggle('night', hour >= 17.25 || hour < 5.9)
        root.style.setProperty('--turn', `${(((hour - 6) / 12) * 180 - 90).toFixed(1)}deg`)
        if (!world) box.style.background = skyAt(hour)
      }
      root.classList.toggle('scrolled', y > 30)
      if (world && y < end) world.draw({ time: t / 1000, dt, hour, v, mine: lit })
    }
    const resized = () => {
      measure()
      // Phones change the height while scrolling; only a new width needs a new picture size
      if (window.innerWidth !== width || Math.abs((canvas?.clientHeight || height) - height) > 160) {
        width = window.innerWidth
        world?.size()
      }
    }
    resized()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    window.addEventListener('resize', resized, { signal })
    raf = requestAnimationFrame(frame)

    const start = async () => {
      const probe = document.createElement('canvas').getContext('webgl2')
      if (!probe) throw new Error('no WebGL 2')
      probe.getExtension('WEBGL_lose_context')?.loseContext()
      const [{ World }] = await Promise.all([import('./world.js'), loadThree(), document.fonts.ready])
      if (signal.aborted) return
      canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      box.append(canvas)
      world = World(canvas, { small: window.innerWidth < 760, calm })
      world.view(view)
      canvas.addEventListener('webglcontextlost', () => {
        canvas?.remove()
        world = null
        root.classList.add('still')
      })
      root.classList.add('live')
    }
    start().catch((e) => {
      if (signal.aborted) return
      canvas?.remove()
      world = null
      root.classList.add('still')
      console.info('The 3D world is not shown, the picture stays:', e.message)
    })

    const seen = new IntersectionObserver(
      (list) =>
        list.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.classList.add('on')
          seen.unobserve(e.target)
        }),
      { rootMargin: '0px 0px -14% 0px' },
    )
    root.querySelectorAll('.rv').forEach((e) => seen.observe(e))

    return () => {
      stop.abort()
      cancelAnimationFrame(raf)
      ro.disconnect()
      seen.disconnect()
      world?.destroy()
      canvas?.remove()
    }
  }, [])

  return (
    <>
      <div aria-hidden="true" className="bd-sky" ref={ref} />
      <noscript>
        <style>{'.bd .rv{opacity:1;transform:none}'}</style>
      </noscript>
    </>
  )
}
