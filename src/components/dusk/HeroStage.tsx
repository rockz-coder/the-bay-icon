'use client'

import Link from 'next/link'
import React, { useCallback, useEffect, useRef, useState } from 'react'

import { stage } from './stage'

/*
 * Bay Icon: the first screen of the home page and the project pages. The visitor holds the model:
 * drag = turn it, a number = the building shows it, a gold ring = look inside.
 * Without 3D the words, the numbers and the picture stay. Styles: hero-stage.css.
 */

export type HeroPlace = {
  /** ring on the building, e.g. "s-lobby" */
  ring: string
  title: string
  text?: string | null
  facts?: string[]
  picture?: React.ReactNode
}
export type HeroItem = {
  id: string
  value: string
  label: string
  /** small text of the label on the building */
  note?: string | null
  show?: string | null
  /** home page: another place on the coast */
  cam?: string
  href?: string
  places?: HeroPlace[]
}

const Arrow: React.FC<{ back?: boolean }> = ({ back }) => (
  <svg aria-hidden="true" viewBox="0 0 20 20">
    <path d={back ? 'M12.5 4 6.5 10l6 6' : 'm7.5 4 6 6-6 6'} />
  </svg>
)

export const HeroStage: React.FC<{
  cam?: string | null
  items: HeroItem[]
  /** Rings of a project page; on the home page every item has its own */
  places?: HeroPlace[]
  tour?: boolean
  children: React.ReactNode
}> = ({ cam, items, places, tour = false, children }) => {
  const root = useRef<HTMLDivElement>(null)
  const line = useRef<HTMLOListElement>(null)
  const back = useRef<HTMLElement | null>(null)
  const [now, setNow] = useState(tour ? 0 : -1)
  const [open, setOpen] = useState(-1)
  const [play, setPlay] = useState(true)
  const [seen, setSeen] = useState(true)
  const item = items[now]
  const list = (tour ? item?.places : places) || []
  const room = list[open]
  const start = (tour ? item?.cam : cam) || ''

  // the 3D reads this object in every picture
  useEffect(() => {
    Object.assign(stage, {
      cam: start,
      point: room?.ring || '',
      show: room ? '' : item?.show || '',
      zone: room?.ring.startsWith('b-') ? Number(room.ring.slice(2)) - 1 : -1,
      fresh: true,
    })
  }, [start, room, item])
  useEffect(() => {
    Object.assign(stage, { yaw: 0, pitch: 0, v: 0, drag: false, touch: [0, 0, 0] })
    const el = root.current
    if (!el) return
    // nothing plays while nobody sees it
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 })
    io.observe(el)
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) setPlay(false)
    return () => io.disconnect()
  }, [])

  // whoever scrolls on and comes back sees the whole building again, not the same show
  useEffect(() => {
    if (seen) return
    setOpen(-1)
    if (!tour) setNow(-1)
  }, [seen, tour])

  // phone: the chosen number slides into view
  useEffect(() => {
    const el = line.current?.children[now] as HTMLElement | undefined
    if (el) line.current?.scrollTo({ left: el.offsetLeft - 22, behavior: 'smooth' })
  }, [now])

  // project page: first the whole building, then number after number, once
  useEffect(() => {
    if (tour || !play || !seen || now >= 0 || !items.some((x) => x.show)) return
    const id = setTimeout(() => setNow(0), 6500)
    return () => clearTimeout(id)
  }, [tour, play, seen, now, items])
  const next = () => {
    if (now + 1 < items.length) return setNow(now + 1)
    setNow(tour ? 0 : -1)
    setPlay(false)
  }

  const pick = (i: number) => {
    setPlay(false)
    setOpen(-1)
    setNow(!tour && !play && i === now ? -1 : i)
  }
  const look = (i: number) => {
    if (open < 0) back.current = document.activeElement as HTMLElement
    setPlay(false)
    setOpen(i)
    if (!tour) setNow(-1)
  }
  const close = useCallback(() => {
    setOpen(-1)
    back.current?.focus({ preventScroll: true })
    back.current = null
  }, [])
  useEffect(() => {
    if (open < 0) return
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [open, close])

  /* turning by hand */
  const hold = useRef({ x: 0, y: 0, t: 0, far: 0 })
  const down = (e: React.PointerEvent) => {
    if (e.button) return
    hold.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, far: 0 }
    stage.drag = true
    stage.v = 0
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') {
      const r = e.currentTarget.getBoundingClientRect()
      stage.touch = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, 1]
    }
    if (!stage.drag) return
    const h = hold.current
    const [dx, dy] = [e.clientX - h.x, e.clientY - h.y]
    h.far += Math.abs(dx) + Math.abs(dy)
    const turn = (-dx / Math.max(700, window.innerWidth)) * 3.4
    stage.yaw += turn
    if (e.pointerType === 'mouse') stage.pitch += (dy / window.innerHeight) * 0.9
    stage.v = (turn / Math.max(8, e.timeStamp - h.t)) * 1000 * 0.6
    Object.assign(h, { x: e.clientX, y: e.clientY, t: e.timeStamp })
    if (h.far > 6) setPlay(false)
  }
  const up = (e: React.PointerEvent) => {
    if (!stage.drag) return
    stage.drag = false
    stage.v = e.timeStamp - hold.current.t > 90 ? 0 : Math.max(-1.6, Math.min(1.6, stage.v))
    if (hold.current.far < 6 && open >= 0) close()
  }
  const turn = (v: number) => {
    setPlay(false)
    stage.v = v
  }

  return (
    <div
      className="hs"
      data-hero
      data-inside={room ? '' : undefined}
      data-play={play && seen ? '' : undefined}
      onPointerLeave={() => (stage.touch = [stage.touch[0], stage.touch[1], 0])}
      ref={root}
    >
      <div className="hs-hand" onPointerCancel={up} onPointerDown={down} onPointerMove={move} onPointerUp={up} />

      <ul aria-label="Look inside" className="hs-rings">
        {list.map((x, i) => (
          <li data-open={i === open ? '' : undefined} data-ring={x.ring} key={x.ring}>
            <button aria-expanded={i === open} onClick={() => (i === open ? close() : look(i))} type="button">
              <span>{x.title}</span>
            </button>
          </li>
        ))}
      </ul>

      {item && !room && (
        <p className="hs-mark" data-mark key={item.id}>
          {tour && item.href ? (
            <Link href={item.href}>
              <b>{item.value}</b>
              <span>{`Discover ${item.value}`}</span>
            </Link>
          ) : (
            <span aria-hidden="true">
              <b data-floor={item.show === 'floors' ? '' : undefined}>{item.show === 'floors' ? null : item.value}</b>
              <span>{item.note || item.label}</span>
            </span>
          )}
        </p>
      )}

      <div className="hs-main">
        <div className="hs-words" inert={Boolean(room)}>
          {children}
        </div>
        {room && (
          <div aria-live="polite" className="hs-room" key={room.ring}>
            {room.picture && <div className="hs-photo">{room.picture}</div>}
            <h2>{room.title}</h2>
            {room.text && <p>{room.text}</p>}
            {(room.facts || []).length > 0 && (
              <ul>
                {(room.facts || []).map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
            <div className="hs-row">
              <button aria-label="Place before" className="hs-round" onClick={() => look((open + list.length - 1) % list.length)} type="button">
                <Arrow back />
              </button>
              <button aria-label="Next place" className="hs-round" onClick={() => look((open + 1) % list.length)} type="button">
                <Arrow />
              </button>
              <button className="hs-back" onClick={close} type="button">
                Back to the whole view
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="hs-bar">
        <ol className={tour ? 'hs-items hs-names' : 'hs-items'} ref={line}>
          {items.map((x, i) => (
            <li data-now={i === now ? '' : undefined} key={x.id}>
              {x.show || tour ? (
                <button aria-pressed={i === now} onClick={() => pick(i)} type="button">
                  <b>{x.value}</b>
                  <span>{x.label}</span>
                  <i aria-hidden="true" onAnimationEnd={next} />
                </button>
              ) : (
                <div>
                  <b>{x.value}</b>
                  <span>{x.label}</span>
                </div>
              )}
            </li>
          ))}
        </ol>
        <div className="hs-tools">
          <button aria-label="Turn left" className="hs-round" onClick={() => turn(1.5)} type="button">
            <Arrow back />
          </button>
          <span>Drag to turn</span>
          <button aria-label="Turn right" className="hs-round" onClick={() => turn(-1.5)} type="button">
            <Arrow />
          </button>
          <button
            aria-label={play ? 'Stop the show' : 'Play the show'}
            className="hs-round hs-play"
            onClick={() => {
              setOpen(-1)
              setPlay(!play)
              if (!play && now < 0) setNow(0)
            }}
            type="button"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20">
              <path d={play ? 'M7 5v10M13 5v10' : 'M7 4.5v11l8.5-5.5z'} />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}
