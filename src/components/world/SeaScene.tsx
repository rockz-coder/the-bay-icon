'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useRef } from 'react'

import type { ViewKind, WorldApi } from './world'

/** Tells the hotel how many windows are lit (one light = 50 square feet). */
export const lightWindows = (count: number) =>
  window.dispatchEvent(new CustomEvent('bd-lit', { detail: count }))
/** Turns the balcony to what a room looks at. */
export const showView = (view: string) =>
  window.dispatchEvent(new CustomEvent('bd-view', { detail: view }))
/** Puts one zone of Sabrang City (0 … 4) in the light; -1 = all. */
export const lightZone = (i: number) =>
  window.dispatchEvent(new CustomEvent('bd-zone', { detail: i }))
/** Sends one more lantern into the night. */
export const sendLantern = () => window.dispatchEvent(new CustomEvent('bd-wish'))

/** Fixed version with a checksum, so a changed file would not run. */
const THREE_JS = {
  src: 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  integrity:
    'sha512-dLxUelApnYxpLt6K2iomGngnHO83iUvZytA3YjDUCjT0HDOHKXnVYdf3hU4JjM8uEhxf9nD1/ey98U3t2vZ0qQ==',
}
let three: Promise<void> | null = null
export const loadThree = () =>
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

type Stop = {
  shot: string
  hour: number
  from: number
  to: number
  top: number
  bottom: number
  grows: boolean
}

/**
 * Bay Icon: the 3D world behind every page. It lives in the site layout, so it stays when the
 * visitor opens another page: the camera then flies there. A section says where the camera stands
 * and what time it is: <section data-shot="sunset" data-hour="17.7"> (places: world.js).
 * data-act="grow" = the hotel builds itself while this section is read.
 */
export const SeaScene: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null)
  const opened = useRef<(() => void) | null>(null)
  const path = usePathname()

  useEffect(() => {
    const box = ref.current
    const root = box?.closest<HTMLElement>('.bd')
    if (!box || !root) return
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
    const stop = new AbortController()
    const { signal } = stop
    let world: WorldApi | null = null
    let canvas: HTMLCanvasElement | null = null
    let begun = false
    let stops: Stop[] = []
    let moving: { el: HTMLElement; from: number; way: number; p: number }[] = []
    let fading: { el: HTMLElement; from: number; way: number; o: number }[] = []
    let tone: number | null = null // set by a page with its own 3D (homePearl)
    let plain = 10 // hour of a page without the 3D world
    let width = 0
    let height = 0

    const seen = new IntersectionObserver(
      (list) =>
        list.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.classList.add('on')
          seen.unobserve(e.target)
        }),
      { rootMargin: '0px 0px -12% 0px' },
    )
    const measure = () => {
      const s = window.scrollY
      height = window.innerHeight
      const parts = [...root.querySelectorAll<HTMLElement>('[data-shot]')]
      // Home page: the opening stands still and fades, the other parts fade when they are read
      const pinned = root.querySelector<HTMLElement>('.bd-hold')
      stops = parts.map((p, i) => {
        const r = p.getBoundingClientRect()
        const top = r.top + s
        // The camera arrives a little after the section begins and leaves when it is read
        const from = i === 0 ? 0 : top + height * 0.08
        const to =
          i === parts.length - 1
            ? 1e9
            : Math.max(
                from,
                top + r.height - height * (i > 0 ? 0.5 : pinned ? r.height / height - 0.1 : 0.9),
              )
        return {
          shot: p.dataset.shot || 'sunrise',
          hour: Number(p.dataset.hour) || 10,
          from,
          to,
          top,
          bottom: top + r.height,
          grows: p.dataset.act === 'grow',
        }
      })
      moving = [...root.querySelectorAll<HTMLElement>('[data-p]')].map((el) => {
        const r = el.getBoundingClientRect()
        const top = r.top + s
        // Taller than the screen = a pinned part: it runs while the part stands still
        return r.height > height * 1.3
          ? { el, from: top, way: r.height - height, p: -1 }
          : {
              el,
              from: top - height * 0.86,
              way: Math.max(1, height * 0.5 + r.height * 0.4),
              p: -1,
            }
      })
      fading = (pinned ? parts.slice(0, -1) : []).flatMap((p) => {
        const top = p.getBoundingClientRect().top + s
        return [...p.children].flatMap((c) => {
          if (!(c instanceof HTMLElement) || c.matches('.bd-flight')) return []
          return c === pinned
            ? {
                el: c,
                from: Math.max(0, c.offsetHeight - height) + height * 0.04,
                way: height * 0.2,
                o: -1,
              }
            : {
                el: c,
                from: top + c.offsetTop + c.offsetHeight - height * 0.74,
                way: height * 0.26,
                o: -1,
              }
        })
      })
      plain = tone ?? (Number(root.querySelector<HTMLElement>('[data-hour]')?.dataset.hour) || 10)
      root.classList.toggle('flat', !stops.length)
      root.querySelectorAll('.rv:not(.on)').forEach((e) => seen.observe(e))
      if (stops.length && !begun) {
        begun = true
        start().catch(failed)
      }
    }
    /** Place on the way through the page: 2.4 = on the way from section 2 to section 3 */
    const placeAt = (y: number) => {
      let i = 0
      while (i < stops.length - 1 && y > stops[i].to) {
        const next = stops[i + 1]
        if (y < next.from) return i + (y - stops[i].to) / Math.max(1, next.from - stops[i].to)
        i++
      }
      return i
    }
    /** How much of the hotel stands: it leaves before the section and grows while it is read */
    const growAt = (y: number) => {
      const p = stops.find((x) => x.grows)
      if (!p || calm) return 1
      if (y < p.top) return Math.min(1, Math.max(0, (p.top - y) / (height * 0.5)))
      return Math.min(
        1,
        Math.max(0, (y - p.top - height * 0.1) / Math.max(1, p.bottom - p.top - height * 1.45)),
      )
    }

    let want = 6
    let lit = 0
    let view: ViewKind = 'sea'
    let raf = 0
    let before = 0
    let began = 0
    let born = 0
    let shown = ''
    let hour = -1
    let v = 0
    window.addEventListener(
      'bd-tone',
      (e) => {
        tone = (e as CustomEvent<number | null>).detail
        plain = tone ?? 10
      },
      { signal },
    )
    window.addEventListener('bd-lit', (e) => (want = (e as CustomEvent<number>).detail), { signal })
    window.addEventListener('bd-zone', (e) => world?.zone((e as CustomEvent<number>).detail), {
      signal,
    })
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
          world?.point(
            (e.clientX / window.innerWidth) * 2 - 1,
            (e.clientY / window.innerHeight) * 2 - 1,
          )
      },
      { signal, passive: true },
    )

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden) return
      const dt = Math.min(0.1, (t - before) / 1000)
      before = t
      const y = window.scrollY
      const goal = placeAt(y)
      const [a, b] = [
        stops[Math.floor(goal)],
        stops[Math.min(stops.length - 1, Math.floor(goal) + 1)],
      ]
      let toHour = a && b ? a.hour + (b.hour - a.hour) * (goal % 1) : plain
      // The home page opens before sunrise; then the sun comes up
      if (world && !calm && began >= 0 && stops[0]?.shot === 'sunrise') {
        began ||= t
        const k = Math.min(1, (t - began) / 5200)
        if (k >= 1 || y > height * 0.5) began = -1
        else toHour = 5.62 + (toHour - 5.62) * k * k * (3 - 2 * k)
      }
      const soft = calm || hour < 0 ? 1 : 1 - Math.exp(-dt * 5.5)
      if (hour < 0) hour = toHour
      if (Math.abs(goal - v) > 2.5) v = goal
      const turn = toHour - hour
      hour += turn * (Math.abs(turn) > 2.2 && !calm ? 1 - Math.exp(-dt * 2) : soft)
      v += (goal - v) * soft
      const lamps = hour > 21 ? 400 : want
      lit += (lamps - lit) * (calm ? 1 : 1 - Math.exp(-dt * (lamps > 200 ? 1.4 : 5)))

      const text = clock(Math.abs(turn) < 0.02 ? toHour : hour)
      if (text !== shown) {
        shown = text
        root.querySelectorAll('[data-clock]').forEach((c) => (c.textContent = text))
        root.classList.toggle('night', hour >= 17.25 || hour < 5.9)
        root.style.setProperty('--turn', `${(((hour - 6) / 12) * 180 - 90).toFixed(1)}deg`)
        if (!world) box.style.background = skyAt(hour)
      }
      root.classList.toggle('scrolled', y > 30)
      // Parts that move with the scroll: --p goes from 0 to 1 (home-day.css)
      for (const m of moving) {
        const p = Math.min(1, Math.max(0, (y - m.from) / m.way))
        if (p === m.p) continue
        m.p = p
        m.el.style.setProperty('--p', p.toFixed(4))
      }
      for (const m of fading) {
        const o = Math.min(1, Math.max(0, (y - m.from) / m.way))
        if (o === m.o) continue
        m.o = o
        m.el.style.setProperty('--o', o.toFixed(3))
        m.el.classList.toggle('bd-fade', o > 0)
        m.el.classList.toggle('bd-gone', o > 0.7)
      }
      // Nothing is drawn while the page covers the world
      if (!world || !stops.some((p) => y + height > p.top && y < p.bottom)) return
      const i = Math.min(stops.length - 1, Math.floor(v))
      const j = Math.min(stops.length - 1, i + 1)
      let rise = 1
      if (stops[0].shot.startsWith('b-') && !calm) {
        born ||= t + 500
        rise = Math.min(1, Math.max(0, (t - born) / 5200))
      }
      world.draw({
        time: t / 1000,
        dt,
        hour,
        a: stops[i].shot,
        b: stops[j].shot,
        u: v - i,
        mine: lit,
        grow: growAt(y),
        rise,
      })
    }
    const resized = () => {
      measure()
      // Phones change the height while scrolling; only a new width needs a new picture size
      if (
        window.innerWidth !== width ||
        Math.abs((canvas?.clientHeight || height) - height) > 160
      ) {
        width = window.innerWidth
        world?.size()
      }
    }
    const failed = (e: Error) => {
      if (signal.aborted) return
      canvas?.remove()
      world = null
      root.classList.add('still')
      console.info('The 3D world is not shown, the picture stays:', e.message)
    }
    async function start() {
      const probe = document.createElement('canvas').getContext('webgl2')
      if (!probe) throw new Error('no WebGL 2')
      probe.getExtension('WEBGL_lose_context')?.loseContext()
      const [{ World }] = await Promise.all([
        import('./world.js'),
        loadThree(),
        document.fonts.ready,
      ])
      if (signal.aborted || !box || !root) return
      canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      box.append(canvas)
      const made = World(canvas, { small: window.innerWidth < 760, calm })
      made.view(view)
      stops.forEach((p) => made.need(p.shot))
      world = made
      canvas.addEventListener('webglcontextlost', () => {
        canvas?.remove()
        world = null
        root.classList.add('still')
      })
      root.classList.add('live')
    }

    resized()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    window.addEventListener('resize', resized, { signal })
    raf = requestAnimationFrame(frame)
    opened.current = () => {
      const was = stops[Math.round(v)]?.shot
      measure()
      world?.zone(-1)
      if (stops.length && world) {
        stops.forEach((p) => world?.need(p.shot))
        if (was) world.leap()
      }
      v = placeAt(window.scrollY)
      born = 0
      want = 6
    }

    return () => {
      stop.abort()
      cancelAnimationFrame(raf)
      ro.disconnect()
      seen.disconnect()
      world?.destroy()
      canvas?.remove()
      root.classList.remove('live')
      opened.current = null
    }
  }, [])

  // Another page was opened
  const first = useRef(true)
  useEffect(() => {
    if (first.current) first.current = false
    else opened.current?.()
  }, [path])

  return (
    <>
      <div aria-hidden="true" className="bd-sky" ref={ref} />
      <noscript>
        <style>{'.bd .rv{opacity:1;transform:none}'}</style>
      </noscript>
    </>
  )
}
