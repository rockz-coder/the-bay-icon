/* eslint-disable @next/next/no-img-element */
import React from 'react'

/*
 * Bay Icon: the logo from the brochure (public/brand). "light" = white letters for
 * dark backgrounds (photo hero, footer). Plain <img> so it also works in the admin.
 */

const LOGO_RATIO = 591 / 390

export const BayIconLogo: React.FC<{
  variant?: 'color' | 'light'
  height?: number
  className?: string
}> = ({ variant = 'color', height = 52, className }) => (
  <img
    alt="The Bay Icon — Hotel & Resort Ltd"
    className={className}
    height={height}
    src={variant === 'light' ? '/brand/bay-icon-logo-light.png' : '/brand/bay-icon-logo.png'}
    style={{ height, width: Math.round(height * LOGO_RATIO), objectFit: 'contain' }}
    width={Math.round(height * LOGO_RATIO)}
  />
)

/** The "B + tower" mark alone (admin, small places). */
export const BayIconMark: React.FC<{ size?: number; variant?: 'color' | 'light' }> = ({
  size = 40,
  variant = 'color',
}) => (
  <img
    alt=""
    height={size}
    src={variant === 'light' ? '/brand/bay-icon-mark-light.png' : '/brand/bay-icon-mark.png'}
    style={{ height: size, width: size, objectFit: 'contain' }}
    width={size}
  />
)
