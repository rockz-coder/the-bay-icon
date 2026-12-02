import Link from 'next/link'
import React from 'react'

/* Bay Icon: small help notes inside block settings. */

export const FactsFromSettings: React.FC = () => (
  <p style={{ margin: '4px 0 16px', fontSize: 13, opacity: 0.75 }}>
    The facts list (land, floors, address, consultants …) comes from{' '}
    <Link href="/admin/globals/hotel-settings">Hotel settings → Project facts</Link>.
  </p>
)
