'use client'

import Link from 'next/link'
import React, { useEffect, useMemo, useState } from 'react'

import { Media } from '@/components/Media'
import type { Media as MediaType } from '@/payload-types'
import { formatTaka } from '@/lib/format'
import { tierFor } from '@/lib/hotel/tiers'

import { SHARE_LABEL, TierCardArt } from '../hotel/shared'
import { lightWindows } from './SeaScene'

/* Bay Icon: the parts of the home design "One day at the hotel" that react to the visitor. */

const num = (n: number) => n.toLocaleString('en-IN')

/** "৳3.38 – 5.63 Lakh" (the unit once when both sides share it) */
const range = (low: number, high: number) => {
  const a = formatTaka(low)
  const b = formatTaka(high)
  const unit = a.split(' ')[1]
  return unit && unit === b.split(' ')[1] ? `${a.split(' ')[0]} – ${b.slice(1)}` : `${a} – ${b}`
}

const Slide: React.FC<{
  id: string
  label: string
  shown: string
  min: number
  max: number
  step: number
  value: number
  onChange: (n: number) => void
}> = ({ id, label, shown, min, max, step, value, onChange }) => (
  <div className="bd-slide">
    <label htmlFor={id}>{label}</label>
    <output htmlFor={id}>{shown}</output>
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

/* ---------------- 6 am: how much of the hotel is yours ---------------- */

export const OwnBar: React.FC<{
  picks: number[]
  pricePerSqft: number | null
  returnMin: number
  returnMax: number
  tiers: { minSqft: number; name: string; freeNights: number | null }[]
  linkLabel?: string | null
  linkUrl?: string | null
}> = ({ picks, pricePerSqft, returnMin, returnMax, tiers, linkLabel, linkUrl }) => {
  const [i, setI] = useState(Math.min(2, picks.length - 1))
  const sqft = picks[i]
  const price = pricePerSqft ? sqft * pricePerSqft : null
  const { current, next } = tierFor(tiers, sqft)
  const lights = Math.max(1, Math.round(sqft / 50))
  useEffect(() => {
    lightWindows(lights)
  }, [lights])

  return (
    <div className="bd-own">
      <div className="bd-own-a">
        <Slide
          id="bd-sqft"
          label="I want to own"
          max={picks.length - 1}
          min={0}
          onChange={setI}
          shown={`${num(sqft)} sft`}
          step={1}
          value={i}
        />
        <p className="bd-own-note">
          <i /> {lights === 1 ? '1 window is' : `${lights} windows are`} yours. One light = 50 sft.
        </p>
      </div>
      <dl aria-live="polite">
        <div>
          <dt>You pay</dt>
          <dd>{price ? formatTaka(price) : 'On request'}</dd>
        </div>
        <div>
          <dt>Yearly income*</dt>
          <dd>
            {price
              ? range((price * returnMin) / 100, (price * returnMax) / 100)
              : `${returnMin}–${returnMax}%`}
          </dd>
        </div>
        <div>
          <dt>Free nights</dt>
          <dd>
            {current?.freeNights
              ? `${current.freeNights} a year`
              : next
                ? `From ${num(next.minSqft)} sft`
                : '—'}
          </dd>
        </div>
      </dl>
      {linkLabel && linkUrl && (
        <Link className="bd-btn" href={linkUrl}>
          {linkLabel}
        </Link>
      )}
      <p className="bd-small">
        * Projected {returnMin}–{returnMax}% a year, not a guarantee.
      </p>
    </div>
  )
}

/* ---------------- 9 am: the rooms ---------------- */

export type RoomLine = {
  slug: string
  title: string
  sizeSqft: number
  view: string
  bed: string
  price: number | null
  available: number
  image: MediaType | null
}

export const RoomWindow: React.FC<{ rooms: RoomLine[]; children?: React.ReactNode }> = ({
  rooms,
  children,
}) => {
  const [i, setI] = useState(0)
  const room = rooms[i] || rooms[0]
  if (!room) return null
  return (
    <div className="bd-rooms">
      <div className="bd-window">
        {room.image && (
          <Media fill imgClassName="bd-cover" resource={room.image} size="(max-width: 900px) 100vw, 46vw" />
        )}
        <p>
          {room.title}
          <span>
            {room.bed} · {room.view}
          </span>
        </p>
      </div>
      <div>
        <ul className="bd-list">
          {rooms.map((r, j) => (
            <li key={r.slug}>
              <Link
                className={i === j ? 'on' : undefined}
                href={`/rooms/${r.slug}`}
                onFocus={() => setI(j)}
                onMouseEnter={() => setI(j)}
              >
                <b>{r.title}</b>
                <span className="bd-tiles" title={`${r.sizeSqft} sft`}>
                  {Array.from({ length: Math.ceil(r.sizeSqft / 50) }, (_, k) => (
                    <i
                      key={k}
                      style={{ '--w': Math.min(1, r.sizeSqft / 50 - k) } as React.CSSProperties}
                    />
                  ))}
                  <em>{r.sizeSqft} sft</em>
                </span>
                <span className="bd-price">
                  {r.price ? formatTaka(r.price) : 'On request'}
                  <small>{r.available > 0 ? `${r.available} left` : 'Sold out'}</small>
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {children}
      </div>
    </div>
  )
}

/* ---------------- Noon: one room, shared ---------------- */

const Plan: React.FC<{ part: number }> = ({ part }) => (
  <svg aria-hidden="true" className="bd-plan" viewBox="0 0 640 430">
    <defs>
      <pattern height="43" id="bd-grid" patternUnits="userSpaceOnUse" width="42">
        <path d="M42 0H0v43" fill="none" opacity=".5" stroke="currentColor" strokeWidth="1" />
      </pattern>
    </defs>
    {/* the sea and the balcony */}
    <path className="sea" d="M0 0h96v430H0z" />
    {[60, 150, 240, 330].map((y) => (
      <path className="wave" d={`M10 ${y}q14-12 28 0t28 0`} key={y} />
    ))}
    <path className="floor" d="M96 14h530v402H96z" />
    <path className="deck" d="M96 14h76v402H96z" />
    <path className="mine" d={`M96 14h${530 * part}v402H96z`} />
    <path d="M96 14h530v402H96z" fill="url(#bd-grid)" />
    <g className="things">
      {/* balcony chairs */}
      <rect height="42" rx="10" width="40" x="114" y="120" />
      <rect height="42" rx="10" width="40" x="114" y="262" />
      <circle cx="134" cy="213" r="15" />
      {/* bed */}
      <rect height="150" rx="8" width="164" x="262" y="26" />
      <rect className="soft" height="98" rx="8" width="164" x="262" y="78" />
      <rect className="soft" height="38" rx="8" width="66" x="272" y="34" />
      <rect className="soft" height="38" rx="8" width="66" x="350" y="34" />
      <rect height="34" rx="4" width="34" x="220" y="26" />
      <rect height="34" rx="4" width="34" x="434" y="26" />
      {/* sofa and table */}
      <rect height="62" rx="14" width="140" x="196" y="340" />
      <circle cx="266" cy="296" r="24" />
      {/* desk, wardrobe */}
      <rect height="36" rx="3" width="118" x="352" y="374" />
      <circle cx="411" cy="352" r="16" />
      <rect height="96" rx="3" width="38" x="582" y="318" />
      {/* bath */}
      <rect height="66" rx="26" width="118" x="498" y="28" />
      <circle cx="600" cy="142" r="17" />
      <ellipse cx="520" cy="204" rx="19" ry="25" />
    </g>
    <path className="wall" d="M96 14h530v402H96zM484 14v220h64M592 234h34M484 416v-66" />
    <path className="glass" d="M172 14v132M172 284v132" />
  </svg>
)

export const ShareRoom: React.FC<{
  rooms: { title: string; sizeSqft: number; price: number | null; splits: number[] }[]
  minSqft: number
  down: number
  months: number
  buttonLabel: string
  buttonUrl: string
  note: string | null
}> = ({ rooms, minSqft, down, months, buttonLabel, buttonUrl, note }) => {
  const [r, setR] = useState(0)
  const [split, setSplit] = useState(50)
  const room = rooms[r]
  if (!room) return null
  const small = (minSqft / room.sizeSqft) * 100
  const options = [
    ...room.splits.map((s) => ({ part: s, label: SHARE_LABEL[s] || `${s}%` })),
    { part: small, label: `Just ${minSqft} sft` },
  ]
  const now = options.find((o) => o.part === split) || options[options.length - 1]
  const price = room.price ? (room.price * now.part) / 100 : null
  const first = price ? (price * down) / 100 : null
  return (
    <div className="bd-share">
      <figure>
        <Plan part={now.part / 100} />
        <figcaption>
          The gold part is yours: {num(Math.round((room.sizeSqft * now.part) / 100))} of {room.sizeSqft} sft. The
          drawing is an example.
        </figcaption>
      </figure>
      <div className="bd-share-b">
        <label htmlFor="bd-room">Room</label>
        <select id="bd-room" onChange={(e) => setR(Number(e.target.value))} value={r}>
          {rooms.map((x, i) => (
            <option key={x.title} value={i}>
              {x.title}, {x.sizeSqft} sft
            </option>
          ))}
        </select>
        <div aria-label="Your part" className="bd-parts" role="group">
          {options.map((o) => (
            <button
              aria-pressed={o === now}
              key={o.label}
              onClick={() => setSplit(o.part)}
              type="button"
            >
              {o.label}
            </button>
          ))}
        </div>
        <p aria-live="polite" className="bd-big">
          {price ? formatTaka(price) : 'Price on request'}
        </p>
        {price && first && (
          <p>
            {formatTaka(first)} first ({down}%), then {formatTaka((price - first) / months)} a month for{' '}
            {months} months.
          </p>
        )}
        <Link className="bd-btn" href={buttonUrl}>
          {buttonLabel}
        </Link>
        {note && <p className="bd-small">{note}</p>}
      </div>
    </div>
  )
}

/* ---------------- 4 pm: a year of nights ---------------- */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
// Winter fills first in Cox's Bazar. Only for the drawing; the sum uses the slider.
const SEASON = [0.96, 0.9, 0.72, 0.5, 0.36, 0.22, 0.18, 0.2, 0.3, 0.6, 0.84, 1]

export const NightsYear: React.FC<{
  rooms: { title: string; sizeSqft: number; price: number | null; rate: number | null; splits: number[] }[]
  ownerShare: number
  note: string | null
}> = ({ rooms, ownerShare, note }) => {
  const [r, setR] = useState(0)
  const [part, setPart] = useState(100)
  const [full, setFull] = useState(65)
  const [ownRate, setOwnRate] = useState<number | null>(null)
  const order = useMemo(() => {
    const all = MONTHS.flatMap((_, m) =>
      Array.from({ length: DAYS[m] }, (_, d) => ({
        key: `${m}-${d}`,
        score: SEASON[m] + (((m * 31 + d) * 7919) % 101) / 160,
      })),
    ).sort((a, b) => b.score - a.score)
    return new Map(all.map((n, i) => [n.key, i]))
  }, [])
  const room = rooms[r]
  if (!room) return null
  const rate = ownRate ?? room.rate ?? 8000
  const mine = room.splits.includes(part) ? part : room.splits[0]
  const booked = Math.round((365 * full) / 100)
  const year = 365 * (full / 100) * rate * (ownerShare / 100) * (mine / 100)

  return (
    <div className="bd-year">
      <div className="bd-nights" role="img" aria-label={`${booked} of 365 nights booked`}>
        {MONTHS.map((m, i) => (
          <div key={m}>
            <span>{m}</span>
            {Array.from({ length: DAYS[i] }, (_, d) => (
              <i className={order.get(`${i}-${d}`)! < booked ? 'on' : undefined} key={d} />
            ))}
          </div>
        ))}
      </div>
      <div className="bd-year-b">
        <div>
          <label htmlFor="bd-iroom">Room</label>
          <select
            id="bd-iroom"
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
          <div aria-label="You own" className="bd-parts" role="group">
            {room.splits.map((s) => (
              <button aria-pressed={s === mine} key={s} onClick={() => setPart(s)} type="button">
                {SHARE_LABEL[s] || `${s}%`}
              </button>
            ))}
          </div>
        </div>
        <div>
          <Slide
            id="bd-full"
            label="Nights booked"
            max={95}
            min={30}
            onChange={setFull}
            shown={`${booked} of 365`}
            step={1}
            value={full}
          />
          <Slide
            id="bd-rate"
            label="One night costs"
            max={40000}
            min={3000}
            onChange={setOwnRate}
            shown={formatTaka(rate)}
            step={500}
            value={rate}
          />
        </div>
        <div aria-live="polite">
          <p className="bd-label">Your part in a year</p>
          <p className="bd-big">{formatTaka(year)}</p>
          <p>
            Owners receive {ownerShare}% of the room income. The hotel keeps the rest for running costs.
          </p>
        </div>
      </div>
      {note && <p className="bd-small">{note}</p>}
    </div>
  )
}

/* ---------------- Sunset: the club cards ---------------- */

export type ClubCard = {
  id: number
  name: string
  minSqft: number
  color: string | null
  tagline: string | null
  cardImage: MediaType | null
  personalDiscount: number | null
  freeNights: number | null
  referralReward: number | null
  summary: string | null
}

export const ClubCards: React.FC<{ tiers: ClubCard[]; children?: React.ReactNode }> = ({
  tiers,
  children,
}) => {
  const [i, setI] = useState(0)
  const t = tiers[i]
  if (!t) return null
  return (
    <div className="bd-club">
      <div className="bd-fan" role="group" aria-label="Club levels">
        {tiers.map((x, j) => (
          <button
            aria-pressed={i === j}
            key={x.id}
            onClick={() => setI(j)}
            onMouseEnter={() => setI(j)}
            style={{ '--i': j } as React.CSSProperties}
            type="button"
          >
            <TierCardArt color={x.color} image={x.cardImage} name={x.name} size="340px" />
            <span>
              {x.name}
              <small>{num(x.minSqft)} sft</small>
            </span>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="bd-club-b">
        <h3>{t.name}</h3>
        <p>
          Own {num(t.minSqft)} sft. {t.tagline}
        </p>
        <dl>
          <div>
            <dt>Your discount</dt>
            <dd>{t.personalDiscount ?? '—'}%</dd>
          </div>
          <div>
            <dt>Free nights a year</dt>
            <dd>{t.freeNights ?? '—'}</dd>
          </div>
          <div>
            <dt>Reward when you refer</dt>
            <dd>{t.referralReward ?? '—'}%</dd>
          </div>
        </dl>
        {t.summary && <p>{t.summary}</p>}
        {children}
      </div>
    </div>
  )
}
