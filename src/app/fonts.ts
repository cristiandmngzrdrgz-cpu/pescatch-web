import localFont from 'next/font/local'

/**
 * Tipografías de la web: Barlow para texto y Barlow Condensed para titulares.
 * Autohospedadas a propósito — no dependen de Google Fonts (más rápido y sin
 * peticiones a terceros, que además dan timeout en el build local).
 */
export const barlow = localFont({
  src: [
    { path: './fonts/barlow-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/barlow-500.woff2', weight: '500', style: 'normal' },
    { path: './fonts/barlow-600.woff2', weight: '600', style: 'normal' },
    { path: './fonts/barlow-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-marea-sans',
  display: 'swap',
})

export const barlowCondensed = localFont({
  src: [
    { path: './fonts/barlow-condensed-600.woff2', weight: '600', style: 'normal' },
    { path: './fonts/barlow-condensed-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-marea-display',
  display: 'swap',
})
