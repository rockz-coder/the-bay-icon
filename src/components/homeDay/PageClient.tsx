'use client'

import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'

import { Media } from '@/components/Media'
import type { Media as MediaType } from '@/payload-types'
import { formatTaka } from '@/lib/format'

import type { ViewType } from '@/lib/hotel/constants'

import { lightWindows, lightZone, showView } from '../world/SeaScene'

/* Bay Icon: parts of the inner pages that react to the visitor. */

/* ---------------- Projects: three balcony doors ---------------- */

export type Door = {
  slug: string
  title: string
  place: string | null
  text: string | null
  stage: string
  image: MediaType | null
}

export const Doors: React.FC<{ items: Door[] }> = ({ items }) => {
  const [on, setOn] = useState(0)
  return (
    <ul className="bd-doors" style={{ '--n': items.length } as React.CSSProperties}>
      {items.map((d, i) => (
        <li className={i === on ? 'on' : undefined} key={d.slug} onFocus={() => setOn(i)} onMouseEnter={() => setOn(i)}>
          <Link href={`/projects/${d.slug}`}>
            {d.image && <Media fill imgClassName="bd-cover" resource={d.image} size="(max-width: 900px) 92vw, 760px" />}
            <div className="bd-door-t">
              <h3>{d.title}</h3>
              <p>{d.place}</p>
              <div>
                <p>{d.text}</p>
                <span className="bd-link">See the project</span>
              </div>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/* ---------------- One project: the rooms, lit in the 3D hotel ---------------- */

export type KindOfRoom = {
  slug: string
  title: string
  sizeSqft: number
  rooms: number
  bed: string
  view: string
  price: number | null
}

export const LitRooms: React.FC<{ rooms: KindOfRoom[]; head: React.ReactNode }> = ({ rooms, head }) => {
  const [i, setI] = useState(0)
  const room = rooms[i]
  const box = useRef<HTMLDivElement>(null)
  const lights = room?.rooms ?? 0
  useEffect(() => {
    const el = box.current
    if (!el) return
    // The windows of this room type go on while this part is on the screen
    const seen = new IntersectionObserver(([e]) => lightWindows(e.isIntersecting ? lights : 6))
    seen.observe(el)
    return () => seen.disconnect()
  }, [lights])
  if (!room) return null
  return (
    <div className="bd-lit" ref={box}>
      {head}
      <div className="bd-card rv">
        <div aria-label="Room types" className="bd-kinds" role="group">
          {rooms.map((r, j) => (
            <button aria-pressed={i === j} key={r.slug} onClick={() => setI(j)} type="button">
              {r.title}
              <em>{r.sizeSqft} sft</em>
            </button>
          ))}
        </div>
        <div aria-live="polite" className="bd-kind">
          <p className="bd-big">
            {room.rooms} {room.rooms === 1 ? 'window' : 'windows'} light up
          </p>
          <p>
            That is every {room.title}: {room.sizeSqft} sft, {room.bed.toLowerCase()}, {room.view.toLowerCase()}.
            {room.price ? ` A whole room is ${formatTaka(room.price)}.` : ''}
          </p>
          <Link className="bd-btn" href={`/rooms/${room.slug}`}>
            See this room
          </Link>
        </div>
      </div>
    </div>
  )
}

/* ---------------- Sabrang: one zone after the other gets the light ---------------- */

export const Zones: React.FC<{
  items: { title: string; text: string | null; image: MediaType | null }[]
}> = ({ items }) => {
  const box = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const list = [...(box.current?.children || [])] as HTMLElement[]
    const inside = new Set<number>()
    const seen = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          const i = list.indexOf(e.target as HTMLElement)
          if (e.isIntersecting) inside.add(i)
          else inside.delete(i)
        })
        const now = inside.size ? Math.max(...inside) : -1
        lightZone(now)
        list.forEach((l, i) => l.classList.toggle('now', i === now))
      },
      { rootMargin: '-46% 0px -46% 0px' },
    )
    list.forEach((l) => seen.observe(l))
    return () => {
      seen.disconnect()
      lightZone(-1)
    }
  }, [])
  return (
    <ol className="bd-zones" ref={box}>
      {items.map((z) => (
        <li key={z.title}>
          <div className="bd-card">
            {z.image && (
              <div className="bd-hotel-p">
                <Media fill imgClassName="bd-cover" resource={z.image} size="(max-width: 900px) 92vw, 480px" />
              </div>
            )}
            <h3>{z.title}</h3>
            <p>{z.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/* ---------------- YouTube, loaded only after a click ---------------- */

export const Video: React.FC<{ url: string; title: string }> = ({ url, title }) => {
  const [on, setOn] = useState(false)
  const id = /(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{6,})/.exec(url)?.[1]
  if (!id) return null
  return (
    <div className="bd-video">
      {on ? (
        <iframe
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={title}
        />
      ) : (
        <button onClick={() => setOn(true)} type="button">
          <svg aria-hidden="true" height="30" viewBox="0 0 24 24" width="30">
            <path d="M6 3.5v17l15-8.5z" fill="currentColor" />
          </svg>
          Play the video
        </button>
      )}
    </div>
  )
}

/** The 3D camera looks from the balcony of this room */
export const ViewFrom: React.FC<{ view: ViewType }> = ({ view }) => {
  useEffect(() => {
    showView(view)
    return () => {
      showView('sea')
    }
  }, [view])
  return null
}
