import Link from 'next/link'
import React from 'react'

import { Dusk } from '@/components/dusk'
import { Top } from '@/components/dusk/parts'

export default function NotFound() {
  return (
    <Dusk>
      <Top heading={'This page\n*is not here*'} text="It may have moved. The hotels are still where they were.">
        <div className="bd-row">
          <Link className="bd-btn" href="/">
            Go to the home page
          </Link>
          <Link className="bd-link" href="/contact">
            Contact us
          </Link>
        </div>
      </Top>
    </Dusk>
  )
}
