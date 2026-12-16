'use client'

import Link from 'next/link'
import Image from 'next/image'
import { formatPrice } from '@/lib/utils'
import { buildAmazonUrl } from '@/lib/amazon-affiliate'
import { trackDealClick } from '@/lib/analytics'
import { Store, Fish, ChevronUp, Star, ShoppingCart } from 'lucide-react'
import { CATEGORIES, STORES } from '@/types'
import type { ProductGroup } from '@/types'
import { useState } from 'react'

interface ProductCardProps {
  group: ProductGroup
}

const storeLabel: Record<string, string> = {
  amazon: 'Amazon',
  aliexpress: 'AliExpress',
}

export function ProductCard({ group }: ProductCardProps) {
  const { title, slug, review, technicalSpecs, pros, imageUrl, deals, bestPrice, bestStore, storeCount, discountPercent } = group
  const [imgError, setImgError] = useState(false)
  const hasImage = Boolean(imageUrl) && !imgError

  const specs = Object.entries(technicalSpecs).slice(0, 4)
  const reviewSnippet = review ? review.slice(0, 150) + (review.length > 150 ? '...' : '') : ''

  return (
    <article className="group overflow-hidden rounded-2xl border border-marea-border bg-marea-paper transition-all duration-300 hover:-translate-y-1 hover:border-marea-action/40 hover:shadow-[0_10px_30px_rgba(11,26,48,0.08)]">
      <div className="flex flex-col sm:flex-row">
        <Link href={`/deals/${slug}`} className="relative flex h-48 w-full flex-shrink-0 items-center justify-center overflow-hidden bg-marea-img-bg sm:h-auto sm:w-48">
          {hasImage ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, 192px"
              onError={() => setImgError(true)}
              className="object-contain p-4 mix-blend-multiply transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Fish className="h-10 w-10 text-marea-border" />
              <span className="text-xs font-medium text-marea-muted">Sin imagen</span>
            </div>
          )}
          {discountPercent > 0 && (
            <div className="absolute right-3 top-3">
              <span className="inline-block rounded-md bg-marea-discount px-2.5 py-1 font-display text-xs font-bold text-white">
                -{discountPercent}%
              </span>
            </div>
          )}
        </Link>

        <div className="min-w-0 flex-1 p-5">
          <Link href={`/deals/${slug}`}>
            <div className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-marea-action">
              {CATEGORIES.find(c => c.id === group.category)?.name || group.category}
            </div>
            <h3 className="line-clamp-1 text-base font-bold leading-snug text-marea-ink transition-colors duration-300 group-hover:text-marea-action">
              {title}
            </h3>

            {reviewSnippet && (
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-marea-muted">
                {reviewSnippet}
              </p>
            )}

            {specs.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {specs.map(([key, value]) => (
                  <span key={key} className="inline-flex items-center rounded-full border border-marea-border bg-marea-bone px-2 py-0.5 text-[0.6rem] font-medium text-marea-muted">
                    {key}: <span className="ml-0.5 font-semibold text-marea-action">{value}</span>
                  </span>
                ))}
              </div>
            )}

            {pros.length > 0 && (
              <div className="mt-2 flex items-center gap-1 text-xs text-marea-success">
                <ChevronUp className="h-3 w-3" />
                {pros.slice(0, 2).map((p, i) => (
                  <span key={i} className="max-w-[120px] truncate">{p}</span>
                ))}
                {pros.length > 2 && <span className="text-marea-muted">+{pros.length - 2}</span>}
              </div>
            )}

            {(() => {
              const ratedDeal = deals.find(d => d.rating)
              return ratedDeal ? (
                <div className="mt-2 flex items-center gap-1">
                  <Star className="h-3.5 w-3.5 fill-[#B45309] text-[#B45309]" />
                  <span className="text-xs font-medium text-marea-muted">
                    {ratedDeal.rating}{ratedDeal.reviewCount ? ` · ${ratedDeal.reviewCount} valoraciones` : ''}
                  </span>
                </div>
              ) : null
            })()}
          </Link>

          {/* Store CTA buttons */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {deals.slice(0, 3).map((deal) => {
              const storeMeta = STORES.find(s => s.id === deal.store.id || s.name === deal.store.name)
              const isCheapest = deal.salePrice === bestPrice
              const label = storeMeta?.name || storeLabel[deal.store.id] || deal.store.name
              return (
                <a key={deal.id}
                  href={deal.store.id === 'amazon' ? buildAmazonUrl(deal.affiliateUrl) : deal.affiliateUrl}
                  target="_blank"
                  rel="nofollow sponsored"
                  onClick={(e) => {
                    e.stopPropagation()
                    trackDealClick(deal.id, deal.store.name, group.category)
                  }}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors duration-200 ${isCheapest ? 'bg-marea-action text-white hover:bg-[#0B5E75]' : 'border border-marea-border bg-marea-bone text-marea-ink hover:border-marea-action/40'}`}>
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span className="max-sm:hidden">Comprar en </span>
                  <span>{label}</span>
                  <span className={`font-bold ${isCheapest ? 'text-white' : 'text-marea-action'}`}>
                    {formatPrice(deal.salePrice)}
                  </span>
                  {isCheapest && storeCount > 1 && (
                    <span className="rounded bg-white/20 px-1.5 py-0.5 text-[0.55rem] font-bold text-white">
                      MEJOR
                    </span>
                  )}
                </a>
              )
            })}
            {deals.length > 3 && (
              <Link href={`/deals/${slug}`}
                className="inline-flex items-center gap-1 rounded-xl border border-marea-border px-3 py-2 text-xs font-semibold text-marea-muted transition-colors duration-200 hover:border-marea-action/40 hover:text-marea-action">
                +{deals.length - 3} más
              </Link>
            )}
          </div>

          {storeCount > 1 && (
            <div className="mt-2 flex items-center gap-2 text-xs text-marea-muted">
              <Store className="h-3 w-3" />
              <span>Disponible en {storeCount} tiendas · Mejor precio: <strong className="text-marea-success">{formatPrice(bestPrice)}</strong> en {bestStore}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
