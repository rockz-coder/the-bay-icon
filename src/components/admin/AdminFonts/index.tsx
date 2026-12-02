import React from 'react'

/**
 * Goldeneye: loads the brand fonts in the admin (DM Serif Display, Manrope, Hind Siliguri).
 * React puts the <link> into the page <head>. Registered as an admin "provider".
 */
export const AdminFonts: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <>
    <link href="https://fonts.googleapis.com" precedence="default" rel="preconnect" />
    {/* eslint-disable-next-line @next/next/no-page-custom-font -- admin only, loaded once by the provider */}
    <link
      href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Manrope:wght@400..800&family=Hind+Siliguri:wght@400;600&display=swap"
      precedence="default"
      rel="stylesheet"
    />
    {children}
  </>
)
