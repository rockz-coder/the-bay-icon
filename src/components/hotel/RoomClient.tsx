'use client'

import React, { createContext, use, useMemo, useState } from 'react'

import { formatTaka } from '@/lib/format'
import type { UnitStatus } from '@/lib/hotel/constants'
import { cn } from '@/utilities/ui'

import { QuickRequest } from './HotelClient'
import { SHARE_LABEL } from './shared'

/* Bay Icon: room page — pick a room on the floor list + the reserve card (shared state). */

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

const STATUS_STYLE: Record<UnitStatus, string> = {
  available: 'border-ge-line bg-white text-ge-ink hover:border-ge-ink cursor-pointer',
  reserved: 'border-transparent bg-ge-warn-bg text-ge-warn cursor-not-allowed',
  sold: 'border-transparent bg-ge-sold-bg text-ge-sold line-through cursor-not-allowed',
}

export const UnitGrid: React.FC<{ units: Unit[] }> = ({ units }) => {
  const { unit: selected, setUnit } = useSelection()
  const floors = useMemo(() => {
    const map = new Map<number, Unit[]>()
    for (const u of units) map.set(u.floor, [...(map.get(u.floor) || []), u])
    return [...map.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([floor, list]) => ({ floor, list: list.sort((a, b) => a.code.localeCompare(b.code, 'en', { numeric: true })) }))
  }, [units])
  const count = (s: UnitStatus) => units.filter((u) => u.status === s).length

  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-x-6 gap-y-2 text-[13.5px] font-semibold">
        <span className="inline-flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded border-[1.5px] border-ge-line bg-white" /> Available ({count('available')})
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded bg-ge-warn-bg" /> Reserved ({count('reserved')})
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded bg-ge-sold-bg" /> Sold ({count('sold')})
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-3.5 w-3.5 rounded bg-ge-ink" /> Your pick
        </span>
      </div>
      <div className="ge-noscroll max-h-[520px] overflow-y-auto rounded-[24px] border border-ge-line bg-ge-paper p-3 md:p-4">
        {floors.map(({ floor, list }) => (
          <div className="flex items-start gap-3 border-b border-ge-line/70 py-2.5 last:border-0" key={floor}>
            <span className="w-[64px] shrink-0 pt-2 text-[12.5px] font-bold uppercase tracking-[.08em] text-ge-muted">
              Floor {floor}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {list.map((u) => {
                const on = selected?.id === u.id
                return (
                  <button
                    aria-label={`Room ${u.code}, ${u.status}`}
                    aria-pressed={on}
                    className={cn(
                      'h-9 min-w-[58px] rounded-lg border-[1.5px] px-2 text-[13px] font-bold tabular-nums transition-colors',
                      on ? 'border-ge-ink bg-ge-ink text-white' : STATUS_STYLE[u.status],
                    )}
                    disabled={u.status !== 'available'}
                    key={u.id}
                    onClick={() => setUnit(on ? null : u)}
                    title={u.status === 'available' ? 'Pick this room' : u.status === 'reserved' ? 'Reserved' : 'Sold'}
                    type="button"
                  >
                    {u.code}
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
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
}> = ({ roomTitle, price, sizeSqft, splits, available, formId, holdHours, phone }) => {
  const { unit, split, setSplit, setUnit } = useSelection()
  const partPrice = price ? (price * split) / 100 : null
  const sqft = Math.round((sizeSqft * split) / 100)

  return (
    <div className="flex flex-col gap-5 rounded-[30px] border border-ge-line bg-white p-6 shadow-[0_30px_60px_-40px_rgba(22,25,64,.45)]" id="reserve">
      <div>
        <p className="m-0 text-[12px] font-bold uppercase tracking-[.14em] text-ge-muted">
          {SHARE_LABEL[split] || `${split}% share`} · {sqft} sft
        </p>
        <p className="ge-disp m-0 mt-1 text-[40px] leading-none" aria-live="polite">
          {partPrice ? formatTaka(partPrice) : 'Price on request'}
        </p>
      </div>
      {splits.length > 1 && (
        <div className="grid grid-cols-3 gap-1.5 rounded-full bg-ge-paper-2 p-1.5" role="group" aria-label="How much to own">
          {splits.map((s) => (
            <button
              aria-pressed={split === s}
              className={cn(
                'h-10 cursor-pointer rounded-full border-0 text-[13.5px] font-bold transition-colors',
                split === s ? 'bg-ge-ink text-white' : 'bg-transparent text-ge-ink',
              )}
              key={s}
              onClick={() => setSplit(s)}
              type="button"
            >
              {s === 100 ? 'Whole' : `${s}%`}
            </button>
          ))}
        </div>
      )}
      <div className="rounded-[18px] bg-ge-paper p-4 text-[14.5px]">
        {unit ? (
          <div className="flex items-center justify-between gap-3">
            <span>
              <strong>Room {unit.code}</strong> · Floor {unit.floor}
            </span>
            <button
              className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-semibold text-ge-muted underline"
              onClick={() => setUnit(null)}
              type="button"
            >
              Change
            </button>
          </div>
        ) : available > 0 ? (
          <span className="text-ge-muted">
            <a className="font-semibold text-ge-ink" href="#pick">
              Pick a room
            </a>{' '}
            on the floor list, or let us suggest one.
          </span>
        ) : (
          <span className="font-semibold text-ge-sold">All rooms of this type are taken. Ask for the waiting list.</span>
        )}
      </div>
      <QuickRequest
        buttonLabel={available > 0 ? 'Reserve this room' : 'Join the waiting list'}
        doneText={`We hold ${unit ? `room ${unit.code}` : 'a room'} for you and call within one working day.`}
        formId={formId}
        values={{
          room: roomTitle,
          unit: unit?.code,
          share: SHARE_LABEL[split] || `${split}%`,
          sqft,
        }}
      />
      <p className="m-0 text-[13px] leading-[1.5] text-ge-muted">
        No payment now. We hold the room for {holdHours} hours while an advisor calls you.
        {phone && (
          <>
            {' '}
            Or call{' '}
            <a className="font-semibold text-ge-ink" href={`tel:${phone.replace(/[^\d+]/g, '')}`}>
              {phone}
            </a>
            .
          </>
        )}
      </p>
    </div>
  )
}

/** Small bar at the bottom of the phone screen. */
export const MobileReserveBar: React.FC<{ price: number | null }> = ({ price }) => {
  const { split } = useSelection()
  const part = price ? (price * split) / 100 : null
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 flex items-center justify-between gap-3 border-t border-ge-line bg-white/95 px-5 py-3 backdrop-blur lg:hidden">
      <div>
        <p className="m-0 text-[11.5px] font-bold uppercase tracking-[.12em] text-ge-muted">{SHARE_LABEL[split] || `${split}%`}</p>
        <p className="ge-disp m-0 text-[22px] leading-tight">{part ? formatTaka(part) : 'On request'}</p>
      </div>
      <a className="ge-btn inline-flex h-12 items-center rounded-full bg-ge-cta px-6 font-bold text-white no-underline" href="#reserve">
        Reserve
      </a>
    </div>
  )
}
