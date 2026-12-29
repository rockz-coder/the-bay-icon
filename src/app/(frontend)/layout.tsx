import type { Metadata } from 'next'

import { cn } from '@/utilities/ui'
import { GeistMono } from 'geist/font/mono'
import { GeistSans } from 'geist/font/sans'
import { Albert_Sans, Hind_Siliguri, Marcellus } from 'next/font/google'
import React from 'react'

import { AdminBar } from '@/components/AdminBar'
import { Footer } from '@/Footer/Component'
import { Header } from '@/Header/Component'
import { Motion } from '@/components/site/Motion'
import { Providers } from '@/providers'
import { InitTheme } from '@/providers/Theme/InitTheme'
import { mergeOpenGraph } from '@/utilities/mergeOpenGraph'
import { draftMode } from 'next/headers'

import './globals.css'
import './site.css' // Bay Icon: header, footer, buttons, sheets, forms
import './dusk.css' // Bay Icon: design "Still water", the 3D chapters
import './hero-stage.css' // Bay Icon: first screen of the home page and the project pages
import './pages.css' // Bay Icon: inner pages
import { getServerSideURL } from '@/utilities/getURL'

// Bay Icon fonts: Marcellus headings, Albert Sans text. Loaded by Next.js.
const hind = Hind_Siliguri({
  subsets: ['bengali', 'latin'],
  weight: ['400', '600'],
  variable: '--font-hind',
  display: 'swap',
})
const marcellus = Marcellus({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-marcellus',
  display: 'swap',
})
const albert = Albert_Sans({
  subsets: ['latin'],
  weight: 'variable',
  variable: '--font-albert',
  display: 'swap',
})

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { isEnabled } = await draftMode()

  return (
    <html
      className={cn(
        GeistSans.variable,
        GeistMono.variable,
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

          {/* Bay Icon: one design for all pages */}
          <div className="bd pb">
            <Motion />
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
