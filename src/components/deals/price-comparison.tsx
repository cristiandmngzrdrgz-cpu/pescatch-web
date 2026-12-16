'use client'

import type { Deal } from '@/types'
import { formatPrice } from '@/lib/utils'
import { buildAmazonUrl } from '@/lib/amazon-affiliate'
import { trackDealClick } from '@/lib/analytics'
import { Store, Star, ArrowRight, BadgeCheck } from 'lucide-react'

interface PriceComparisonProps {
  deals: Deal[]
  currentDealId: string
}

function storeColor(storeId: string): string {
  switch (storeId) {
    case 'amazon': return '#FF9900'
    case 'aliexpress': return '#FF4747'
    default: return '#0E7490'
  }
}

function storeIcon(storeId: string): string {
  switch (storeId) {
    case 'amazon': return 'A'
    case 'aliexpress': return 'X'
    default: return storeId.charAt(0).toUpperCase()
  }
}

function storeLabel(storeId: string): string {
  switch (storeId) {
    case 'amazon': return 'Amazon'
    case 'aliexpress': return 'AliExpress'
    default: return storeId
  }
}

export function PriceComparison({ deals, currentDealId }: PriceComparisonProps) {
  if (deals.length < 2) return null

  const sorted = [...deals].sort((a, b) => a.salePrice - b.salePrice)
  const cheapest = sorted[0].salePrice
  const mostExpensive = sorted[sorted.length - 1].salePrice
  const savings = mostExpensive - cheapest

  const hasRatings = sorted.some(d => d.rating != null)
  const hasOriginals = sorted.some(d => d.originalPrice > 0)

  return (
    <div className="overflow-hidden rounded-2xl border border-marea-border bg-marea-paper">
      <div className="px-5 pb-3 pt-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-marea-ink">
          <Store className="h-4 w-4 text-marea-action" />
          Comparador de precios
          <span className="ml-auto text-xs font-normal text-marea-muted">
            {deals.length} {deals.length === 1 ? 'tienda' : 'tiendas'}
          </span>
        </h3>
      </div>

      {/* Header row */}
      <div className="hidden grid-cols-[1fr_80px_90px_55px_1fr_auto] gap-2 border-b border-marea-border bg-marea-bone/60 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-marea-muted sm:grid">
        <span>Tienda</span>
        {hasOriginals && <span className="text-right">Original</span>}
        <span className="text-right">Precio</span>
        {hasOriginals && <span className="text-center">Dto</span>}
        {hasRatings && <span>Valoración</span>}
        <span className="text-right">{''}</span>
      </div>

      <div className="divide-y divide-marea-border">
        {sorted.map((deal) => {
          const isCheapest = deal.salePrice === cheapest
          const isCurrent = deal.id === currentDealId
          const color = storeColor(deal.store.id)
          const savingsDiff = mostExpensive - deal.salePrice

          return (
            <a
              key={deal.id}
              href={deal.store.id === 'amazon' ? buildAmazonUrl(deal.affiliateUrl) : deal.affiliateUrl}
              target="_blank"
              rel="nofollow sponsored"
              onClick={() => trackDealClick(deal.id, deal.store.name, deal.category)}
              className={`group grid grid-cols-[1fr_auto] items-center gap-2 px-5 py-3.5 no-underline transition-colors duration-200 hover:bg-marea-bone/60 sm:grid-cols-[1fr_80px_90px_55px_1fr_auto] ${isCurrent ? 'border-l-2 border-marea-action bg-marea-action/[0.04]' : 'border-l-2 border-transparent'}`}
            >
              {/* Store */}
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-xs font-extrabold transition-transform duration-200 group-hover:scale-110"
                  style={{ background: `${color}18`, color }}>
                  {storeIcon(deal.store.id)}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 truncate text-sm font-semibold text-marea-ink">
                    {storeLabel(deal.store.id)}
                    {deal.store.reputation === 'good' && (
                      <BadgeCheck className="h-3 w-3 flex-shrink-0 text-marea-action" />
                    )}
                    {isCheapest && (
                      <span className="ml-1 rounded-full bg-marea-success/10 px-1.5 py-0.5 text-[0.6rem] font-bold text-marea-success">
                        Mejor precio
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-marea-muted">
                    {deal.shippingCost === 0 ? 'Envío gratis' : `+${formatPrice(deal.shippingCost)} envío`}
                  </div>
                </div>
              </div>

              {/* Original price */}
              {hasOriginals && (
                <div className="text-right max-sm:hidden">
                  {deal.originalPrice > 0 ? (
                    <span className="text-xs text-marea-muted line-through">
                      {formatPrice(deal.originalPrice)}
                    </span>
                  ) : (
                    <span className="text-xs text-marea-muted">—</span>
                  )}
                </div>
              )}

              {/* Current price */}
              <div className="text-right">
                <div className={`text-sm font-bold ${isCheapest ? 'text-marea-success' : 'text-marea-ink'}`}>
                  {formatPrice(deal.salePrice)}
                </div>
                {savingsDiff > 0 && !isCheapest && (
                  <div className="text-[0.6rem] font-medium text-marea-muted">
                    +{formatPrice(savingsDiff)}
                  </div>
                )}
              </div>

              {/* Discount */}
              {hasOriginals && (
                <div className="text-center max-sm:hidden">
                  {deal.discountPercent > 0 ? (
                    <span className="text-xs font-bold text-marea-discount">
                      -{deal.discountPercent}%
                    </span>
                  ) : (
                    <span className="text-xs text-marea-muted">—</span>
                  )}
                </div>
              )}

              {/* Rating */}
              {hasRatings && (
                <div className="flex items-center gap-1 max-sm:hidden">
                  {deal.rating != null ? (
                    <>
                      <Star className="h-3 w-3 fill-[#B45309] text-[#B45309]" />
                      <span className="text-xs font-medium text-marea-muted">
                        {deal.rating}
                        {deal.reviewCount != null && (
                          <span className="font-normal text-marea-muted"> ({deal.reviewCount})</span>
                        )}
                      </span>
                    </>
                  ) : (
                    <span className="text-xs text-marea-muted">—</span>
                  )}
                </div>
              )}

              {/* Arrow */}
              <ArrowRight className="h-4 w-4 flex-shrink-0 text-marea-muted transition-colors group-hover:text-marea-action" />
            </a>
          )
        })}
      </div>

      {/* Savings footer */}
      {savings > 0 && (
        <div className="flex items-center gap-2 border-t border-marea-border bg-marea-success/5 px-5 py-3 text-xs">
          <span className="font-semibold text-marea-success">Ahorra hasta {formatPrice(savings)}</span>
          <span className="text-marea-muted">comprando en {storeLabel(sorted[0].store.id)}</span>
        </div>
      )}
    </div>
  )
}
