'use client'

import { usePathname } from 'next/navigation'
import React, { useEffect, useRef } from 'react'

/**
 * Bay Icon: movement while scrolling, for every page (it lives in the site layout).
 *   [data-p]  gets --p from 0 to 1 while it is scrolled
 *   .rv       gets the class "on" when it comes into the picture
 * The header is light or dark: the page says so with the event "bd-tone" (dusk/DuskScene.tsx).
 */
export const Motion: React.FC = () => {
  const ref = useRef<HTMLSpanElement>(null)
  const opened = useRef<(() => void) | null>(null)
  const path = usePathname()

  useEffect(() => {
    const root = ref.current?.closest<HTMLElement>('.bd')
    if (!root) return
    const stop = new AbortController()
    const { signal } = stop
    let moving: { el: HTMLElement; from: number; way: number; p: number }[] = []
    let raf = 0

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
      const height = window.innerHeight
      moving = [...root.querySelectorAll<HTMLElement>('[data-p]')].map((el) => {
        const r = el.getBoundingClientRect()
        const top = r.top + s
        // Taller than the screen = a pinned part: it runs while the part stands still
        // The first screen starts at 0, also when it is only a little taller than the screen
        if (top < 4 && r.height < height * 1.3) return { el, from: 0, way: height * 0.7, p: -1 }
        return r.height > height * 1.3
          ? { el, from: top, way: r.height - height, p: -1 }
          : { el, from: top - height * 0.86, way: Math.max(1, height * 0.5 + r.height * 0.4), p: -1 }
      })
      root.querySelectorAll('.rv:not(.on)').forEach((e) => seen.observe(e))
    }
    const frame = () => {
      raf = requestAnimationFrame(frame)
      if (document.hidden) return
      const y = window.scrollY
      root.classList.toggle('scrolled', y > 30)
      for (const m of moving) {
        const p = Math.min(1, Math.max(0, (y - m.from) / m.way))
        if (p === m.p) continue
        m.p = p
        m.el.style.setProperty('--p', p.toFixed(4))
      }
    }
    window.addEventListener(
      'bd-tone',
      (e) => root.classList.toggle('night', ((e as CustomEvent<number | null>).detail ?? 21) > 17),
      { signal },
    )
    window.addEventListener('resize', measure, { signal })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    raf = requestAnimationFrame(frame)
    opened.current = measure
    return () => {
      stop.abort()
      cancelAnimationFrame(raf)
      ro.disconnect()
      seen.disconnect()
      opened.current = null
    }
  }, [])

  // Another page was opened
  useEffect(() => opened.current?.(), [path])

  return (
    <>
      <span hidden ref={ref} />
      <noscript>
        <style>{'.bd .rv{opacity:1;transform:none}'}</style>
      </noscript>
    </>
  )
}
