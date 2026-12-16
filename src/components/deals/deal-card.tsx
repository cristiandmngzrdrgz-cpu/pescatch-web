'use client'

import Link from 'next/link'
import Image from 'next/image'
import { formatPrice } from '@/lib/utils'
import { buildAmazonUrl } from '@/lib/amazon-affiliate'
import { trackDealClick } from '@/lib/analytics'
import { Clock, Store, Truck, ChevronUp, Fish, Star, ShoppingCart, ArrowRight, CheckCircle2 } from 'lucide-react'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'
import { CATEGORIES, STORES } from '@/types'
import type { Deal } from '@/types'
import { useId, useState } from 'react'

async function trackClickLocal(clickId: string, dealId: string, storeId: string) {
  try {
    await fetch('/api/track-click', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ clickId, dealId, storeId }),
      keepalive: true,
    })
  } catch {
    // Silently fail
  }
}

interface DealCardProps {
  deal: Deal
  bestPriceStore?: string | null
  storeCount?: number
}

const storeLabel: Record<string, string> = {
  amazon: 'Amazon',
  aliexpress: 'AliExpress',
}

export function DealCard({ deal, bestPriceStore, storeCount }: DealCardProps) {
  const isBestPrice = bestPriceStore != null && deal.store.name === bestPriceStore
  const showBestPrice = storeCount != null && storeCount >= 2
  const [imgError, setImgError] = useState(false)
  const hasImage = Boolean(deal.imageUrl) && !imgError
  const storeMeta = STORES.find(s => s.id === deal.store.id || s.name === deal.store.name)
  const label = storeMeta?.name || storeLabel[deal.store.id] || deal.store.name
  const hasDiscount = deal.discountPercent > 0 && deal.originalPrice > deal.salePrice
  const isAmazing = deal.discountPercent >= 50

  // useId es estable entre servidor y cliente (date/random rompían la hidratación)
  const clickId = `click_${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  const baseHref = deal.store.id === 'amazon' ? buildAmazonUrl(deal.affiliateUrl) : deal.affiliateUrl
  const trackedHref = deal.store.id === 'amazon' && !baseHref.includes('subId=')
    ? `${baseHref}${baseHref.includes('?') ? '&' : '?'}subId=${clickId}`
    : baseHref

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    trackDealClick(deal.id, deal.store.name, deal.category)
    trackClickLocal(clickId, deal.id, deal.store.id)
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-marea-border bg-marea-paper transition-all duration-300 hover:-translate-y-1 hover:border-marea-action/40 hover:shadow-[0_10px_30px_rgba(11,26,48,0.08)]">
      <Link href={`/deals/${deal.slug}`}>
        <div className="relative flex h-48 items-center justify-center overflow-hidden bg-marea-img-bg">
          {hasImage ? (
            <Image
              src={deal.imageUrl}
              alt={deal.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              onError={() => setImgError(true)}
              className="object-contain p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Fish className="h-10 w-10 text-marea-border" />
              <span className="text-xs font-medium text-marea-muted">Sin imagen</span>
            </div>
          )}
          <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
            {deal.store.id === 'aliexpress' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-marea-success/25 bg-white/95 px-2 py-1 text-[0.6rem] font-bold text-marea-success">
                <CheckCircle2 className="h-2.5 w-2.5" />
                Verificado
              </span>
            )}
            {showBestPrice && isBestPrice && (
              <span className="inline-flex items-center gap-1 rounded-full border border-marea-action/25 bg-white/95 px-2 py-1 text-[0.6rem] font-bold text-marea-action">
                <Store className="h-2.5 w-2.5" />
                Mejor Precio
              </span>
            )}
            {hasDiscount && (
              <span className={`inline-block rounded-md px-2.5 py-1 font-display text-xs font-bold text-white ${isAmazing ? 'bg-marea-discount' : 'bg-marea-discount/90'}`}>
                -{deal.discountPercent}%
              </span>
            )}
          </div>
          {deal.stockStatus === 'limited' && (
            <div className="absolute left-3 top-3">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#B45309]/25 bg-white/95 px-2 py-1 text-xs font-medium text-[#B45309]">
                    <Clock className="h-3 w-3" />
                    Stock limitado
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top">Quedan pocas unidades, date prisa</TooltipContent>
              </Tooltip>
            </div>
          )}
          {deal.stockStatus === 'out_of_stock' && (
            <div className="absolute left-3 top-3">
              <span className="inline-flex items-center gap-1 rounded-full border border-red-700/20 bg-white/95 px-2 py-1 text-xs font-medium text-red-700">
                Sin stock
              </span>
            </div>
          )}
        </div>
      </Link>
      <div className="p-5">
          <div className="mb-1.5 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-marea-action">
            {CATEGORIES.find(c => c.id === deal.category)?.name || deal.category}
          </div>
          <div className="mb-2 flex items-center gap-1 text-xs text-marea-muted">
            <a
              href={baseHref}
              target="_blank"
              rel="nofollow sponsored"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 transition-colors duration-200 hover:text-marea-action"
            >
              <Store className="h-3 w-3" />
              <span>{deal.store.name}</span>
            </a>
            {deal.brand && (
              <>
                <span className="mx-0.5 text-marea-border">·</span>
                <Link href={`/marca/${deal.brand.toLowerCase().replace(/\s+/g, '-')}`}
                  className="font-medium text-marea-muted transition-colors duration-200 hover:text-marea-action"
                  onClick={(e) => e.stopPropagation()}>
                  {deal.brand}
                </Link>
              </>
            )}
            {showBestPrice && !isBestPrice && bestPriceStore && (
              <>
                <span className="mx-0.5 text-marea-border">·</span>
                <span className="font-medium text-marea-success">Más barato en {bestPriceStore}</span>
              </>
            )}
          </div>
          <Link href={`/deals/${deal.slug}`}>
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-marea-ink transition-colors duration-300 group-hover:text-marea-action">
              {deal.title}
            </h3>
          </Link>
          {deal.rating && (
            <div className="mt-2 flex items-center gap-1">
              <Star className="h-3.5 w-3.5 fill-[#B45309] text-[#B45309]" />
              <span className="text-xs font-medium text-marea-muted">
                {deal.rating}{deal.reviewCount ? ` · ${deal.reviewCount} valoraciones` : ''}
              </span>
            </div>
          )}
          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="font-display text-2xl font-bold tracking-tight text-marea-ink">
              {formatPrice(deal.salePrice)}
            </span>
            {hasDiscount && (
              <span className="text-sm text-marea-muted line-through">
                {formatPrice(deal.originalPrice)}
              </span>
            )}
          </div>
        </div>

      {/* Direct buy CTA */}
      <div className="px-5 pb-5 pt-0">
        <a
          href={trackedHref}
          target="_blank"
          rel="nofollow sponsored"
          onClick={handleClick}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-marea-action text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#0B5E75] active:scale-[0.98]"
        >
          <ShoppingCart className="h-5 w-5" />
          <span className="flex-1 text-left">
            Ver oferta en {label}
          </span>
          <span className="rounded-full bg-white/15 px-3 py-1 font-display text-base font-bold">
            {formatPrice(deal.salePrice)}
          </span>
          <ArrowRight className="h-5 w-5" />
        </a>
        <div className="mt-2 flex items-center justify-between text-xs text-marea-muted">
          <div className="flex items-center gap-1">
            <Truck className="h-3 w-3" />
            <span>{deal.shippingCost === 0 ? 'Envío gratis' : `Envío: ${formatPrice(deal.shippingCost)}`}</span>
          </div>
          <div className="flex items-center gap-1">
            <ChevronUp className={`h-3 w-3 ${deal.stockStatus === 'in_stock' ? 'text-marea-success' : deal.stockStatus === 'limited' ? 'text-[#B45309]' : 'text-red-700'}`} />
            <span className={deal.stockStatus === 'in_stock' ? 'text-marea-success' : deal.stockStatus === 'limited' ? 'text-[#B45309]' : 'text-red-700'}>
              {deal.stockStatus === 'in_stock' ? 'En stock' : deal.stockStatus === 'limited' ? `Quedan ${deal.stockCount}` : 'Agotado'}
            </span>
          </div>
        </div>
      </div>
    </article>
  )
}
