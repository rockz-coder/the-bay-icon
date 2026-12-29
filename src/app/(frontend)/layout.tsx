import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import { Albert_Sans, DM_Serif_Display, Hind_Siliguri, Manrope, Marcellus } from 'next/font/google'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { SeaScene } from '@/components/world/SeaScene'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode } from 'next/headers'

import './globals.css'
import './home-day.css' // Bay Icon: design "One day at the hotel"
import './day-pages.css' // Bay Icon: inner pages of the same design
import './home-pearl.css' // Bay Icon: home design "The pearl of the bay"
import './dusk.css' // Bay Icon: design "Still water" (home and project pages)
import './hero-stage.css' // Bay Icon: design "Still water" (home and project pages)
import { getServerSideURL } from '@/utilities/getURL'

// Bay Icon fonts (hotel design): DM Serif Display headings, Manrope text. Loaded by Next.js.
const serif = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-serif-display',
  display: 'swap',
})
const manrope = Manrope({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-manrope',
  display: 'swap',
})
const hind = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '600'],
  variable: '--font-hind',
  display: 'swap',
})
// Only for the home design "The pearl of the bay": loaded when that page is open
const marcellus = Marcellus({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-marcellus',
  display: 'swap',
  preload: false,
})
const albert = Albert_Sans({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-albert',
  display: 'swap',
  preload: false,
})

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <html
      className={cn(
        GeistSans.variable,
        GeistMono.variable,
        serif.variable,
        manrope.variable,
        hind.variable,
        marcellus.variable,
        albert.variable,
      )}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
        <link href="/favicon.png" rel="icon" type="image/png" />
        <link href="/apple-touch-icon.png" rel="apple-touch-icon" />
      </head>
      <body>
        <Providers>
          <AdminBar
            adminBarProps={{
              preview: isEnabled,
            }}
          />

          {/* Bay Icon: one design for all pages. The 3D coast stays while the visitor goes from page to page */}
          <div className="bd">
            <SeaScene />
            <Header />
            <main>{children}</main>
            <Footer />
          </div>
        </Providers>
      </body>
    </html>
  )
}

export const metadata: Metadata = {
  metadataBase: new URL(getServerSideURL()),
  openGraph: mergeOpenGraph(),
  // Goldeneye: the template's "@payloadcms" creator was removed
  twitter: {
    card: 'summary_large_image',
  },
}
