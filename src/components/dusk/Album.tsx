'use client'

import React, { useEffect, useRef, useState } from 'react'

import { Media } from '@/components/Media'
import type { Media as MediaType } from '@/payload-types'

/** Bay Icon: many pictures in different sizes; a click opens them large (arrows, keys, swipe). */
export const Album: React.FC<{
  images: { id: string; image: MediaType; caption: string | null }[]
}> = ({ images }) => {
  const [at, setAt] = useState(-1)
  const box = useRef<HTMLDialogElement>(null)
  const strip = useRef<HTMLUListElement>(null)
  const open = at >= 0

  const show = (i: number, smooth = true) => {
    const next = Math.min(images.length - 1, Math.max(0, i))
    setAt(next)
    const el = strip.current
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches
    el?.scrollTo({ left: next * el.clientWidth, behavior: smooth && !calm ? 'smooth' : 'instant' })
  }
  const start = (i: number) => {
    setAt(i)
    box.current?.showModal()
    show(i, false)
  }
  useEffect(() => {
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => {
      document.documentElement.style.overflow = ''
    }
  }, [open])

  return (
    <>
      <ul className="dk-album">
        {images.map((x, i) => (
          <li className="rv" key={x.id}>
            <button
              aria-label={`Open the picture${x.caption ? `: ${x.caption}` : ''}`}
              onClick={() => start(i)}
              type="button"
            >
              <Media fill imgClassName="bd-cover" resource={x.image} size="(max-width: 900px) 92vw, 800px" />
              {x.caption && <span>{x.caption}</span>}
            </button>
          </li>
        ))}
      </ul>
      <dialog
        aria-label="Pictures"
        className="dk-view"
        onClose={() => setAt(-1)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') show(at + 1)
          if (e.key === 'ArrowLeft') show(at - 1)
        }}
        ref={box}
      >
        <ul
          onScroll={(e) => {
            const el = e.currentTarget
            const i = Math.round(el.scrollLeft / Math.max(1, el.clientWidth))
            if (box.current?.open && Math.abs(el.scrollLeft - i * el.clientWidth) < 2) setAt(i)
          }}
          ref={strip}
        >
          {images.map((x, i) => (
            <li aria-hidden={i !== at} key={x.id}>
              {/* only the pictures next to the open one are loaded */}
              {open && Math.abs(i - at) < 2 && (
                <Media fill imgClassName="dk-view-i" loading="eager" resource={x.image} size="100vw" />
              )}
            </li>
          ))}
        </ul>
        <div>
          <p aria-live="polite">
            <b>{images[at]?.caption}</b>
            {at + 1} of {images.length}
          </p>
          <button aria-label="Picture before" disabled={at <= 0} onClick={() => show(at - 1)} type="button">
            <svg aria-hidden="true" viewBox="0 0 20 20">
              <path d="M12.5 4 6.5 10l6 6" />
            </svg>
          </button>
          <button
            aria-label="Next picture"
            disabled={at >= images.length - 1}
            onClick={() => show(at + 1)}
            type="button"
          >
            <svg aria-hidden="true" viewBox="0 0 20 20">
              <path d="m7.5 4 6 6-6 6" />
            </svg>
          </button>
          <button aria-label="Close" onClick={() => box.current?.close()} type="button">
            <svg aria-hidden="true" viewBox="0 0 20 20">
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
        </div>
      </dialog>
    </>
  )
}
