'use client'

import Link from 'next/link'
import React, { useMemo, useState } from 'react'

import { formatTaka } from '@/lib/format'
import type { BedType, ViewType } from '@/lib/hotel/constants'
import type { RoomCard, ShareSettings } from '@/lib/hotel/data'
import { isValidPhone, useLeadForm } from '@/lib/leads'
import { tierFor } from '@/lib/hotel/tiers'
import type { Media as MediaType } from '@/payload-types'
import { cn } from '@/utilities/ui'

import { Arrow } from '../pageBlocks/buttons'
import { useDragScroll } from '../pageBlocks/home/HomeClient'
import { BED_LABEL, RoomCardView, SHARE_LABEL, TierCardArt, VIEW_LABEL } from './shared'

/* Bay Icon: interactive hotel parts (client components). */

const chip = (on: boolean, dark = false) =>
  cn(
    'h-10 cursor-pointer whitespace-nowrap rounded-full border-[1.5px] px-4 text-[14px] font-semibold transition-colors',
    on
      ? dark
        ? 'border-white bg-white text-ge-ink'
        : 'border-ge-ink bg-ge-ink text-white'
      : dark
        ? 'border-white/25 bg-transparent text-white hover:border-white/60'
        : 'border-ge-line bg-white text-ge-ink hover:border-ge-ink/40',
  )

/* ------------------------------ Room types: slider / grid / browse ------------------------------ */

const SIZE_FILTERS = [
  { key: 'all', label: 'Any size', test: () => true },
  { key: 's', label: 'Up to 400 sft', test: (n: number) => n <= 400 },
  { key: 'm', label: '400–500 sft', test: (n: number) => n > 400 && n <= 500 },
  { key: 'l', label: '500+ sft', test: (n: number) => n > 500 },
] as const

export const RoomBrowser: React.FC<{ rooms: RoomCard[]; layout: 'slider' | 'grid' | 'browse' }> = ({
  rooms,
  layout,
}) => {
  const [bed, setBed] = useState<BedType | 'all'>('all')
  const [view, setView] = useState<ViewType | 'all'>('all')
  const [size, setSize] = useState<(typeof SIZE_FILTERS)[number]['key']>('all')
  const [onlyFree, setOnlyFree] = useState(false)
  const { ref: sliderRef, ...dragHandlers } = useDragScroll()

  const beds = useMemo(() => [...new Set(rooms.map((r) => r.bedType))], [rooms])
  const views = useMemo(() => [...new Set(rooms.map((r) => r.view))], [rooms])

  const shown = useMemo(() => {
    if (layout !== 'browse') return rooms
    const sizeTest = SIZE_FILTERS.find((s) => s.key === size)!.test
    return rooms.filter(
      (r) =>
        (bed === 'all' || r.bedType === bed) &&
        (view === 'all' || r.view === view) &&
        sizeTest(r.sizeSqft) &&
        (!onlyFree || r.available > 0),
    )
  }, [rooms, layout, bed, view, size, onlyFree])

  if (!rooms.length)
    return (
      <p className="m-0 rounded-[24px] border border-dashed border-ge-line p-10 text-center text-ge-muted">
        Room types appear here once they are published in the admin (Hotel → Room types).
      </p>
    )

  if (layout === 'slider') {
    const scrollBy = (dir: 1 | -1) =>
      sliderRef.current?.scrollBy({ left: dir * Math.min(420, window.innerWidth * 0.8), behavior: 'smooth' })
    return (
      <div>
        <div
          className="ge-noscroll -mx-5 flex cursor-grab snap-x snap-proximity gap-5 overflow-x-auto px-5 pb-4 active:cursor-grabbing md:-mx-10 md:px-10"
          {...dragHandlers}
          ref={sliderRef}
        >
          {rooms.map((room, i) => (
            <RoomCardView
              className="w-[82vw] max-w-[380px] shrink-0 snap-start"
              key={room.id}
              priority={i < 2}
              room={room}
            />
          ))}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          {([-1, 1] as const).map((dir) => (
            <button
              aria-label={dir < 0 ? 'Previous rooms' : 'Next rooms'}
              className="ge-btn grid h-12 w-12 cursor-pointer place-items-center rounded-full border-[1.5px] border-ge-ink/20 bg-white text-ge-ink hover:border-ge-ink"
              key={dir}
              onClick={() => scrollBy(dir)}
              type="button"
            >
              <span className={dir < 0 ? 'rotate-180' : undefined}>
                <Arrow />
              </span>
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      {layout === 'browse' && (
        <div className="mb-8 flex flex-col gap-4 rounded-[28px] border border-ge-line bg-white p-5 md:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 w-16 text-[12px] font-bold uppercase tracking-[.12em] text-ge-muted">Bed</span>
            <button className={chip(bed === 'all')} onClick={() => setBed('all')} type="button">
              All
            </button>
            {beds.map((b) => (
              <button className={chip(bed === b)} key={b} onClick={() => setBed(b)} type="button">
                {BED_LABEL[b]}
              </button>
            ))}
          </div>
          {views.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-2 w-16 text-[12px] font-bold uppercase tracking-[.12em] text-ge-muted">View</span>
              <button className={chip(view === 'all')} onClick={() => setView('all')} type="button">
                All
              </button>
              {views.map((v) => (
                <button className={chip(view === v)} key={v} onClick={() => setView(v)} type="button">
                  {VIEW_LABEL[v]}
                </button>
              ))}
            </div>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-2 w-16 text-[12px] font-bold uppercase tracking-[.12em] text-ge-muted">Size</span>
            {SIZE_FILTERS.map((s) => (
              <button className={chip(size === s.key)} key={s.key} onClick={() => setSize(s.key)} type="button">
                {s.label}
              </button>
            ))}
            <label className="ml-auto inline-flex cursor-pointer items-center gap-2.5 text-[14px] font-semibold">
              <input
                checked={onlyFree}
                className="h-5 w-5 accent-ge-ink"
                onChange={(e) => setOnlyFree(e.target.checked)}
                type="checkbox"
              />
              Only rooms still available
            </label>
          </div>
        </div>
      )}
      {layout === 'browse' && (
        <p aria-live="polite" className="m-0 mb-5 text-[14px] font-semibold text-ge-muted">
          {shown.length} of {rooms.length} room types
        </p>
      )}
      {shown.length ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((room, i) => (
            <RoomCardView key={room.id} priority={i < 3} room={room} />
          ))}
        </div>
      ) : (
        <div className="rounded-[24px] border border-dashed border-ge-line p-10 text-center">
          <p className="m-0 text-ge-muted">No room type matches. Try another bed or size.</p>
          <button
            className="mt-4 cursor-pointer rounded-full border-0 bg-ge-ink px-5 py-2.5 font-semibold text-white"
            onClick={() => {
              setBed('all')
              setView('all')
              setSize('all')
              setOnlyFree(false)
            }}
            type="button"
          >
            Show all rooms
          </button>
        </div>
      )}
    </div>
  )
}

/* ------------------------------ Small slider ------------------------------ */

const Range: React.FC<{
  id: string
  label: string
  shown: string
  value: number
  min: number
  max: number
  step: number
  onChange: (n: number) => void
  dark?: boolean
  hint?: [string, string]
}> = ({ id, label, shown, value, min, max, step, onChange, dark, hint }) => (
  <div className="flex flex-col gap-2">
    <div className="flex items-baseline justify-between gap-3">
      <label className="text-[14.5px] font-semibold" htmlFor={id}>
        {label}
      </label>
      <span className="ge-disp text-[24px] tabular-nums">{shown}</span>
    </div>
    <input
      className={cn('w-full', dark ? 'accent-ge-gold' : 'accent-ge-cta')}
      id={id}
      max={max}
      min={min}
      onChange={(e) => onChange(Number(e.target.value))}
      step={step}
      type="range"
      value={value}
    />
    {hint && (
      <div className={cn('flex justify-between text-[12.5px]', dark ? 'text-white/55' : 'text-ge-muted')}>
        <span>{hint[0]}</span>
        <span>{hint[1]}</span>
      </div>
    )}
  </div>
)

/* ------------------------------ Quick request form (name + phone) ------------------------------ */

export const QuickRequest: React.FC<{
  formId: number | null
  values: Record<string, string | number | null | undefined>
  buttonLabel: string
  dark?: boolean
  doneText?: string
  className?: string
}> = ({ formId, values, buttonLabel, dark, doneText, className }) => {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const { state, error, setError, send } = useLeadForm()

  if (state === 'sent')
    return (
      <div
        className={cn(
          'rounded-[20px] p-5 text-[15px] leading-[1.55]',
          dark ? 'bg-white/10 text-white' : 'bg-ge-ok-bg text-ge-ok',
          className,
        )}
        role="status"
      >
        <strong className="block text-[17px]">Thank you, {name.split(' ')[0] || 'we got it'}!</strong>
        {doneText || 'An advisor will call you within one working day.'}
      </div>
    )

  if (!open)
    return (
      <button
        className={cn(
          'ge-btn inline-flex h-[54px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border-0 px-6 text-[15.5px] font-bold',
          dark ? 'bg-ge-gold text-ge-ink' : 'bg-ge-cta text-white',
          className,
        )}
        onClick={() => setOpen(true)}
        type="button"
      >
        {buttonLabel}
        <Arrow />
      </button>
    )

  const input = cn(
    'h-[50px] w-full rounded-xl border-[1.5px] px-4 text-[15px]',
    dark ? 'border-white/25 bg-white/10 text-white placeholder:text-white/50' : 'border-ge-line bg-white text-ge-ink',
  )

  return (
    <form
      className={cn('flex flex-col gap-3', className)}
      noValidate
      onSubmit={async (e) => {
        e.preventDefault()
        if (!name.trim()) return setError('Please write your name.')
        if (!isValidPhone(phone)) return setError('Please write a Bangladeshi mobile number (01XXXXXXXXX).')
        await send(formId, { name, phone, ...values }, { failed: 'Sorry, it did not send. Please call us.' })
      }}
    >
      <input
        aria-label="Your name"
        autoComplete="name"
        className={input}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
        value={name}
      />
      <input
        aria-label="Mobile number"
        autoComplete="tel"
        className={input}
        inputMode="tel"
        onChange={(e) => setPhone(e.target.value)}
        placeholder="Mobile number (01…)"
        value={phone}
      />
      {error && (
        <p className={cn('m-0 text-[13.5px]', dark ? 'text-[#FFB59E]' : 'text-[#A33A2B]')} role="alert">
          {error}
        </p>
      )}
      <button
        className={cn(
          'ge-btn h-[52px] cursor-pointer rounded-full border-0 text-[15px] font-bold disabled:opacity-60',
          dark ? 'bg-ge-gold text-ge-ink' : 'bg-ge-cta text-white',
        )}
        disabled={state === 'sending'}
        type="submit"
      >
        {state === 'sending' ? 'Sending…' : 'Send — we call you back'}
      </button>
    </form>
  )
}

/* ------------------------------ Square-feet share calculator ------------------------------ */

export type TierLite = {
  id: number
  name: string
  minSqft: number
  color: string | null
  cardImage: MediaType | null
  personalDiscount: number | null
  freeNights: number | null
  referralReward: number | null
}

export const SqftCalculator: React.FC<{
  settings: ShareSettings
  tiers: TierLite[]
  rooms: { title: string; sizeSqft: number }[]
  startSqft: number
  formId: number | null
  buttonLabel: string
  dark?: boolean
}> = ({ settings, tiers, rooms, startSqft, formId, buttonLabel, dark }) => {
  const clamp = (n: number) => Math.min(settings.maxSqft, Math.max(settings.minSqft, n))
  const [sqft, setSqft] = useState(clamp(startSqft))
  const price = settings.pricePerSqft ? sqft * settings.pricePerSqft : null
  const down = price ? (price * settings.downPaymentPercent) / 100 : null
  const monthly =
    price && settings.installmentMonths > 0 ? (price - (down || 0)) / settings.installmentMonths : null
  const revLow = price ? (price * settings.returnMin) / 100 : null
  const revHigh = price ? (price * settings.returnMax) / 100 : null
  const { current, next } = tierFor(tiers, sqft)
  const similar = [...rooms].sort((a, b) => Math.abs(a.sizeSqft - sqft) - Math.abs(b.sizeSqft - sqft))[0]
  const picks = settings.quickPicks.length ? settings.quickPicks : [50, 100, 300, 600, 1000]

  const muted = dark ? 'text-white/65' : 'text-ge-muted'
  const panel = dark ? 'bg-white/[.06] border-white/12' : 'bg-white border-ge-line'

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
      {/* ---- Inputs ---- */}
      <div className={cn('flex flex-col gap-7 rounded-[32px] border p-6 md:p-9', panel)}>
        <div>
          <p className={cn('m-0 text-[12px] font-bold uppercase tracking-[.14em]', muted)}>You own</p>
          <p className="ge-disp m-0 text-[72px] leading-none tabular-nums md:text-[96px]">
            {sqft.toLocaleString('en-IN')}
            <span className={cn('ml-2 font-body text-[22px] font-semibold', muted)}>sft</span>
          </p>
          {similar && (
            <p className={cn('m-0 mt-2 text-[14.5px]', muted)}>
              {sqft >= similar.sizeSqft * 0.9 && sqft <= similar.sizeSqft * 1.1
                ? `About one ${similar.title} room`
                : sqft < similar.sizeSqft
                  ? `About ${Math.max(1, Math.round((sqft / similar.sizeSqft) * 100))}% of a ${similar.title} room`
                  : `About ${(sqft / similar.sizeSqft).toFixed(1)} × a ${similar.title} room`}
            </p>
          )}
        </div>
        <Range
          dark={dark}
          hint={[`${settings.minSqft} sft`, `${settings.maxSqft.toLocaleString('en-IN')} sft`]}
          id="bi-sqft"
          label="Square feet"
          max={settings.maxSqft}
          min={settings.minSqft}
          onChange={(n) => setSqft(clamp(n))}
          shown={`${sqft} sft`}
          step={settings.stepSqft}
          value={sqft}
        />
        <div className="flex flex-wrap gap-2">
          {picks.map((p) => (
            <button className={chip(sqft === p, dark)} key={p} onClick={() => setSqft(clamp(p))} type="button">
              {p.toLocaleString('en-IN')} sft
            </button>
          ))}
        </div>
        <dl className={cn('m-0 grid grid-cols-2 gap-4 border-t pt-6', dark ? 'border-white/12' : 'border-ge-line')}>
          <div>
            <dt className={cn('text-[12.5px] font-semibold', muted)}>Price per sft</dt>
            <dd className="m-0 mt-1 text-[18px] font-bold">
              {settings.pricePerSqft ? formatTaka(settings.pricePerSqft) : 'On request'}
            </dd>
          </div>
          <div>
            <dt className={cn('text-[12.5px] font-semibold', muted)}>Expected completion</dt>
            <dd className="m-0 mt-1 text-[18px] font-bold">{settings.handover || '—'}</dd>
          </div>
        </dl>
      </div>

      {/* ---- Results ---- */}
      <div
        className={cn(
          'flex flex-col gap-6 rounded-[32px] p-6 md:p-9',
          dark ? 'bg-ge-paper text-ge-ink' : 'bg-ge-ink text-white',
        )}
      >
        <div>
          <p className="m-0 text-[12px] font-bold uppercase tracking-[.14em] opacity-70">Your price</p>
          <p className="ge-disp m-0 text-[48px] leading-none md:text-[60px]" aria-live="polite">
            {price ? formatTaka(price) : 'On request'}
          </p>
          {down !== null && monthly !== null && (
            <p className="m-0 mt-3 text-[15px] opacity-80">
              {formatTaka(down)} down ({settings.downPaymentPercent}%), then{' '}
              <strong>{formatTaka(monthly)}</strong> a month for {settings.installmentMonths} months
            </p>
          )}
        </div>

        {revLow !== null && revHigh !== null && (
          <div className={cn('rounded-[22px] p-5', dark ? 'bg-ge-paper-2' : 'bg-white/[.08]')}>
            <p className="m-0 text-[13px] font-semibold opacity-75">
              Estimated yearly revenue ({settings.returnMin}–{settings.returnMax}%)
            </p>
            <p className="ge-disp m-0 mt-1 text-[30px] leading-tight">
              {formatTaka(revLow)} – {formatTaka(revHigh)}
            </p>
          </div>
        )}

        <div className="flex items-center gap-4">
          {current ? (
            <TierCardArt className="w-[120px] shrink-0" color={current.color} image={current.cardImage} name={current.name} size="120px" />
          ) : (
            <span className="grid h-[71px] w-[120px] shrink-0 place-items-center rounded-[14px] border-[1.5px] border-dashed border-current text-[12px] font-bold opacity-50">
              Member card
            </span>
          )}
          <div className="text-[15px] leading-[1.5]">
            {current ? (
              <>
                <p className="m-0 font-bold">
                  {current.name} Club Member
                  {current.personalDiscount ? ` · ${current.personalDiscount}% personal discount` : ''}
                </p>
                <p className="m-0 opacity-75">
                  {current.freeNights ? `${current.freeNights} free nights a year` : ''}
                  {current.freeNights && current.referralReward ? ' · ' : ''}
                  {current.referralReward ? `${current.referralReward}% referral reward` : ''}
                </p>
              </>
            ) : (
              <p className="m-0 font-semibold">Club Membership starts at {next?.minSqft ?? '—'} sft.</p>
            )}
            {next && (
              <button
                className="mt-1 cursor-pointer border-0 bg-transparent p-0 text-left text-[14px] font-bold text-current underline underline-offset-4"
                onClick={() => setSqft(clamp(next.minSqft))}
                type="button"
              >
                +{(next.minSqft - sqft).toLocaleString('en-IN')} sft to reach {next.name} →
              </button>
            )}
          </div>
        </div>

        <QuickRequest
          buttonLabel={buttonLabel}
          className="mt-auto"
          dark={!dark}
          formId={formId}
          values={{ room: 'Square-feet share', sqft, message: price ? `Estimated price ${formatTaka(price)}` : undefined }}
        />
        {settings.disclaimer && <p className="m-0 text-[12.5px] leading-[1.5] opacity-60">{settings.disclaimer}</p>}
      </div>
    </div>
  )
}

/* ------------------------------ Room income example ------------------------------ */

export type IncomeRoom = {
  id: number
  title: string
  sizeSqft: number
  price: number | null
  nightlyRate: number | null
  shareSplits: number[]
}

export const IncomeCalculator: React.FC<{
  rooms: IncomeRoom[]
  ownerSharePercent: number
  disclaimer?: string | null
  fixedRoomId?: number
}> = ({ rooms, ownerSharePercent, disclaimer, fixedRoomId }) => {
  const [roomId, setRoomId] = useState(fixedRoomId ?? rooms[0]?.id)
  const room = rooms.find((r) => r.id === roomId) || rooms[0]
  const [split, setSplit] = useState(100)
  const [occupancy, setOccupancy] = useState(65)
  const [rateByRoom, setRateByRoom] = useState<Record<number, number>>({})
  if (!room) return null

  const rate = rateByRoom[room.id] ?? room.nightlyRate ?? 8000
  const splits = room.shareSplits.length ? room.shareSplits : [100]
  const part = splits.includes(split) ? split : splits[0]
  const yearly = 365 * (occupancy / 100) * rate * (ownerSharePercent / 100) * (part / 100)
  const cost = room.price ? (room.price * part) / 100 : null
  const yieldPct = cost ? (yearly / cost) * 100 : null

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div className="flex flex-col gap-7 rounded-[32px] border border-ge-line bg-white p-6 md:p-9">
        {!fixedRoomId && (
          <div className="flex flex-col gap-2">
            <label className="text-[14.5px] font-semibold" htmlFor="bi-income-room">
              Room type
            </label>
            <select
              className="h-[52px] w-full cursor-pointer rounded-xl border-[1.5px] border-ge-line bg-white px-4 text-[15.5px] font-semibold text-ge-ink"
              id="bi-income-room"
              onChange={(e) => setRoomId(Number(e.target.value))}
              value={room.id}
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.title} · {r.sizeSqft} sft
                </option>
              ))}
            </select>
          </div>
        )}
        {splits.length > 1 && (
          <div className="flex flex-col gap-2">
            <span className="text-[14.5px] font-semibold">You own</span>
            <div className="flex flex-wrap gap-2">
              {splits.map((s) => (
                <button className={chip(part === s)} key={s} onClick={() => setSplit(s)} type="button">
                  {SHARE_LABEL[s] || `${s}%`}
                </button>
              ))}
            </div>
          </div>
        )}
        <Range
          hint={['Quiet season', 'Peak season']}
          id="bi-occupancy"
          label="Nights booked in a year"
          max={95}
          min={30}
          onChange={setOccupancy}
          shown={`${occupancy}%`}
          step={1}
          value={occupancy}
        />
        <Range
          id="bi-rate"
          label="Room rate per night"
          max={40000}
          min={3000}
          onChange={(n) => setRateByRoom((m) => ({ ...m, [room.id]: n }))}
          shown={formatTaka(rate)}
          step={500}
          value={rate}
        />
        <p className="m-0 text-[13.5px] text-ge-muted">
          Owners receive {ownerSharePercent}% of the room income; the hotel keeps the rest for running costs.
        </p>
      </div>

      <div className="flex flex-col justify-between gap-6 rounded-[32px] bg-ge-paper-2 p-6 md:p-9">
        <div>
          <p className="m-0 text-[12px] font-bold uppercase tracking-[.14em] text-ge-muted">Your yearly income</p>
          <p className="ge-disp m-0 text-[52px] leading-none md:text-[64px]" aria-live="polite">
            {formatTaka(yearly)}
          </p>
          <p className="m-0 mt-2 text-[15.5px] text-ge-muted">about {formatTaka(yearly / 12)} a month</p>
        </div>
        <dl className="m-0 grid grid-cols-2 gap-4 border-t border-ge-ink/10 pt-6">
          <div>
            <dt className="text-[12.5px] font-semibold text-ge-muted">Your part costs</dt>
            <dd className="m-0 mt-1 text-[18px] font-bold">{cost ? formatTaka(cost) : 'On request'}</dd>
          </div>
          <div>
            <dt className="text-[12.5px] font-semibold text-ge-muted">Yearly return</dt>
            <dd className="m-0 mt-1 text-[18px] font-bold">{yieldPct ? `${yieldPct.toFixed(1)}%` : '—'}</dd>
          </div>
        </dl>
        {!fixedRoomId && (
          <Link
            className="ge-btn inline-flex h-[52px] items-center justify-center gap-2.5 rounded-full bg-ge-ink px-6 font-semibold text-white no-underline"
            href={`/rooms`}
          >
            See the rooms <Arrow />
          </Link>
        )}
        <p className="m-0 text-[12.5px] leading-[1.5] text-ge-muted">
          {disclaimer || 'An example, not a promise. Real income depends on bookings and hotel costs.'}
        </p>
      </div>
    </div>
  )
}
