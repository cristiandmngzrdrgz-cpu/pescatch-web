import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        // El slug antiguo se quedó con el título/imagen del Ninja X 2,70 m tras un cruce de sync.
        // Se redirige a la ficha correcta para no perder enlaces ni posicionamiento.
        source: '/deals/daiwa-caa-de-pescar-spinning-ninja-x-spin',
        destination: '/deals/daiwa-ninja-x-spin-270-m-15-50-g',
        permanent: true,
      },
      {
        // El deal se titulaba "Socorro SW" pero apuntaba al ASIN del Saragosa.
        // Al separarlos, la ficha de Socorro pasa a llevar la talla en el slug.
        source: '/deals/shimano-socorro-sw-carrete-de-pesca-de-agua-salada',
        destination: '/deals/shimano-socorro-sw-10000',
        permanent: true,
      },
      {
        // La ficha del Sienna FG 4000 quedó titulada como 2500 por una fila residual
        // de Decathlon. El slug bueno es el del 4000; el viejo se conserva con 308.
        source: '/deals/shimano-carrete-spinning-sienna-fg-2500',
        destination: '/deals/shimano-sienna-fg-4000---carrete-spinning',
        permanent: true,
      },
      {
        // Variante sin los guiones del nombre ("- Carrete") usada en un post del blog.
        source: '/deals/shimano-sienna-fg-4000',
        destination: '/deals/shimano-sienna-fg-4000---carrete-spinning',
        permanent: true,
      },
      {
        // Ficha duplicada del vadeador Shakespeare (ASIN B00FZ08FW0) creada en agosto.
        // La ficha buena es la de ropa (B00FZ08FUM); la vieja queda despublicada con 308.
        source: '/deals/shakespeare',
        destination: '/deals/shakespeare-sigma-vadeador-de-pesca-con-botas',
        permanent: true,
      },
      {
        // La talla seleccionada en la ficha es 7 ft | 4 wt (no 7 ft 6 in): slug corregido el 31-dic-2026.
        source: '/deals/shakespeare-oracle-2-caa-de-mosca-7-ft-6-in-4',
        destination: '/deals/shakespeare-oracle-2-caa-de-mosca-7-ft-4',
        permanent: true,
      },
      {
        // La ficha de Amazon es Abu Garcia Max3 Silver MAX (MAX4STX-L), no "MAX STX": slug corregido el 31-dic-2026.
        source: '/deals/abu-garcia-max-stx-carrete-de-baitcasting-perfil-bajo',
        destination: '/deals/abu-garcia-max3-silver-max-carrete-de-baitcasting-perfil-bajo',
        permanent: true,
      },
      {
        // B000677JP6 es la talla 12 cm / 15 g (no 10 cm): slug corregido el 31-dic-2026.
        source: '/deals/rapala-down-deep-husky-jerk-10-cm---seuelo-suspending',
        destination: '/deals/rapala-down-deep-husky-jerk-12-cm---seuelo-suspending',
        permanent: true,
      },
      {
        // B001B2QIE8 es la talla 10 cm / 11 g con título largo de Amazon: título y slug limpios el 31-dic-2026.
        source: '/deals/rapala---seuelo-de-pesca-down-deep-husky-jerk---material-de-pesca-resistente---s',
        destination: '/deals/rapala-down-deep-husky-jerk-10-cm-11g---seuelo-suspending',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/ads.txt',
        headers: [{ key: 'Content-Type', value: 'text/plain; charset=utf-8' }],
      },
    ]
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 86400,
    remotePatterns: [
      { protocol: 'https', hostname: 'picsum.photos' },
      { protocol: 'https', hostname: 'm.media-amazon.com' },
      { protocol: 'https', hostname: 'contents.mediadecathlon.com' },
      { protocol: 'https', hostname: 'ae01.alicdn.com' },
      { protocol: 'https', hostname: 'ae-pic-a1.aliexpress-media.com' },
      { protocol: 'https', hostname: '**.aliexpress-media.com' },
      { protocol: 'https', hostname: '**.public.blob.vercel-storage.com' },
    ],
  },
  turbopack: {
    root: process.cwd(),
  },
}

export default nextConfig
