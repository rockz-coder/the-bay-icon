'use client'

import React, { useEffect, useRef } from 'react'

import { loadThree } from '../world/SeaScene'
import type { PearlApi } from './pearl'

/** Tells the string how many pearls are taken (one pearl = 50 square feet). */
export const takePearls = (count: number) =>
  window.dispatchEvent(new CustomEvent('pb-own', { detail: count }))

type Stop = { stage: number; from: number; to: number; top: number; bottom: number }

/**
 * Bay Icon: the 3D behind the home design "The pearl of the bay".
 * <section data-stage="2"> says what the pearl is while this part is read (stages: pearl.js);
 * data-tone="dark | light" gives the header its colour.
 */
export const PearlScene: React.FC<{
  /** Second 3D of a page (design "Still water"): starts late, leaves header and classes alone */
  second?: boolean
}> = ({ second }) => {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const box = ref.current
    const root = box?.closest<HTMLElement>('.pb')
    if (!box || !root) return
    const page = root.closest('.bd')
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
    const stop = new AbortController()
    const { signal } = stop
    let world: PearlApi | null = null
    let canvas: HTMLCanvasElement | null = null
    let stops: Stop[] = []
    let tones: { top: number; hour: number }[] = []
    let height = window.innerHeight
    let width = window.innerWidth
    let own = 6
    let now = -1
    let tone = 0
    const [LIVE, STILL] = second ? ['pearl-live', 'pearl-still'] : ['live', 'still']
    let raf = 0
    let before = 0

    const measure = () => {
      const s = window.scrollY
      height = window.innerHeight
      stops = [...root.querySelectorAll<HTMLElement>('[data-stage]')].map((el) => {
        const r = el.getBoundingClientRect()
        const top = r.top + s
        return {
          stage: Number(el.dataset.stage),
          top,
          bottom: top + r.height,
          from: top,
          to: Math.max(top, top + r.height - height),
        }
      })
      tones = [...root.querySelectorAll<HTMLElement>('[data-tone]')].map((el) => ({
        top: el.getBoundingClientRect().top + s,
        hour: el.dataset.tone === 'dark' ? 21 : 10,
      }))
    }
    /** 1.4 = on the way from stage 1 to stage 2 */
    const stageAt = (y: number) => {
      const seen = stops.filter((p) => y + height > p.top && y < p.bottom)
      if (!seen.length) return null
      const main = seen.find((p) => p.stage >= 5)
      if (main && seen.every((p) => p.stage >= 5)) return main
      const story = stops.filter((p) => p.stage < 5)
      let i = 0
      while (i < story.length - 1 && y >= story[i + 1].from) i++
      const a = story[i]
      const b = story[i + 1]
      const u = b && y > a.to ? (y - a.to) / Math.max(1, b.from - a.to) : 0
      return { ...a, stage: a.stage + (b ? (b.stage - a.stage) * u : 0) }
    }
    const frame = (t: number) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden) return
      const dt = Math.min(0.1, (t - before) / 1000)
      before = t
      const y = window.scrollY
      let hour = 21
      for (const x of tones) if (y + 42 >= x.top) hour = x.hour
      if (!second && hour !== tone) {
        tone = hour
        window.dispatchEvent(new CustomEvent('bd-tone', { detail: hour }))
      }
      const at = stageAt(y)
      const last = stops.filter((p) => p.stage < 5).pop()
      if (!second) page?.classList.toggle('pb-open', !!last && y + 96 < last.to + height * 0.6)
      if (!world || !at) return
      if (at.stage >= 5) now = -1
      else if (now < 0 || calm || Math.abs(at.stage - now) > 2.2) now = at.stage
      else now += (at.stage - now) * (1 - Math.exp(-dt * 6))
      world.draw({
        t: t / 1000,
        dt,
        stage: at.stage >= 5 ? at.stage : now,
        own,
        lift: (y - at.top) / height,
      })
    }

    window.addEventListener('pb-own', (e) => (own = (e as CustomEvent<number>).detail), { signal })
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
      root.classList.add(STILL)
      console.info('The 3D pearl is not shown, the pictures stay:', e.message)
    }
    const start = async () => {
      const probe = document.createElement('canvas').getContext('webgl2')
      if (!probe) throw new Error('no WebGL 2')
      probe.getExtension('WEBGL_lose_context')?.loseContext()
      const [{ Pearl }] = await Promise.all([import('./pearl.js'), loadThree()])
      if (signal.aborted) return
      canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      box.append(canvas)
      world = Pearl(canvas, { small: window.innerWidth < 760, calm })
      canvas.addEventListener('webglcontextlost', () => failed(new Error('context lost')))
      root.classList.add(LIVE)
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(root)
    raf = requestAnimationFrame(frame)
    // As the second 3D it waits until the visitor comes near
    const near = new IntersectionObserver(
      (list) => {
        if (!list.some((e) => e.isIntersecting)) return
        near.disconnect()
        start().catch(failed)
      },
      { rootMargin: '150% 0px' },
    )
    const first = second && root.querySelector('[data-stage]')
    if (first) near.observe(first)
    else start().catch(failed)
    return () => {
      stop.abort()
      near.disconnect()
      cancelAnimationFrame(raf)
      ro.disconnect()
      world?.destroy()
      world = null
      canvas?.remove()
      root.classList.remove(LIVE, STILL)
      if (second) return
      page?.classList.remove('pb-open')
      window.dispatchEvent(new CustomEvent('bd-tone', { detail: null }))
    }
  }, [second])

  return <div aria-hidden="true" className="pb-bg" ref={ref} />
}
