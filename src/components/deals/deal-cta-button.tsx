'use client'

import Link from 'next/link'
import { useId } from 'react'
import { ShoppingCart, Zap, ExternalLink, ShieldCheck, Truck, RefreshCw, Bell } from 'lucide-react'
import { trackDealClick } from '@/lib/analytics'

interface DealCtaButtonProps {
  href: string
  storeName: string
  storeId: string
  price: string
  dealId: string
  category: string
  discountPercent?: number
  shippingFree?: boolean
}

async function trackClickLocal(clickId: string, dealId: string, storeId: string) {
  try {
    await fetch('/api/track-click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clickId, dealId, storeId }),
      keepalive: true,
    })
  } catch {
    // Silently fail - tracking shouldn't break UX
  }
}

export function DealCtaButton({ href, storeName, storeId, price, dealId, category, discountPercent, shippingFree }: DealCtaButtonProps) {
  const isHighDiscount = discountPercent && discountPercent >= 50
  // useId es estable entre servidor y cliente (date/random rompían la hidratación)
  const clickId = `click_${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  // Add subId to Amazon URLs for tracking
  const trackedHref = storeId === 'amazon' && !href.includes('subId=')
    ? `${href}${href.includes('?') ? '&' : '?'}subId=${clickId}`
    : href

  const handleClick = () => {
    trackDealClick(dealId, storeName, category)
    trackClickLocal(clickId, dealId, storeId)
  }

  return (
    <div className="flex w-full flex-col gap-3">
      <a
        href={trackedHref}
        target="_blank"
        rel="nofollow sponsored"
        onClick={handleClick}
        className="group flex w-full flex-col items-center gap-1 rounded-2xl bg-marea-action px-6 py-5 no-underline transition-colors duration-300 hover:bg-[#0B5E75]"
      >
        <div className="flex w-full items-center justify-center gap-2 text-white">
          {isHighDiscount ? <Zap className="h-6 w-6 transition-transform group-hover:scale-110" /> : <ShoppingCart className="h-6 w-6 transition-transform group-hover:scale-110" />}
          <span className="flex-1 text-center text-lg font-bold">
            Ver oferta en {storeName}
          </span>
          <span className="rounded-full bg-white/15 px-4 py-1.5 font-display text-xl font-bold transition-transform group-hover:scale-105">
            {price}
          </span>
          <ExternalLink className="h-6 w-6 opacity-80 transition-transform group-hover:translate-x-1" />
        </div>

        {/* Trust indicators */}
        <div className="flex w-full items-center justify-center gap-4 border-t border-white/15 pt-2 text-sm font-medium text-white/85">
          {shippingFree && (
            <div className="flex items-center gap-1.5">
              <Truck className="h-4 w-4" />
              <span>Envío gratis</span>
            </div>
          )}
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" />
            <span>Pago seguro</span>
          </div>
          <div className="flex items-center gap-1.5">
            <RefreshCw className="h-4 w-4" />
            <span>Devolución fácil</span>
          </div>
        </div>
      </a>
      {/* Promo funnel — 30 min/semana spec §5.5 */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-marea-border bg-marea-bone px-3 py-2.5 text-xs">
        <span className="flex items-center gap-1.5 font-medium text-marea-muted">
          <Bell className="h-3.5 w-3.5 text-marea-action" />
          ¿Baja más? Te avisamos
        </span>
        <div className="flex items-center gap-2">
          <Link href="/telegram" className="font-semibold text-marea-action hover:underline">Telegram</Link>
          <span className="text-marea-border">·</span>
          <Link href="#price-alert" onClick={(e) => { e.preventDefault(); document.getElementById('price-alert-trigger')?.click() }} className="font-semibold text-marea-action hover:underline">Alerta precio</Link>
        </div>
      </div>
    </div>
  )
}
