'use client'
import Link from 'next/link'
import React, { useState } from 'react'

import { formatTaka } from '@/lib/format'
import { tierFor } from '@/lib/hotel/tiers'

import { Arrow } from '../pageBlocks/buttons'

/* Bay Icon: the small calculator of the new home hero (numbers come from Hotel settings). */

type Props = {
  min: number
  max: number
  step: number
  pricePerSqft: number | null
  returnMin: number
  returnMax: number
  tiers: { minSqft: number; name: string; freeNights: number | null }[]
  linkLabel?: string | null
  linkUrl?: string | null
}

/** "৳3.38 – 5.63 Lakh" (the unit once when both sides share it) */
const range = (low: number, high: number) => {
  const a = formatTaka(low)
  const b = formatTaka(high)
  const unit = a.split(' ')[1]
  return unit && unit === b.split(' ')[1]
    ? `${a.split(' ')[0]} – ${b.slice(1)}`
    : `${a} – ${b}`
}

const small = 'm-0 text-[11.5px] font-bold uppercase tracking-[.1em] text-ge-muted'
const big = 'ge-disp m-0 mt-1.5 text-[25px] leading-tight tabular-nums xl:text-[27px]'

export const HeroCalculator: React.FC<Props> = ({
  min,
  max,
  step,
  pricePerSqft,
  returnMin,
  returnMax,
  tiers,
  linkLabel,
  linkUrl,
}) => {
  const [sqft, setSqft] = useState(Math.min(max, min + step * 2))
  const price = pricePerSqft ? sqft * pricePerSqft : null
  const { current, next } = tierFor(tiers, sqft)
  const fill = ((sqft - min) / (max - min)) * 100

  return (
    <div className="ge-rise mt-8 max-w-[720px] rounded-[22px] border border-ge-line bg-white p-5 shadow-[0_20px_50px_rgba(31,34,99,.08)] sm:px-[30px] sm:py-7">
      <div className="flex items-baseline justify-between gap-4">
        <label className={small} htmlFor="bi-hero-sqft">
          How many square feet?
        </label>
        <span className="ge-disp whitespace-nowrap text-[36px] leading-none tabular-nums sm:text-[44px]">
          {sqft.toLocaleString('en-IN')} sft
        </span>
      </div>
      <input
        aria-valuetext={`${sqft} square feet`}
        className="mt-5 h-2 w-full cursor-pointer appearance-none rounded-full outline-offset-4 [&::-moz-range-thumb]:h-[22px] [&::-moz-range-thumb]:w-[22px] [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-ge-gold [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:h-7 [&::-webkit-slider-thumb]:w-7 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-ge-gold [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-[0_4px_10px_rgba(0,0,0,.15)]"
        id="bi-hero-sqft"
        max={max}
        min={min}
        onChange={(e) => setSqft(Number(e.target.value))}
        step={step}
        style={{
          background: `linear-gradient(90deg, var(--color-ge-gold) ${fill}%, var(--color-ge-paper-2) ${fill}%)`,
        }}
        type="range"
        value={sqft}
      />
      <div className="mt-2.5 flex justify-between text-[12.5px] font-semibold text-ge-muted">
        <span>{min} sft</span>
        <span>a whole room · {max} sft</span>
      </div>

      <dl
        aria-live="polite"
        className="m-0 mt-5 grid gap-4 border-t border-ge-line pt-[18px] sm:grid-cols-[auto_1fr_auto] sm:gap-0"
      >
        <div className="sm:pr-5">
          <dt className={small}>You pay</dt>
          <dd className={big}>{price ? formatTaka(price) : 'On request'}</dd>
        </div>
        <div className="sm:border-l sm:border-ge-line sm:px-5">
          <dt className={small}>Yearly income*</dt>
          <dd className={`${big} text-ge-gold-ink`}>
            {price
              ? range((price * returnMin) / 100, (price * returnMax) / 100)
              : `${returnMin}–${returnMax}%`}
          </dd>
        </div>
        <div className="sm:border-l sm:border-ge-line sm:pl-5">
          <dt className={small}>Free nights</dt>
          <dd className={big}>
            {current?.freeNights
              ? `${current.freeNights} / year`
              : next
                ? `From ${next.minSqft} sft`
                : '—'}
          </dd>
        </div>
      </dl>

      {linkLabel && linkUrl && (
        <Link
          className="ge-btn mt-[22px] inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-ge-ink font-bold text-white no-underline"
          href={linkUrl}
        >
          {linkLabel} <Arrow />
        </Link>
      )}
      <p className="m-0 mt-3 text-[12.5px] leading-normal text-ge-muted">
        * Projected {returnMin}–{returnMax}% a year, not a guarantee. Terms apply.
      </p>
    </div>
  )
}
