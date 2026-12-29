'use client'

import React, { useState } from 'react'

/** Bay Icon: a YouTube film, loaded only after a click */
export const Video: React.FC<{ url: string; title: string }> = ({ url, title }) => {
  const [on, setOn] = useState(false)
  const id = /(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{6,})/.exec(url)?.[1]
  if (!id) return null
  return (
    <div className="bd-video">
      {on ? (
        <iframe
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={title}
        />
      ) : (
        <button onClick={() => setOn(true)} type="button">
          <svg aria-hidden="true" height="30" viewBox="0 0 24 24" width="30">
            <path d="M6 3.5v17l15-8.5z" fill="currentColor" />
          </svg>
          Play the video
        </button>
      )}
    </div>
  )
}
