'use client'

import React, { useEffect, useRef } from 'react'

import { createSea, lookAt } from './sea'

/** Tells the sea how many windows are lit (one light = 50 square feet). */
export const lightWindows = (count: number) =>
  window.dispatchEvent(new CustomEvent('bd-lit', { detail: count }))

const clock = (hour: number) => {
  const h = Math.floor(hour)
  const m = Math.floor((hour - h) * 60)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`
}
const css = (c: number[]) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`
const ease = (t: number) => t * t * (3 - 2 * t)

/**
 * Bay Icon: the moving background of the home design "One day at the hotel". The hour comes
 * from the section on the screen (data-hour). Without WebGL the still picture stays.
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
    const canvas = document.createElement('canvas')
    canvas.setAttribute('aria-hidden', 'true')
    let sea: ReturnType<typeof createSea> = null
    try {
      box.append(canvas)
      sea = createSea(canvas)
    } catch (e) {
      console.error('The sea could not start; the picture stays.', e)
    }
    if (!sea) canvas.remove()

    const parts = [...root.querySelectorAll<HTMLElement>('[data-hour]')]
    const clocks = [...root.querySelectorAll<HTMLElement>('[data-clock]')]
    let stops: { y: number; h: number }[] = []
    let seaAgain = Infinity
    let width = 0
    let height = 0
    const measure = () => {
      const s = window.scrollY
      height = window.innerHeight
      stops = parts.flatMap((p, i) => {
        const r = p.getBoundingClientRect()
        const h = Number(p.dataset.hour)
        const top = r.top + s
        // The hour stands still while a long section is read
        const a = i === 0 ? 0 : top - height * 0.3
        const b = i === parts.length - 1 ? 1e9 : Math.max(a, top + r.height - height * 0.75)
        return [
          { y: a, h },
          { y: b, h },
        ]
      })
      const last = root.querySelector<HTMLElement>('[data-sea]')
      seaAgain = last ? last.getBoundingClientRect().top + s : Infinity
    }
    const hourAt = (y: number) => {
      let i = 0
      while (i < stops.length - 2 && y > stops[i + 1].y) i++
      const a = stops[i]
      const b = stops[i + 1]
      if (!a || !b) return 6.2
      return a.h + (b.h - a.h) * Math.min(1, Math.max(0, (y - a.y) / Math.max(1, b.y - a.y)))
    }

    let want = 6
    let lit = 0
    let raf = 0
    let before = 0
    let shown = ''
    let dirty = true
    window.addEventListener('bd-lit', (e) => (want = (e as CustomEvent<number>).detail), { signal })

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden || t - before < 30) return
      const dt = Math.min(0.1, (t - before) / 1000)
      before = t
      const y = window.scrollY
      const hour = hourAt(y)
      const out = ease(Math.min(1, Math.max(0, (y - height * 0.08) / (height * 0.95))))
      const back = ease(Math.min(1, Math.max(0, (y - seaAgain + height * 0.95) / (height * 0.95))))
      const drop = 1.3 * out * (1 - back)
      const goal = back > 0.4 ? 140 : want
      lit += (goal - lit) * (calm ? 1 : 1 - Math.exp(-dt * 5))
      const text = clock(hour)
      if (text !== shown || dirty) {
        shown = text
        dirty = false
        clocks.forEach((c) => (c.textContent = text))
        root.classList.toggle('night', hour >= 18.1)
        const c = lookAt(hour)
        box.style.background = `linear-gradient(${css(c.top)},${css(c.mid)} 62%,${css(c.low)})`
        root.style.setProperty('--day', String((hour - 6) / 16))
      }
      root.classList.toggle('scrolled', y > 30)
      sea?.draw({ time: calm ? 4 : t / 1000, hour, drop, lit, end: back })
    }
    const resized = () => {
      measure()
      // Phones change the height while scrolling; only a new width needs a new picture size
      if (sea && (window.innerWidth !== width || Math.abs(canvas.clientHeight - height) > 160)) sea.size()
      width = window.innerWidth
      dirty = true
    }
    resized()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    window.addEventListener('resize', resized, { signal })
    raf = requestAnimationFrame(frame)
    root.classList.add('live')

    const seen = new IntersectionObserver(
      (list) =>
        list.forEach((e) => {
          if (!e.isIntersecting) return
          e.target.classList.add('on')
          seen.unobserve(e.target)
        }),
      { rootMargin: '0px 0px -12% 0px' },
    )
    root.querySelectorAll('.rv').forEach((e) => seen.observe(e))

    return () => {
      stop.abort()
      cancelAnimationFrame(raf)
      ro.disconnect()
      seen.disconnect()
      sea?.destroy()
      canvas.remove()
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
