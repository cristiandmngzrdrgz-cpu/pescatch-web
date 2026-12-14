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
  /** `light` = paleta Marea (fondo hueso/blanco). Por defecto se mantiene el tema oscuro. */
  variant?: 'dark' | 'light'
}

const storeLabel: Record<string, string> = {
  amazon: 'Amazon',
  aliexpress: 'AliExpress',
}

const DARK = {
  bg: '#0B1120',
  border: '#1E3A5F',
  imgBg: 'linear-gradient(135deg, #1A2535, rgba(0,212,255,0.05))',
  icon: '#00D4FF',
  empty: '#4A6080',
  category: '#00D4FF',
  title: '#E8F0FE',
  body: '#8BA3C7',
  chipBg: '#1A2535',
  chipText: '#4A6080',
  success: '#26DE81',
  rating: '#FFB800',
  ctaBg: '#1A2535',
  ctaBorder: '#1E3A5F',
  ctaText: '#E8F0FE',
  ctaPrice: '#FFB800',
  moreText: '#8BA3C7',
}

const LIGHT = {
  bg: '#FFFFFF',
  border: '#E3DED2',
  imgBg: '#F7F4ED',
  icon: '#0E7490',
  empty: '#5B6B7C',
  category: '#0E7490',
  title: '#0B1A30',
  body: '#5B6B7C',
  chipBg: '#F4F1E9',
  chipText: '#5B6B7C',
  success: '#15803D',
  rating: '#B45309',
  ctaBg: '#F4F1E9',
  ctaBorder: '#E3DED2',
  ctaText: '#0B1A30',
  ctaPrice: '#0E7490',
  moreText: '#5B6B7C',
}

export function ProductCard({ group, variant = 'dark' }: ProductCardProps) {
  const { title, slug, review, technicalSpecs, pros, imageUrl, deals, bestPrice, bestStore, storeCount, discountPercent } = group
  const [imgError, setImgError] = useState(false)
  const hasImage = Boolean(imageUrl) && !imgError
  const t = variant === 'light' ? LIGHT : DARK

  const specs = Object.entries(technicalSpecs).slice(0, 4)
  const reviewSnippet = review ? review.slice(0, 150) + (review.length > 150 ? '...' : '') : ''

  return (
    <article
      className="group rounded-2xl overflow-hidden transition-all duration-300 hover:-translate-y-1"
      style={{
        background: t.bg,
        border: `1px solid ${t.border}`,
      }}
    >
      <div className="flex flex-col sm:flex-row">
        <Link href={`/deals/${slug}`} className="relative w-full sm:w-48 h-48 sm:h-auto flex-shrink-0 flex items-center justify-center overflow-hidden"
          style={{ background: t.imgBg }}>
          {hasImage ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              sizes="(max-width: 640px) 100vw, 192px"
              onError={() => setImgError(true)}
              className={`${variant === 'light' ? 'object-contain p-4' : 'object-cover'} group-hover:scale-105 transition-transform duration-500`}
            />
          ) : (
            <div className="flex flex-col items-center gap-2 opacity-40">
              <Fish className="h-10 w-10" style={{ color: t.icon }} />
              <span className="text-xs font-medium" style={{ color: t.empty }}>Sin imagen</span>
            </div>
          )}
          {discountPercent > 0 && (
            <div className="absolute top-3 right-3">
              <span className="inline-block font-extrabold text-xs px-2.5 py-1.5 rounded-full"
                style={{
                  background: variant === 'light'
                    ? '#D9480F'
                    : discountPercent >= 50 ? '#FF4757' : '#FFB800',
                  color: variant === 'light' ? '#FFFFFF' : '#0B1120',
                  boxShadow: variant === 'light'
                    ? 'none'
                    : discountPercent >= 50 ? '0 0 12px rgba(255,71,87,0.3)' : '0 0 12px rgba(255,184,0,0.25)',
                }}>
                -{discountPercent}%
              </span>
            </div>
          )}
        </Link>

        <div className="flex-1 min-w-0 p-5">
          <Link href={`/deals/${slug}`}>
            <div className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: t.category }}>
              {CATEGORIES.find(c => c.id === group.category)?.name || group.category}
            </div>
            <h3 className="font-bold text-base leading-snug line-clamp-1 transition-colors duration-300"
              style={{ color: t.title }}>
              {title}
            </h3>

            {reviewSnippet && (
              <p className="text-sm mt-2 leading-relaxed line-clamp-2" style={{ color: t.body }}>
                {reviewSnippet}
              </p>
            )}

            {specs.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {specs.map(([key, value]) => (
                  <span key={key}
                    className="inline-flex items-center text-[0.6rem] px-2 py-0.5 rounded-full font-medium"
                    style={{ background: t.chipBg, color: t.chipText, border: `1px solid ${t.border}` }}>
                    {key}: <span className="ml-0.5 font-semibold" style={{ color: t.category }}>{value}</span>
                  </span>
                ))}
              </div>
            )}

            {pros.length > 0 && (
              <div className="flex items-center gap-1 mt-2 text-xs" style={{ color: t.success }}>
                <ChevronUp className="h-3 w-3" />
                {pros.slice(0, 2).map((p, i) => (
                  <span key={i} className="truncate max-w-[120px]">{p}</span>
                ))}
                {pros.length > 2 && <span style={{ color: t.chipText }}>+{pros.length - 2}</span>}
              </div>
            )}

            {(() => {
              const ratedDeal = deals.find(d => d.rating)
              return ratedDeal ? (
                <div className="flex items-center gap-1 mt-2">
                  <Star className="h-3.5 w-3.5" style={{ color: t.rating, fill: t.rating }} />
                  <span className="text-xs font-medium" style={{ color: t.body }}>
                    {ratedDeal.rating}{ratedDeal.reviewCount ? ` · ${ratedDeal.reviewCount} valoraciones` : ''}
                  </span>
                </div>
              ) : null
            })()}
          </Link>

          {/* Store CTA buttons */}
          <div className="flex flex-wrap items-center gap-2 mt-4">
            {deals.slice(0, 3).map((deal) => {
              const storeMeta = STORES.find(s => s.id === deal.store.id || s.name === deal.store.name)
              const isCheapest = deal.salePrice === bestPrice
              const label = storeMeta?.name || storeLabel[deal.store.id] || deal.store.name
              const cheapestBg = variant === 'light' ? '#0E7490' : 'linear-gradient(135deg, #26DE81, #1DBB6E)'
              const cheapestText = variant === 'light' ? '#FFFFFF' : '#0B1120'
              return (
                <a key={deal.id}
                  href={deal.store.id === 'amazon' ? buildAmazonUrl(deal.affiliateUrl) : deal.affiliateUrl}
                  target="_blank"
                  rel="nofollow sponsored"
                  onClick={(e) => {
                    e.stopPropagation()
                    trackDealClick(deal.id, deal.store.name, group.category)
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
                  style={{
                    background: isCheapest ? cheapestBg : t.ctaBg,
                    border: `1px solid ${isCheapest ? (variant === 'light' ? '#0E7490' : 'rgba(38,222,129,0.4)') : t.ctaBorder}`,
                    color: isCheapest ? cheapestText : t.ctaText,
                    boxShadow: isCheapest && variant === 'dark'
                      ? '0 0 16px rgba(38,222,129,0.3), 0 0 30px rgba(38,222,129,0.1)'
                      : 'none',
                    animation: isCheapest && variant === 'dark' ? 'pulse-cta 2s ease-in-out infinite' : 'none',
                  }}>
                  <ShoppingCart className="h-3.5 w-3.5" />
                  <span className="max-sm:hidden">Comprar en </span>
                  <span>{label}</span>
                  <span className="font-extrabold" style={{ color: isCheapest ? cheapestText : t.ctaPrice }}>
                    {formatPrice(deal.salePrice)}
                  </span>
                  {isCheapest && storeCount > 1 && (
                    <span className="text-[0.55rem] font-bold px-1.5 py-0.5 rounded"
                      style={{
                        background: variant === 'light' ? 'rgba(255,255,255,0.2)' : 'rgba(11,17,32,0.3)',
                        color: cheapestText,
                      }}>
                      MEJOR
                    </span>
                  )}
                </a>
              )
            })}
            {deals.length > 3 && (
              <Link href={`/deals/${slug}`}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200"
                style={{ border: `1px solid ${t.ctaBorder}`, color: t.moreText }}>
                +{deals.length - 3} más
              </Link>
            )}
          </div>

          {storeCount > 1 && (
            <div className="flex items-center gap-2 mt-2 text-xs" style={{ color: t.chipText }}>
              <Store className="h-3 w-3" />
              <span>Disponible en {storeCount} tiendas · Mejor precio: <strong style={{ color: t.success }}>{formatPrice(bestPrice)}</strong> en {bestStore}</span>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}
