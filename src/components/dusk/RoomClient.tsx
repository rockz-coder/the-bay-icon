'use client'

import React, { createContext, use, useMemo, useState } from 'react'

import { formatTaka } from '@/lib/format'
import type { UnitStatus } from '@/lib/hotel/constants'
import { tierFor } from '@/lib/hotel/tiers'
import { isValidPhone, useLeadForm } from '@/lib/leads'

import { SHARE_LABEL } from './labels'

/* Bay Icon: room page: pick a room on the floor list + the reserve card (shared state). */

export type Unit = { id: string; code: string; floor: number; status: UnitStatus }

type Selection = {
  unit: Unit | null
  setUnit: (u: Unit | null) => void
  split: number
  setSplit: (n: number) => void
}

const Ctx = createContext<Selection | null>(null)

export const RoomSelectionProvider: React.FC<{ splits: number[]; children: React.ReactNode }> = ({
  splits,
  children,
}) => {
  const [unit, setUnit] = useState<Unit | null>(null)
  const [split, setSplit] = useState(splits[0] ?? 100)
  const value = useMemo(() => ({ unit, setUnit, split, setSplit }), [unit, split])
  return <Ctx value={value}>{children}</Ctx>
}

const useSelection = () => {
  const v = use(Ctx)
  if (!v) throw new Error('RoomSelectionProvider missing')
  return v
}

const STATES: [UnitStatus, string][] = [
  ['available', 'Free'],
  ['reserved', 'Reserved'],
  ['sold', 'Sold'],
]

export const UnitGrid: React.FC<{ units: Unit[] }> = ({ units }) => {
  const { unit: selected, setUnit } = useSelection()
  const floors = useMemo(() => {
    const map = new Map<number, Unit[]>()
    for (const u of units) map.set(u.floor, [...(map.get(u.floor) || []), u])
    return [...map.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([floor, list]) => ({
        floor,
        list: list.sort((a, b) => a.code.localeCompare(b.code, 'en', { numeric: true })),
      }))
  }, [units])

  return (
    <div className="dk-floors">
      <ul>
        {STATES.map(([state, label]) => (
          <li data-state={state} key={state}>
            {label}: {units.filter((u) => u.status === state).length}
          </li>
        ))}
      </ul>
      <ol>
        {floors.map(({ floor, list }) => (
          <li key={floor}>
            <span>Floor {floor}</span>
            <div>
              {list.map((u) => {
                const on = selected?.id === u.id
                return (
                  <button
                    aria-label={`Room ${u.code}, ${u.status === 'available' ? 'free' : u.status}`}
                    aria-pressed={on}
                    data-state={u.status}
                    disabled={u.status !== 'available'}
                    key={u.id}
                    onClick={() => setUnit(on ? null : u)}
                    type="button"
                  >
                    {u.code}
                  </button>
                )
              })}
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Name and number, opened by the button */
const QuickRequest: React.FC<{
  formId: number | null
  values: Record<string, string | number | null | undefined>
  buttonLabel: string
  doneText: string
}> = ({ formId, values, buttonLabel, doneText }) => {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const { state, error, setError, send } = useLeadForm()

  if (state === 'sent')
    return (
      <p className="dk-done" role="status">
        <b>Thank you, {name.trim().split(' ')[0]}.</b>
        {doneText}
      </p>
    )
  if (!open)
    return (
      <button className="bd-btn" onClick={() => setOpen(true)} type="button">
        {buttonLabel}
      </button>
    )
  return (
    <form
      className="dk-quick"
      noValidate
      onSubmit={async (e) => {
        e.preventDefault()
        if (!name.trim()) return setError('Please write your name.')
        if (!isValidPhone(phone)) return setError('Please write a Bangladeshi mobile number (01XXXXXXXXX).')
        await send(formId, { name, phone, ...values }, { failed: 'Sorry, it did not send. Please call us.' })
      }}
    >
      <label>
        Your name
        <input autoComplete="name" autoFocus onChange={(e) => setName(e.target.value)} value={name} />
      </label>
      <label>
        Mobile number
        <input
          autoComplete="tel"
          inputMode="tel"
          onChange={(e) => setPhone(e.target.value)}
          placeholder="01XXX-XXXXXX"
          value={phone}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      <button className="bd-btn" disabled={state === 'sending'} type="submit">
        {state === 'sending' ? 'Sending…' : 'Send'}
      </button>
    </form>
  )
}

export const ReserveCard: React.FC<{
  roomTitle: string
  price: number | null
  sizeSqft: number
  splits: number[]
  available: number
  formId: number | null
  holdHours: number
  phone?: string | null
  levels: { name: string; minSqft: number }[]
  /** small line about sample prices */
  children?: React.ReactNode
}> = ({ roomTitle, price, sizeSqft, splits, available, formId, holdHours, phone, levels, children }) => {
  const { unit, split, setSplit, setUnit } = useSelection()
  const sqft = Math.round((sizeSqft * split) / 100)
  const level = tierFor(levels, sqft).current

  return (
    <div className="bd-card dk-reserve" id="reserve">
      {splits.length > 1 && (
        <div aria-label="How much to own" className="pb-tabs" role="group">
          {splits.map((s) => (
            <button aria-pressed={split === s} key={s} onClick={() => setSplit(s)} type="button">
              {SHARE_LABEL[s] || `${s}%`}
            </button>
          ))}
        </div>
      )}
      <p aria-live="polite" className="dk-price">
        {price ? formatTaka((price * split) / 100) : 'Price on request'}
      </p>
      <dl>
        <div>
          <dt>In your name</dt>
          <dd>{sqft} sft</dd>
        </div>
        <div>
          <dt>Club level</dt>
          <dd>{level ? level.name : `from ${levels[0]?.minSqft ?? 300} sft`}</dd>
        </div>
        <div>
          <dt>Room</dt>
          <dd>
            {unit ? (
              <>
                {unit.code}, floor {unit.floor}{' '}
                <button onClick={() => setUnit(null)} type="button">
                  Change
                </button>
              </>
            ) : available > 0 ? (
              <a href="#pick">Pick a room</a>
            ) : (
              'All taken'
            )}
          </dd>
        </div>
      </dl>
      <QuickRequest
        buttonLabel={available > 0 ? 'Reserve this room' : 'Join the waiting list'}
        doneText={`We hold ${unit ? `room ${unit.code}` : 'a room'} for you and call within one working day.`}
        formId={formId}
        values={{ room: roomTitle, unit: unit?.code, share: SHARE_LABEL[split] || `${split}%`, sqft }}
      />
      <p className="bd-small">
        No payment now. We hold the room for {holdHours} hours while an advisor calls you.
        {phone && (
          <>
            {' '}
            Or call <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}>{phone}</a>.
          </>
        )}
      </p>
      {children}
    </div>
  )
}

/** Small bar at the bottom of the phone screen. */
export const MobileReserveBar: React.FC<{ price: number | null }> = ({ price }) => {
  const { split } = useSelection()
  return (
    <div className="dk-bar">
      <p>
        {SHARE_LABEL[split] || `${split}%`}
        <b>{price ? formatTaka((price * split) / 100) : 'On request'}</b>
      </p>
      <a className="bd-btn" href="#reserve">
        Reserve
      </a>
    </div>
  )
}
