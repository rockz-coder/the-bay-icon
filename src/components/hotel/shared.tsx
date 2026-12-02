import Link from 'next/link'
import React from 'react'

import { Media } from '@/components/Media'
import type { BedType, ViewType } from '@/lib/hotel/constants'
import type { RoomCard } from '@/lib/hotel/data'
import { formatTaka } from '@/lib/format'
import { cn } from '@/utilities/ui'

import { Arrow } from '../pageBlocks/buttons'
import { Eyebrow, HeadingText, Paragraphs } from '../pageBlocks/text'

/* Bay Icon: small pieces shared by the hotel blocks and the room page (no hooks). */

export const BED_LABEL: Record<BedType, string> = {
  'twin-queen': 'Twin / Queen bed',
  'queen-king': 'Queen / King bed',
  king: 'King bed',
}

export const VIEW_LABEL: Record<ViewType, string> = {
  sea: 'Sea view',
  'partial-sea': 'Partial sea view',
  hill: 'Hill view',
  city: 'City view',
}

export const SHARE_LABEL: Record<number, string> = {
  100: 'Whole room',
  50: 'Half share',
  25: 'Quarter share',
}

/** Gold, italic words in serif headings: "*word*". */
export const ACCENT = 'italic text-ge-brass'
export const ACCENT_DARK = 'italic text-ge-gold-light'

export const h2 = 'ge-disp m-0 text-[38px] leading-[1.02] md:text-[52px] lg:text-[58px]'

export const SectionHead: React.FC<{
  eyebrow?: string | null
  heading?: string | null
  text?: string | null
  dark?: boolean
  className?: string
  children?: React.ReactNode
}> = ({ eyebrow, heading, text, dark, className, children }) => (
  <div className={cn('flex flex-wrap items-end justify-between gap-x-12 gap-y-6', className)}>
    <div className="max-w-[720px]">
      <Eyebrow className={dark ? 'text-ge-gold-light' : undefined} text={eyebrow} />
      {heading && (
        <h2 className={cn(h2, !dark && 'text-ge-navy-2')}>
          <HeadingText goldClass={dark ? ACCENT_DARK : ACCENT} text={heading} />
        </h2>
      )}
    </div>
    {(text || children) && (
      <div
        className={cn(
          'flex max-w-[440px] flex-col gap-5 text-[16.5px] leading-[1.65]',
          dark ? 'text-white/75' : 'text-ge-muted',
        )}
      >
        {text && <Paragraphs text={text} />}
        {children}
      </div>
    )}
  </div>
)

/** "12 of 55 left", "Sold out", … */
export const availabilityText = (room: Pick<RoomCard, 'available' | 'totalRooms'>) =>
  room.available <= 0
    ? 'Sold out'
    : room.available <= 3
      ? `Only ${room.available} left`
      : `${room.available} of ${room.totalRooms} available`

export const RoomCardView: React.FC<{ room: RoomCard; className?: string; priority?: boolean }> = ({
  room,
  className,
  priority,
}) => {
  const soldOut = room.available <= 0
  return (
    <Link
      className={cn(
        'ge-lift group flex flex-col overflow-hidden rounded-[30px] border border-ge-line bg-white text-ge-ink no-underline',
        className,
      )}
      draggable={false}
      href={`/rooms/${room.slug}`}
    >
      <div className="ge-zoom relative aspect-[4/3] w-full bg-ge-sea">
        {room.image && (
          <Media
            fill
            imgClassName="object-cover"
            priority={priority}
            resource={room.image}
            size="(max-width: 700px) 90vw, (max-width: 1100px) 45vw, 30vw"
          />
        )}
        <span
          className={cn(
            'absolute left-4 top-4 inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[12.5px] font-bold',
            soldOut ? 'bg-ge-sold-bg text-ge-sold' : 'bg-white/95 text-ge-ink',
          )}
        >
          {!soldOut && <span className="h-2 w-2 rounded-full bg-ge-ok" />}
          {availabilityText(room)}
        </span>
        <span className="absolute bottom-4 right-4 rounded-full bg-ge-ink/85 px-3 py-1.5 text-[13px] font-bold text-white backdrop-blur">
          {room.sizeSqft} sft
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <h3 className="ge-disp m-0 text-[27px] leading-[1.1] text-ge-navy-2">{room.title}</h3>
        {room.tagline && <p className="m-0 text-[15px] leading-[1.5] text-ge-muted">{room.tagline}</p>}
        <div className="flex flex-wrap gap-2 text-[13px] font-semibold">
          <span className="rounded-full bg-ge-paper-2 px-3 py-1">{BED_LABEL[room.bedType]}</span>
          <span className="rounded-full bg-ge-paper-2 px-3 py-1">{VIEW_LABEL[room.view]}</span>
          <span className="rounded-full bg-ge-paper-2 px-3 py-1">{room.totalRooms} rooms</span>
        </div>
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-ge-line pt-4">
          <div>
            <p className="m-0 text-[12px] font-bold uppercase tracking-[.12em] text-ge-muted">
              Whole room
            </p>
            <p className="ge-disp m-0 text-[24px] text-ge-brass">
              {room.price ? formatTaka(room.price) : 'Price on request'}
            </p>
          </div>
          <span className="ge-btn grid h-11 w-11 place-items-center rounded-full bg-ge-navy-2 text-white transition-colors group-hover:bg-ge-cta">
            <Arrow />
          </span>
        </div>
      </div>
    </Link>
  )
}

/** The membership card picture (or a coloured card when there is no image). */
export const TierCardArt: React.FC<{
  name: string
  color?: string | null
  image?: RoomCard['image']
  className?: string
  size?: string
}> = ({ name, color, image, className, size = '(max-width: 700px) 80vw, 360px' }) => (
  <div
    className={cn(
      'relative aspect-[1152/682] w-full overflow-hidden rounded-[18px] shadow-[0_24px_48px_-24px_rgba(0,0,0,.55)]',
      className,
    )}
    style={{ background: color || '#2b2e78' }}
  >
    {image ? (
      <Media fill imgClassName="object-cover" resource={image} size={size} />
    ) : (
      <span className="absolute bottom-4 right-5 text-[22px] font-extrabold italic uppercase tracking-wide text-white/90">
        {name}
      </span>
    )}
  </div>
)

export { formatTaka }
