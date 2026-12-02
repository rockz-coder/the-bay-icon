'use client'

import Link from 'next/link'
import React, { useEffect, useRef, useState } from 'react'

import { Media } from '@/components/Media'
import { formatTaka } from '@/lib/format'
import type { Media as MediaType } from '@/payload-types'
import { cn } from '@/utilities/ui'

import { Arrow } from '../buttons'

/* Goldeneye: interactive parts of the Home blocks (client components). */

/* ------------------------------ Drag to scroll ------------------------------ */

/** Drag with the mouse to scroll sideways (touch screens scroll by themselves). */
export const useDragScroll = () => {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef({ down: false, x: 0, left: 0, moved: false })
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    drag.current = { down: true, x: e.clientX, left: ref.current.scrollLeft, moved: false }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d.down || !ref.current) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 4) d.moved = true
    ref.current.scrollLeft = d.left - dx
  }
  const end = () => {
    drag.current.down = false
  }
  // A drag must not open the card link
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved) {
      e.preventDefault()
      e.stopPropagation()
      drag.current.moved = false
    }
  }
  return {
    ref,
    onPointerDown,
    onPointerMove,
    onPointerUp: end,
    onPointerLeave: end,
    onClickCapture,
  }
}


/* ------------------------------ Video banner play button ------------------------------ */

const youTubeEmbed = (url: string): string | null => {
  const m = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,})/.exec(url)
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}?autoplay=1&rel=0` : null
}

export const VideoPlay: React.FC<{ url: string; title: string }> = ({ url, title }) => {
  const [open, setOpen] = useState(false)
  const embed = youTubeEmbed(url)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const button = (
    <span className="ge-btn ge-pulse absolute left-1/2 top-[42%] -ml-14 -mt-14 grid size-28 place-items-center rounded-full bg-white">
      <svg aria-hidden="true" fill="#0C3B40" height="34" viewBox="0 0 24 24" width="34">
        <path d="M8 5v14l11-7z" />
      </svg>
    </span>
  )

  if (!embed) {
    return (
      <a aria-label={`Play: ${title}`} href={url} rel="noopener noreferrer" target="_blank">
        {button}
      </a>
    )
  }
  return (
    <>
      <button
        aria-label={`Play: ${title}`}
        className="cursor-pointer border-0 bg-transparent p-0"
        onClick={() => setOpen(true)}
        type="button"
      >
        {button}
      </button>
      {open && (
        <div
          aria-label={title}
          aria-modal="true"
          className="fixed inset-0 z-[95] grid place-items-center bg-[rgba(12,59,64,.85)] p-4"
          onClick={() => setOpen(false)}
          role="dialog"
        >
          <div
            className="relative aspect-video w-full max-w-[1100px]"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 size-full rounded-2xl border-0"
              src={embed}
              title={title}
            />
            <button
              aria-label="Close video"
              className="absolute -top-12 right-0 grid size-10 cursor-pointer place-items-center rounded-full border-0 bg-white text-xl text-ge-ink"
              onClick={() => setOpen(false)}
              type="button"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  )
}

/* ------------------------------ EMI calculator ------------------------------ */

const taka = (n: number) => `৳${Math.round(n).toLocaleString('en-IN')}`

const Slider: React.FC<{
  id: string
  label: string
  value: number
  shown: string
  min: number
  max: number
  step: number
  onChange: (v: number) => void
  hint?: [string, string]
}> = ({ id, label, value, shown, min, max, step, onChange, hint }) => (
  <div className="flex flex-col gap-1.5">
    <div className="flex items-baseline justify-between gap-3">
      <label className="font-semibold" htmlFor={id}>
        {label}
      </label>
      <span className="ge-disp text-[22px] font-semibold tabular-nums">{shown}</span>
    </div>
    <input
      className="w-full accent-ge-ink"
      id={id}
      max={max}
      min={min}
      onChange={(e) => onChange(Number(e.target.value))}
      step={step}
      type="range"
      value={value}
    />
    {hint && (
      <div className="flex justify-between text-[12.5px] text-ge-muted">
        <span>{hint[0]}</span>
        <span>{hint[1]}</span>
      </div>
    )}
  </div>
)

export const EmiCalculator: React.FC<{
  start: { price: number; down: number; years: number; rate: number }
  note?: string | null
  link?: { label?: string | null; url?: string | null } | null
}> = ({ start, note, link }) => {
  const [price, setPrice] = useState(start.price)
  const [down, setDown] = useState(start.down)
  const [years, setYears] = useState(start.years)
  const [rate, setRate] = useState(start.rate)

  const loan = price * (1 - down / 100)
  const r = rate / 12 / 100
  const n = years * 12
  const emi = r === 0 ? loan / n : (loan * r * (1 + r) ** n) / ((1 + r) ** n - 1)
  const total = emi * n
  const interest = Math.max(0, total - loan)
  const pPct = total > 0 ? Math.round((loan / total) * 100) : 100

  return (
    <div className="flex flex-wrap gap-14">
      <div className="flex flex-[1_1_520px] flex-col gap-8">
        <Slider
          hint={['৳30 Lakh', '৳5 Crore']}
          id="ge-emi-price"
          label="Property price"
          max={50_000_000}
          min={3_000_000}
          onChange={setPrice}
          shown={formatTaka(price)}
          step={500_000}
          value={price}
        />
        <Slider
          id="ge-emi-down"
          label="Down payment"
          max={60}
          min={10}
          onChange={setDown}
          shown={`${down}% · ${formatTaka((price * down) / 100)}`}
          step={5}
          value={down}
        />
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-7">
          <Slider
            id="ge-emi-years"
            label="Tenure"
            max={25}
            min={5}
            onChange={setYears}
            shown={`${years} yrs`}
            step={1}
            value={years}
          />
          <Slider
            id="ge-emi-rate"
            label="Interest rate"
            max={14}
            min={7}
            onChange={setRate}
            shown={`${rate}%`}
            step={0.25}
            value={rate}
          />
        </div>
        {note && <p className="m-0 text-[13.5px] text-ge-muted">{note}</p>}
      </div>
      <div className="flex flex-[1_1_420px] flex-col gap-7 rounded-[28px] bg-ge-ink p-8 text-white md:p-10">
        <div>
          <p className="m-0 text-sm text-[#C7C5BD]">Estimated monthly instalment</p>
          <p
            aria-live="polite"
            className="ge-disp m-0 mt-1.5 text-[52px] font-semibold leading-none tabular-nums md:text-[76px]"
          >
            {taka(emi)}
          </p>
        </div>
        <div>
          <div className="flex h-2.5 overflow-hidden rounded-full bg-ge-navy-2">
            <span className="bg-ge-gold" style={{ width: `${pPct}%` }} />
            <span className="flex-1 bg-[#7FB3B1]" />
          </div>
          <div className="mt-2.5 flex gap-5 text-[13px] text-[#C7C5BD]">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px] bg-ge-gold" />
              Principal
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px] bg-[#7FB3B1]" />
              Interest
            </span>
          </div>
        </div>
        <dl className="m-0 flex flex-col">
          {[
            ['Loan amount', formatTaka(loan)],
            ['Total interest', formatTaka(interest)],
            ['Total payable', formatTaka(total)],
          ].map(([k, v], i) => (
            <div className="flex justify-between border-t border-white/10 py-3.5" key={k}>
              <dt className="text-[#C7C5BD]">{k}</dt>
              <dd className={cn('m-0 font-semibold tabular-nums', i === 2 && 'text-ge-gold-soft')}>
                {v}
              </dd>
            </div>
          ))}
        </dl>
        {link?.label && link.url && (
          <Link
            className="ge-btn mt-auto inline-flex h-14 items-center justify-center gap-2.5 rounded-full bg-ge-gold font-bold text-ge-ink no-underline"
            href={link.url}
          >
            {link.label}
            <Arrow />
          </Link>
        )}
      </div>
    </div>
  )
}

/* ------------------------------ Testimonials ------------------------------ */

export type Testimonial = {
  id: string
  quote: string
  name: string
  meta: string | null
  photo: MediaType | null
}

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

export const TestimonialsSwitcher: React.FC<{ heading?: string | null; items: Testimonial[] }> = ({
  heading,
  items,
}) => {
  const [active, setActive] = useState(0)
  const t = items[active]
  if (!t) return null
  const avatar = (x: Testimonial, big: boolean) =>
    x.photo ? (
      <span
        className={cn(
          'relative block shrink-0 overflow-hidden rounded-full',
          big ? 'size-14' : 'size-10',
        )}
      >
        <Media fill imgClassName="object-cover" resource={x.photo} size="56px" />
      </span>
    ) : (
      <span
        className={cn(
          'ge-disp grid shrink-0 place-items-center rounded-full font-semibold',
          big ? 'size-14 bg-ge-ink text-xl text-ge-gold' : 'size-10 bg-ge-paper-2 text-sm',
        )}
      >
        {initialsOf(x.name)}
      </span>
    )
  return (
    <section className="ge-wrap py-16 md:py-[120px]">
      {heading && (
        <h2 className="m-0 mb-10 text-xs font-bold uppercase tracking-[.16em] text-ge-gold-ink">
          {heading}
        </h2>
      )}
      <div className="flex flex-wrap items-start gap-14">
        <figure className="m-0 flex-[2_1_620px]">
          <svg aria-hidden="true" height="44" viewBox="0 0 56 44" width="56">
            <path
              d="M0 44V26C0 11 8 2 22 0l2 6c-8 2-12 8-12 16h10v22zm32 0V26c0-15 8-24 22-26l2 6c-8 2-12 8-12 16h10v22z"
              fill="#E2704F"
            />
          </svg>
          <blockquote
            aria-live="polite"
            className="ge-disp m-0 mt-6 text-[28px] font-medium leading-[1.18] tracking-[-0.025em] md:text-[40px]"
          >
            {t.quote}
          </blockquote>
          <figcaption className="mt-8 flex items-center gap-4">
            {avatar(t, true)}
            <span>
              <span className="block font-semibold">{t.name}</span>
              {t.meta && <span className="text-sm text-ge-muted">{t.meta}</span>}
            </span>
          </figcaption>
        </figure>
        {items.length > 1 && (
          <div
            aria-label="Choose a testimonial"
            className="flex flex-[1_1_320px] flex-col gap-2.5"
            role="tablist"
          >
            {items.map((x, i) => (
              <button
                aria-selected={i === active}
                className={cn(
                  'flex cursor-pointer items-center gap-3.5 rounded-[18px] border px-5 py-[18px] text-left',
                  i === active ? 'border-ge-ink bg-white' : 'border-ge-line bg-transparent',
                )}
                key={x.id}
                onClick={() => setActive(i)}
                role="tab"
                type="button"
              >
                {avatar(x, false)}
                <span>
                  <span className="block font-semibold">{x.name}</span>
                  {x.meta && <span className="text-[13.5px] text-ge-muted">{x.meta}</span>}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
