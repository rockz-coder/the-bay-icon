'use client'

import Link from 'next/link'
import React, { useEffect, useMemo, useState } from 'react'

import { Media } from '@/components/Media'
import { formatTaka } from '@/lib/format'
import { tierFor } from '@/lib/hotel/tiers'
import type { Media as MediaType } from '@/payload-types'

import { SHARE_LABEL } from './labels'
import { takePearls } from './PearlScene'

/* Bay Icon: parts of the pages that react to the visitor. */

const num = (n: number) => n.toLocaleString('en-IN')
/** "৳12 – 15 Lakh" (the unit once when both sides share it) */
const range = (low: number, high: number) => {
  const a = formatTaka(low)
  const b = formatTaka(high)
  const unit = a.split(' ')[1]
  return unit && unit === b.split(' ')[1] ? `${a.split(' ')[0]} – ${b.slice(1)}` : `${a} – ${b}`
}

const Line: React.FC<{
  id: string
  label: string
  shown: string
  min: number
  max: number
  step: number
  value: number
  hide?: boolean
  onChange: (n: number) => void
}> = ({ id, label, shown, min, max, step, value, hide, onChange }) => (
  <div className="pb-line">
    <label className={hide ? 'sr-only' : undefined} htmlFor={id}>
      {label}
    </label>
    {!hide && <output htmlFor={id}>{shown}</output>}
    <input
      aria-valuetext={shown}
      id={id}
      max={max}
      min={min}
      onChange={(e) => onChange(Number(e.target.value))}
      step={step}
      style={{ '--f': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
      type="range"
      value={value}
    />
  </div>
)

/** Tells the payment plan which size is chosen on the string of pearls */
const SQFT = 'bay-sqft'

/* ---------------- one pearl = 50 square feet ---------------- */

export const OwnString: React.FC<{
  picks: number[]
  pricePerSqft: number | null
  returnMin: number
  returnMax: number
  tiers: {
    minSqft: number
    name: string
    freeNights: number | null
    personalDiscount: number | null
  }[]
  buttonLabel: string
  buttonUrl: string
}> = ({ picks, pricePerSqft, returnMin, returnMax, tiers, buttonLabel, buttonUrl }) => {
  const [i, setI] = useState(Math.min(3, picks.length - 1))
  const sqft = picks[i]
  const pearls = Math.max(1, Math.round(sqft / 50))
  const price = pricePerSqft ? sqft * pricePerSqft : null
  const { current, next } = tierFor(tiers, sqft)
  useEffect(() => {
    takePearls(pearls)
    window.dispatchEvent(new CustomEvent(SQFT, { detail: sqft }))
  }, [pearls, sqft])
  return (
    <>
      <p aria-live="polite" className="pb-own-n">
        <b>{num(sqft)}</b> square feet
      </p>
      <Line
        hide
        id="pb-sqft"
        label="How much I want to own"
        max={picks.length - 1}
        min={0}
        onChange={setI}
        shown={`${num(sqft)} square feet`}
        step={1}
        value={i}
      />
      <dl aria-live="polite" className="pb-own-d">
        <div>
          <dt>You pay</dt>
          <dd>{price ? formatTaka(price) : 'On request'}</dd>
        </div>
        <div>
          <dt>Planned income a year</dt>
          <dd>
            {price
              ? range((price * returnMin) / 100, (price * returnMax) / 100)
              : `${returnMin}–${returnMax}%`}
          </dd>
        </div>
        <div>
          <dt>{current ? `${current.name} member` : 'Club member'}</dt>
          <dd>
            {current?.freeNights
              ? `${current.freeNights} free nights`
              : next
                ? `from ${num(next.minSqft)} sft`
                : '–'}
          </dd>
        </div>
      </dl>
      <Link className="bd-btn" href={buttonUrl}>
        {buttonLabel}
      </Link>
    </>
  )
}

/* ---------------- one large pearl, then a small one every month ---------------- */

export const PayPlan: React.FC<{
  picks: number[]
  pricePerSqft: number
  down: number
  months: number
}> = ({ picks, pricePerSqft, down, months }) => {
  const [sqft, setSqft] = useState(picks[Math.min(3, picks.length - 1)])
  useEffect(() => {
    const onPick = (e: Event) => setSqft((e as CustomEvent<number>).detail)
    window.addEventListener(SQFT, onPick)
    return () => window.removeEventListener(SQFT, onPick)
  }, [])
  const price = sqft * pricePerSqft
  const first = (price * down) / 100
  return (
    <div className="dk-plan">
      <div aria-label="How much I want to own" className="pb-tabs" role="group">
        {picks.map((n) => (
          <button aria-pressed={n === sqft} key={n} onClick={() => setSqft(n)} type="button">
            {num(n)} sft
          </button>
        ))}
      </div>
      <ol aria-live="polite">
        <li>
          <i />
          <b>{formatTaka(first)}</b>
          <span>at the start, {down}% of the price</span>
        </li>
        {months > 0 && (
          <li>
            <div aria-hidden="true">
              {Array.from({ length: months }, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <b>{formatTaka((price - first) / months)}</b>
            <span>every month, for {months} months</span>
          </li>
        )}
        <li>
          <i className="gold" />
          <b>{formatTaka(price)}</b>
          <span>together, for {num(sqft)} square feet in your name</span>
        </li>
      </ol>
      <Link className="bd-btn" href="/book-a-visit">
        Talk to an advisor
      </Link>
    </div>
  )
}

/* ---------------- the rooms: a list of names and a round window ---------------- */

export type PearlRoom = {
  slug: string
  title: string
  sizeSqft: number
  view: string
  bed: string
  price: number | null
  available: number
  image: MediaType | null
  project: string | null
}

const Window: React.FC<{ room: PearlRoom }> = ({ room }) => (
  <figure className="pb-window">
    <div>
      {room.image && (
        <Media
          fill
          imgClassName="bd-cover"
          key={room.slug}
          resource={room.image}
          size="(max-width: 900px) 92vw, 760px"
        />
      )}
    </div>
    <figcaption>
      <b>{room.title}</b>
      <dl>
        <div>
          <dt>Size</dt>
          <dd>{room.sizeSqft} sft</dd>
        </div>
        <div>
          <dt>Bed</dt>
          <dd>{room.bed.replace(/ bed$/, '')}</dd>
        </div>
        <div>
          <dt>View</dt>
          <dd>{room.view.replace(/ view$/i, '')}</dd>
        </div>
        <div>
          <dt>Still free</dt>
          <dd>{room.available} rooms</dd>
        </div>
      </dl>
    </figcaption>
  </figure>
)

const VIEWS = ['Sea view', 'Partial sea view', 'Hill view', 'City view']

/** Page "Rooms": every room type, by hotel and view; the round window shows the one you point at */
export const RoomFinder: React.FC<{
  rooms: PearlRoom[]
  head: React.ReactNode
  children?: React.ReactNode
}> = ({ rooms, head, children }) => {
  const hotels = [...new Set(rooms.map((r) => r.project))]
  const [hotel, setHotel] = useState(hotels[0])
  const [view, setView] = useState<string | null>(null)
  const [slug, setSlug] = useState('')
  const here = rooms.filter((r) => r.project === hotel)
  const views = VIEWS.filter((v) => here.some((r) => r.view === v))
  const list = view ? here.filter((r) => r.view === view) : here
  const room = list.find((r) => r.slug === slug) || list[0]
  if (!here.length) return null
  return (
    <>
      {head}
      <div className="dk-choose">
        {hotels.length > 1 && (
          <div aria-label="Hotel" className="pb-tabs big" role="group">
            {hotels.map((h) => (
              <button
                aria-pressed={h === hotel}
                key={h}
                onClick={() => {
                  setHotel(h)
                  setView(null)
                }}
                type="button"
              >
                {h}
              </button>
            ))}
          </div>
        )}
        <div aria-label="View" className="pb-tabs" role="group">
          <button aria-pressed={!view} onClick={() => setView(null)} type="button">
            All views
          </button>
          {views.map((v) => (
            <button aria-pressed={v === view} key={v} onClick={() => setView(v)} type="button">
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="dk-finder">
        <ul>
          {list.map((r) => (
            <li className={r === room ? 'on' : undefined} key={r.slug}>
              <Link
                href={`/rooms/${r.slug}`}
                onFocus={() => setSlug(r.slug)}
                onPointerEnter={() => setSlug(r.slug)}
              >
                <b>{r.title}</b>
                <span>
                  {r.sizeSqft} sft, {r.view.toLowerCase()}, {r.bed}
                </span>
                <span>{r.available ? `${r.available} still free` : 'Sold out'}</span>
                <em>{r.price ? formatTaka(r.price) : 'On request'}</em>
              </Link>
            </li>
          ))}
          {children && <li className="dk-note">{children}</li>}
        </ul>
        <div>{room && <Window room={room} />}</div>
      </div>
    </>
  )
}

export const RoomWindow: React.FC<{
  rooms: PearlRoom[]
  head: React.ReactNode
  children?: React.ReactNode
}> = ({ rooms, head, children }) => {
  const hotels = useMemo(() => [...new Set(rooms.map((r) => r.project))], [rooms])
  const [hotel, setHotel] = useState(hotels[0])
  const list = useMemo(() => rooms.filter((r) => r.project === hotel).slice(0, 6), [rooms, hotel])
  const [slug, setSlug] = useState(list[0]?.slug)
  const room = list.find((r) => r.slug === slug) || list[0]
  if (!room) return null
  return (
    <div className="pb-rooms">
      <div className="pb-rooms-l">
        {head}
        {hotels.length > 1 && (
          <div aria-label="Hotel" className="pb-tabs" role="group">
            {hotels.map((h) => (
              <button aria-pressed={h === hotel} key={h} onClick={() => setHotel(h)} type="button">
                {h}
              </button>
            ))}
          </div>
        )}
        <ul className="pb-names">
          {list.map((r) => (
            <li className={r === room ? 'on' : undefined} key={r.slug}>
              <Link
                href={`/rooms/${r.slug}`}
                onFocus={() => setSlug(r.slug)}
                onPointerEnter={() => setSlug(r.slug)}
              >
                <b>{r.title}</b>
                <span>{r.sizeSqft} sft</span>
                <span>{r.price ? formatTaka(r.price) : 'On request'}</span>
              </Link>
            </li>
          ))}
        </ul>
        {children}
      </div>
      <Window room={room} />
    </div>
  )
}

/* ---------------- a year: 365 small pearls ---------------- */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
/** How busy the coast is in each month (example) */
const SEASON = [1, 0.95, 0.8, 0.6, 0.45, 0.4, 0.4, 0.45, 0.5, 0.75, 0.9, 1.05]
const NIGHTS = DAYS.flatMap((n, m) =>
  Array.from({ length: n }, (_, d) => ({
    m,
    d,
    score: SEASON[m] + (((m * 31 + d) * 7919) % 101) / 160,
  })),
)
const RANK = NIGHTS.map((_, i) => i).sort((a, b) => NIGHTS[b].score - NIGHTS[a].score)
const ORDER = RANK.reduce<number[]>((o, night, place) => ((o[night] = place), o), [])
const spot = (turn: number, r: number) => {
  const a = turn * Math.PI * 2 - Math.PI / 2
  return [(300 + Math.cos(a) * r).toFixed(2), (300 + Math.sin(a) * r).toFixed(2)]
}
const DOTS = NIGHTS.map((_, i) => spot(i / 365, 262 + (i % 3) * 11 - 11))

export const YearRing: React.FC<{
  rooms: { title: string; sizeSqft: number; rate: number | null; splits: number[] }[]
  ownerShare: number
  note: string | null
  head: React.ReactNode
}> = ({ rooms, ownerShare, note, head }) => {
  const [r, setR] = useState(0)
  const [part, setPart] = useState(100)
  const [full, setFull] = useState(65)
  const [ownRate, setOwnRate] = useState<number | null>(null)
  const room = rooms[r]
  if (!room) return null
  const rate = ownRate ?? room.rate ?? 8000
  const mine = room.splits.includes(part) ? part : room.splits[0]
  const booked = Math.round((365 * full) / 100)
  const year = 365 * (full / 100) * rate * (ownerShare / 100) * (mine / 100)
  return (
    <div className="pb-year">
      <div className="pb-ring">
        <svg aria-label={`${booked} of 365 nights booked`} role="img" viewBox="0 0 600 600">
          {DOTS.map(([x, y], i) => (
            <circle
              className={ORDER[i] < booked ? 'on' : undefined}
              cx={x}
              cy={y}
              key={i}
              r="4.3"
            />
          ))}
          {MONTHS.map((m, i) => {
            const [x, y] = spot((DAYS.slice(0, i).reduce((a, b) => a + b, 0) + 15) / 365, 226)
            return (
              <text dominantBaseline="central" key={m} textAnchor="middle" x={x} y={y}>
                {m}
              </text>
            )
          })}
        </svg>
        <p aria-live="polite">
          <span>Your part of a year</span>
          <b>{formatTaka(year)}</b>
          <span>
            {booked} nights, {num(rate)} taka a night
          </span>
        </p>
      </div>
      <div className="pb-year-f">
        {head}
        <div className="pb-pick" hidden={rooms.length < 2}>
          <label htmlFor="pb-room">Room</label>
          <select
            id="pb-room"
            onChange={(e) => {
              setR(Number(e.target.value))
              setOwnRate(null)
            }}
            value={r}
          >
            {rooms.map((x, i) => (
              <option key={x.title} value={i}>
                {x.title}, {x.sizeSqft} sft
              </option>
            ))}
          </select>
        </div>
        <div aria-label="You own" className="pb-tabs" role="group">
          {room.splits.map((s) => (
            <button aria-pressed={s === mine} key={s} onClick={() => setPart(s)} type="button">
              {SHARE_LABEL[s] || `${s}%`}
            </button>
          ))}
        </div>
        <Line
          id="pb-full"
          label="Nights booked"
          max={95}
          min={20}
          onChange={setFull}
          shown={`${booked} of 365`}
          step={5}
          value={full}
        />
        <Line
          id="pb-rate"
          label="Price of one night"
          max={40000}
          min={4000}
          onChange={setOwnRate}
          shown={`৳${num(rate)}`}
          step={500}
          value={rate}
        />
        <p className="bd-small">
          Owners receive {ownerShare}% of the room income in this example. {note}
        </p>
      </div>
    </div>
  )
}

/* ---------------- the club: a card you can hold ---------------- */

export type ClubLevel = {
  name: string
  minSqft: number
  color: string | null
  tagline: string | null
  image: MediaType | null
  discount: number | null
  nights: number | null
  reward: number | null
  summary: string | null
}

export const ClubLevels: React.FC<{
  levels: ClubLevel[]
  head: React.ReactNode
  children?: React.ReactNode
}> = ({ levels, head, children }) => {
  const [i, setI] = useState(0)
  const level = levels[i]
  return (
    <div className="dk-club">
      <div>
        {head}
        <div aria-label="Club levels" className="dk-levels" role="group">
          {levels.map((l, j) => (
            <button
              aria-pressed={i === j}
              key={l.name}
              onClick={() => setI(j)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setI(j)}
              type="button"
            >
              <b>{l.name}</b>
              <span>from {num(l.minSqft)} sft</span>
            </button>
          ))}
        </div>
        {children}
      </div>
      <div aria-live="polite">
        <div
          className="dk-member"
          onPointerLeave={(e) => {
            e.currentTarget.style.setProperty('--x', '0')
            e.currentTarget.style.setProperty('--y', '0')
          }}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse') return
            const r = e.currentTarget.getBoundingClientRect()
            e.currentTarget.style.setProperty('--x', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
            e.currentTarget.style.setProperty('--y', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
          }}
        >
          <div key={level.name} style={{ background: level.color || '#3b2c3c' }}>
            {level.image ? (
              <Media fill imgClassName="bd-cover" resource={level.image} size="(max-width: 900px) 92vw, 680px" />
            ) : (
              <span>{level.name}</span>
            )}
          </div>
        </div>
        <dl className="dk-figures">
          {(
            [
              ['free nights a year', level.nights],
              ['off your room', level.discount == null ? null : `${level.discount}%`],
              ['reward when you refer a friend', level.reward == null ? null : `${level.reward}%`],
            ] as const
          ).map(([label, value]) =>
            value == null ? null : (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ),
          )}
        </dl>
        <p>{level.summary}</p>
      </div>
    </div>
  )
}
