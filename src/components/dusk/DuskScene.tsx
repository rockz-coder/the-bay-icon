'use client'

import React, { useEffect, useRef } from 'react'

import { loadThree } from './three'
import type { DuskApi } from './dusk'
import { stage } from './stage'

type Stop = {
  el: HTMLElement
  shot: string
  zone: number
  /** the city shows its zones one after the other in this part */
  zones: number
  from: number
  to: number
  top: number
  bottom: number
  notes: HTMLElement[]
}

/**
 * Bay Icon: the 3D behind the design "Still water" (one golden dusk, a sea like a mirror).
 * <section data-cam="s-front"> says where the camera stands while this part is read (places.js);
 * data-zone = the lit zone of the city, data-notes = labels with a thin line to the building,
 * data-tone="dark | light" gives the header its colour. Between two parts the camera glides on.
 */
export const DuskScene: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = ref.current
    const root = box?.closest<HTMLElement>('.dk')
    if (!box || !root) return
    const page = root.closest('.bd')
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
    const stop = new AbortController()
    const { signal } = stop
    let world: DuskApi | null = null
    let canvas: HTMLCanvasElement | null = null
    let stops: Stop[] = []
    let tones: { top: number; hour: number }[] = []
    let tops: { top: number; bottom: number }[] = []
    let pearls: { top: number; bottom: number }[] = []
    let rails: { el: HTMLElement; i: number }[] = []
    let height = window.innerHeight
    let width = window.innerWidth
    let now = -1
    let tone = 0
    let raf = 0
    let before = 0
    let ready = 0
    let hero: { rings: HTMLElement[]; mark: HTMLElement | null; floor: HTMLElement | null } | null = null
    /** The parts of the first screen that follow the building (HeroStage.tsx) */
    const follow = () => {
      const el = root.querySelector<HTMLElement>('[data-hero]')
      hero = el && {
        rings: [...el.querySelectorAll<HTMLElement>('[data-ring]')],
        mark: el.querySelector<HTMLElement>('[data-mark]'),
        floor: el.querySelector<HTMLElement>('[data-floor]'),
      }
    }

    const measure = () => {
      const s = window.scrollY
      height = window.innerHeight
      const parts = [...root.querySelectorAll<HTMLElement>('[data-cam]')]
      stops = parts.map((el, i) => {
        const r = el.getBoundingClientRect()
        const top = r.top + s
        const way = Math.max(0, r.height - height)
        return {
          el,
          shot: el.dataset.cam || 's-open',
          zone: Number(el.dataset.zone ?? -1),
          zones: Number(el.dataset.zones ?? 0),
          // the camera arrives with the words and leaves while they fade
          from: i ? top + height * 0.08 : 0,
          to: Math.max(top + height * 0.02, top + way - height * (i ? 0.12 : 0.42)),
          top,
          bottom: top + r.height,
          notes: [...el.querySelectorAll<HTMLElement>('[data-notes] > li')],
        }
      })
      rails = [...root.querySelectorAll<HTMLElement>('[data-rail]')].map((el) => ({
        el,
        i: parts.findIndex((p) => p.id === el.dataset.rail),
      }))
      const area = (el: HTMLElement) => {
        const r = el.getBoundingClientRect()
        return { top: r.top + s, bottom: r.bottom + s }
      }
      pearls = [...root.querySelectorAll<HTMLElement>('[data-stage]')].map(area)
      tops = [...root.querySelectorAll<HTMLElement>('.dk-ch')].map(area)
      tones = [...root.querySelectorAll<HTMLElement>('[data-tone]')].map((el) => ({
        top: area(el).top,
        hour: el.dataset.tone === 'dark' ? 21 : 10,
      }))
      const foot = document.querySelector<HTMLElement>('.bd-ft')
      if (foot) tones.push({ top: area(foot).top, hour: 21 })
    }
    /** 2.4 = on the way from part 2 to part 3 */
    const placeAt = (y: number) => {
      let i = 0
      while (i < stops.length - 1 && y > stops[i].to) {
        const next = stops[i + 1]
        if (y < next.from) return i + (y - stops[i].to) / Math.max(1, next.from - stops[i].to)
        i++
      }
      return i
    }
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden) return
      const dt = Math.min(0.1, (t - before) / 1000)
      before = t
      const y = window.scrollY
      let hour = 21
      for (const x of tones) if (y + 42 >= x.top) hour = x.hour
      if (hour !== tone) {
        tone = hour
        window.dispatchEvent(new CustomEvent('bd-tone', { detail: hour }))
      }
      page?.classList.toggle(
        'pb-open',
        tops.some((p) => y + 60 >= p.top && y + 96 < p.bottom),
      )
      root.classList.toggle(
        'pearl-on',
        pearls.some((p) => y + height > p.top && y < p.bottom),
      )
      if (!stops.some((p) => y + height > p.top && y < p.bottom)) {
        now = -1 // nothing to see: next time it starts at the right place
        return
      }
      const goal = placeAt(y)
      if (now < 0 || calm || Math.abs(goal - now) > 2.4) now = goal
      else now += (goal - now) * (1 - Math.exp(-dt * 5))
      const i = Math.min(stops.length - 1, Math.floor(now))
      const next = Math.min(stops.length - 1, i + 1)
      const near = stops[Math.min(stops.length - 1, Math.round(now))]
      for (const p of stops) p.el.classList.toggle('on', p === near)
      for (const r of rails) r.el.classList.toggle('on', stops[r.i] === near)
      let zone = near.zone
      if (near.zones) {
        const p = (y - near.top) / Math.max(1, near.bottom - near.top - height)
        zone = calm ? -1 : Math.min(near.zones - 1, Math.floor(p * (near.zones + 0.9) - 0.7))
        near.el
          .querySelectorAll<HTMLElement>('[data-z]')
          .forEach((el, k) => el.classList.toggle('on', k === zone))
      }
      if (!world) return
      world.draw({
        t: t / 1000,
        dt,
        a: stops[i].shot,
        b: stops[next].shot,
        u: now - i,
        zone: zone < 0 ? -1 : zone,
        hero: stops[i].shot === 'hero' ? stage : null,
      })
      if (stops[i].shot === 'hero') {
        if (stage.fresh) follow()
        stage.fresh = false
        const at = hero ? world.rings(hero.rings.map((el) => el.dataset.ring || '')) : []
        hero?.rings.forEach((el, k) => {
          const [x, y, seen, named] = at[k]
          el.classList.toggle('named', named)
          el.style.transform = `translate(${(x * width).toFixed(1)}px, ${(y * height).toFixed(1)}px)`
          el.classList.toggle('on', seen && x > 0.03 && x < 0.97 && y > 0.1 && y < 0.95)
          el.classList.toggle('left', x > (width < 700 ? 0.5 : 0.82))
        })
        const mark = hero?.mark ? world.mark() : null
        hero?.mark?.classList.toggle('on', Boolean(mark?.[3]))
        if (mark && hero?.mark) {
          hero.mark.style.transform = `translate(${(Math.max(0.03, mark[0]) * width).toFixed(1)}px, ${(mark[1] * height).toFixed(1)}px)`
          hero.mark.classList.toggle('left', mark[0] > (width < 700 ? 0.46 : 0.78))
          if (hero.floor) hero.floor.textContent = mark[2] ? `Floor ${mark[2]}` : ''
        }
      }
      ready++
      if (ready === 2) root.classList.add('live')
      const settled = Math.abs(now - Math.round(now)) < 0.03
      for (const p of stops) {
        if (!p.notes.length) continue
        const on = p === near && settled
        const at = on ? world.spots(p.shot) : []
        p.notes.forEach((el, k) => {
          const spot = at[k]
          el.classList.toggle('on', Boolean(spot))
          if (!spot) return
          el.style.transform = `translate(${(spot[0] * width).toFixed(1)}px, ${(spot[1] * height).toFixed(1)}px)`
          el.classList.toggle('left', spot[0] > 0.8)
          el.classList.toggle('down', spot[2] === 1)
        })
      }
    }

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
    window.addEventListener(
      'resize',
      () => {
        measure()
        // Phones change the height while scrolling; only a new width needs a new picture size
        if (window.innerWidth !== width) {
          width = window.innerWidth
          world?.size()
        }
      },
      { signal },
    )
    const failed = (e: Error) => {
      if (signal.aborted) return
      canvas?.remove()
      world = null
      root.classList.remove('live')
      root.classList.add('still')
      console.info('The 3D world is not shown, the pictures stay:', e.message)
    }
    const start = async () => {
      const probe = document.createElement('canvas').getContext('webgl2')
      if (!probe) throw new Error('no WebGL 2')
      probe.getExtension('WEBGL_lose_context')?.loseContext()
      const [{ Dusk }] = await Promise.all([import('./dusk.js'), loadThree(), document.fonts.ready])
      if (signal.aborted) return
      canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      box.append(canvas)
      const made = Dusk(canvas, { small: window.innerWidth < 760, calm })
      const first = stops[0]?.shot === 'hero' ? stage.cam : stops[0]?.shot
      if (first) made.need(first)
      world = made
      canvas.addEventListener('webglcontextlost', () => failed(new Error('context lost')))
      // the next places are built while the visitor still reads the first screen
      const more = [...new Set(stops.map((p) => p.shot).filter((x) => x !== 'hero').map((x) => x[0]))].filter((k) => k !== first?.[0])
      more.forEach((k, n) => setTimeout(() => world?.need(`${k}-`), 1600 + n * 1500))
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    raf = requestAnimationFrame(frame)
    // A page whose first screen has no 3D loads it when the visitor comes near
    const near = new IntersectionObserver(
      (list) => {
        if (!list.some((e) => e.isIntersecting)) return
        near.disconnect()
        start().catch(failed)
      },
      { rootMargin: '150% 0px' },
    )
    stops.forEach((p) => near.observe(p.el))
    return () => {
      stop.abort()
      near.disconnect()
      cancelAnimationFrame(raf)
      ro.disconnect()
      world?.destroy()
      world = null
      canvas?.remove()
      root.classList.remove('live', 'still', 'pearl-on')
      page?.classList.remove('pb-open')
      window.dispatchEvent(new CustomEvent('bd-tone', { detail: null }))
    }
  }, [])

  return <div aria-hidden="true" className="dk-bg" ref={ref} />
}
