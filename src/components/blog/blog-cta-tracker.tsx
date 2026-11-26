'use client'

import { useEffect } from 'react'

function generateClickId(): string {
  return `blog_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`
}

/**
 * Registra los clics en los CTA de compra del blog. El HTML de los productos se
 * genera en `mdToHtml` (dangerouslySetInnerHTML), así que no puede llevar onClick:
 * se usa delegación en document y, en los enlaces de Amazon, se añade `subId`
 * antes de que el navegador navegue.
 */
export function BlogCtaTracker() {
  useEffect(() => {
    const handler = (event: MouseEvent) => {
      if (event.defaultPrevented) return
      const target = event.target as Element | null
      const anchor = target?.closest('a[data-cta="buy"]') as HTMLAnchorElement | null
      if (!anchor) return

      const clickId = generateClickId()
      const slug = anchor.dataset.dealSlug || ''
      const storeId = anchor.dataset.store || ''

      if (slug && storeId) {
        fetch('/api/track-click', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clickId, slug, storeId }),
          keepalive: true,
        }).catch(() => {})
      }

      if (storeId === 'amazon') {
        try {
          const url = new URL(anchor.href)
          if (!url.searchParams.has('subId')) {
            url.searchParams.set('subId', clickId)
            anchor.href = url.toString()
          }
        } catch {
          // href no válido: se deja tal cual
        }
      }
    }

    document.addEventListener('click', handler, true)
    return () => document.removeEventListener('click', handler, true)
  }, [])

  return null
}
