'use client'

import { useEffect, useState } from 'react'

const STORAGE_KEY = 'cookie_consent' // 'granted' | 'denied' | null
const STORAGE_DATE = 'cookie_consent_date'

export function CookieConsent() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const consent = localStorage.getItem(STORAGE_KEY)
    if (!consent) {
      const id = window.setTimeout(() => setVisible(true), 0)
      return () => window.clearTimeout(id)
    }

    // Si ya hay consent guardado, aplicar update (el default denied ya va en layout beforeInteractive)
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag
    if (gtag && consent === 'granted') {
      gtag('consent', 'update', {
        ad_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted',
        analytics_storage: 'granted',
      })
    }
  }, [])

  function accept() {
    localStorage.setItem(STORAGE_KEY, 'granted')
    localStorage.setItem(STORAGE_DATE, new Date().toISOString())
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag
    if (gtag) {
      gtag('consent', 'update', {
        ad_storage: 'granted',
        ad_user_data: 'granted',
        ad_personalization: 'granted',
        analytics_storage: 'granted',
      })
    }
    setVisible(false)
    window.dispatchEvent(new Event('cookie_consent_updated'))
  }

  function deny() {
    localStorage.setItem(STORAGE_KEY, 'denied')
    localStorage.setItem(STORAGE_DATE, new Date().toISOString())
    const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag
    if (gtag) {
      gtag('consent', 'update', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: 'denied',
      })
    }
    setVisible(false)
    window.dispatchEvent(new Event('cookie_consent_updated'))
  }

  if (!visible) return null

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 p-4">
      <div className="mx-auto max-w-3xl rounded-2xl border border-marea-border bg-marea-paper p-4 shadow-[0_12px_32px_rgba(11,26,48,0.16)]">
        <p className="text-sm leading-relaxed text-marea-ink">
          Usamos cookies propias y de terceros (incluido Google AdSense) para mostrar anuncios y analizar el tráfico.
        </p>
        <p className="mt-2 text-xs text-marea-muted">
          Puedes aceptar (anuncios personalizados) o rechazar (anuncios no personalizados). Más info en{' '}
          <a href="/cookies" className="font-medium text-marea-action underline">
            Política de Cookies
          </a>{' '}
          y{' '}
          <a href="/privacy" className="font-medium text-marea-action underline">
            Privacidad
          </a>
          .
        </p>
        <div className="mt-4 flex justify-end gap-3">
          <button
            onClick={deny}
            className="rounded-full border border-marea-border bg-transparent px-5 py-2 text-sm font-medium text-marea-ink transition-colors hover:bg-marea-bone"
          >
            Rechazar
          </button>
          <button
            onClick={accept}
            className="rounded-full bg-marea-action px-5 py-2 text-sm font-bold text-white transition-colors hover:bg-[#0B5E75]"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  )
}
