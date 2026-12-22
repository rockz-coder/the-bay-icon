import React from 'react'

import { Media } from '@/components/Media'
import { getRoomCards, getShareSettings, getTierCards } from '@/lib/hotel/data'
import type { GeHotelHeroBlock } from '@/payload-types'

import { ButtonRow } from '../pageBlocks/buttons'
import { HeadingText, Paragraphs, asMedia } from '../pageBlocks/text'
import { HeroCalculator } from './HeroCalculator'
import { ACCENT } from './shared'

/* Bay Icon: new home hero — small income calculator next to a tall photo. */

export const HotelHeroNew: React.FC<GeHotelHeroBlock> = async (block) => {
  const image = asMedia(block.image)
  const [rooms, share, tiers] = await Promise.all([
    getRoomCards(),
    getShareSettings(),
    getTierCards(),
  ])
  const total = rooms.reduce((s, r) => s + r.totalRooms, 0)
  // The slider ends at the largest whole room
  const step = share.stepSqft
  const biggest = Math.max(0, ...rooms.map((r) => r.sizeSqft))
  const max = Math.min(
    share.maxSqft,
    Math.max(share.minSqft + step, biggest ? Math.round(biggest / step) * step : 600),
  )

  return (
    <section className="overflow-hidden border-b-4 border-ge-brass bg-ge-paper text-ge-ink lg:grid lg:min-h-[760px] lg:grid-cols-[minmax(0,1fr)_38%]">
      <div className="flex flex-col justify-center px-5 py-14 md:px-10 lg:py-14 lg:pl-[max(40px,calc((100vw-1280px)/2))] lg:pr-[76px]">
        {block.eyebrow && (
          <p className="ge-rise m-0 inline-flex items-center gap-3.5 text-[12.5px] font-extrabold uppercase tracking-[.16em] text-ge-gold-ink">
            <span className="h-[1.5px] w-[34px] shrink-0 bg-current" />
            {block.eyebrow}
          </p>
        )}
        <h1 className="ge-disp ge-rise m-0 mt-5 text-[44px] leading-none text-ge-navy-2 sm:text-[58px] xl:text-[70px]">
          <HeadingText goldClass={ACCENT} text={block.heading} />
        </h1>
        {block.text && (
          <div className="ge-rise mt-[18px] max-w-[600px] text-[17px] leading-[1.6] text-ge-muted md:text-lg">
            <Paragraphs text={block.text} />
          </div>
        )}
        {block.card?.show !== false && (
          <HeroCalculator
            linkLabel={block.card?.linkLabel}
            linkUrl={block.card?.linkUrl}
            max={max}
            min={share.minSqft}
            pricePerSqft={share.pricePerSqft}
            returnMax={share.returnMax}
            returnMin={share.returnMin}
            step={step}
            tiers={tiers.map((t) => ({ minSqft: t.minSqft, name: t.name, freeNights: t.freeNights }))}
          />
        )}
        <ButtonRow arrow className="mt-7" items={block.buttons} />
      </div>

      <div className="relative h-[460px] sm:h-[560px] lg:h-auto">
        {image && (
          <Media
            className="absolute inset-0 overflow-hidden"
            fill
            imgClassName="ge-kb object-cover object-[50%_30%]"
            priority
            resource={image}
            size="(max-width: 1024px) 100vw, 45vw"
          />
        )}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(22,25,64,.8))]" />
        <div className="absolute -top-9 right-6 z-[2] w-[76px] rounded-[40px] bg-ge-ink py-5 text-center text-ge-gold-light shadow-[0_14px_30px_rgba(0,0,0,.25)] lg:-left-[38px] lg:right-auto lg:top-[70px]">
          <span className="ge-disp block text-[26px] leading-none">5★</span>
          <span className="mt-1.5 block text-[9px] font-extrabold uppercase leading-normal tracking-[.14em] text-white">
            Hotel
            <br />
            &amp; resort
          </span>
        </div>
        <div className="absolute inset-x-6 bottom-7 z-[2] text-white lg:inset-x-[30px]">
          <p className="ge-disp m-0 text-[28px] leading-tight">
            {[total ? `${total.toLocaleString('en-IN')} rooms` : null, share.floors]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <p className="m-0 mt-1 text-[14.5px] text-white/85">
            {[
              rooms.length ? `${rooms.length} room types` : null,
              share.handover ? `completion ${share.handover}` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
      </div>
    </section>
  )
}
