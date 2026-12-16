'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { Heart, ShoppingCart, Trash2, Fish } from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { buildAmazonUrl } from '@/lib/amazon-affiliate'
import type { Deal } from '@/types'

const FAVORITES_KEY = 'pescatch_favorites'

export default function FavoritosPage() {
  const [deals, setDeals] = useState<Deal[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const stored = localStorage.getItem(FAVORITES_KEY)
        const ids: string[] = stored ? JSON.parse(stored) : []

        if (ids.length === 0) {
          if (!cancelled) {
            setDeals([])
            setLoading(false)
          }
          return
        }

        const res = await fetch('/api/deals/batch', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ids }),
        })

        if (!cancelled && res.ok) {
          const data = await res.json()
          setDeals(data)
        }
      } catch (err) {
        console.error('Error loading favorites:', err)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  function removeFavorite(dealId: string) {
    const stored = localStorage.getItem(FAVORITES_KEY)
    const ids: string[] = stored ? JSON.parse(stored) : []
    const updated = ids.filter(id => id !== dealId)
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(updated))
    setDeals(prev => prev.filter(d => d.id !== dealId))
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <h1 className="mb-6 font-display text-3xl font-bold tracking-tight text-marea-ink">
          Mis Favoritos
        </h1>
        <div className="py-12 text-center text-marea-muted">
          Cargando favoritos...
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="mb-2 font-display text-3xl font-bold tracking-tight text-marea-ink">
        Mis Favoritos
      </h1>
      <p className="mb-8 text-lg text-marea-muted">
        {deals.length === 0
          ? 'Aún no has guardado ningún chollo.'
          : `${deals.length} ${deals.length === 1 ? 'chollo guardado' : 'chollos guardados'}`}
      </p>

      {deals.length === 0 ? (
        <div className="rounded-2xl border border-marea-border bg-marea-paper p-12 text-center">
          <Heart className="mx-auto mb-4 h-16 w-16 text-red-700/40" />
          <p className="mb-4 text-lg font-medium text-marea-muted">
            No tienes favoritos todavía
          </p>
          <p className="mb-6 text-sm text-marea-muted">
            Explora nuestros chollos y guarda los que más te interesen haciendo click en el corazón.
          </p>
          <Link
            href="/search"
            className="inline-flex items-center gap-2 rounded-full bg-marea-action px-6 py-3 font-semibold text-white transition-all duration-200 hover:opacity-90"
          >
            <Fish className="h-5 w-5" />
            Explorar chollos
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {deals.map((deal) => (
            <article
              key={deal.id}
              className="overflow-hidden rounded-2xl border border-marea-border bg-marea-paper transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(11,26,48,0.08)]"
            >
              <div className="flex flex-col sm:flex-row">
                <Link
                  href={`/deals/${deal.slug}`}
                  className="relative flex h-40 w-full flex-shrink-0 items-center justify-center overflow-hidden bg-marea-img-bg sm:h-auto sm:w-40"
                >
                  {deal.imageUrl ? (
                    <Image
                      src={deal.imageUrl}
                      alt={deal.title}
                      fill
                      sizes="(max-width: 640px) 100vw, 160px"
                      className="object-cover"
                    />
                  ) : (
                    <Fish className="h-10 w-10 text-marea-muted/40" />
                  )}
                  {deal.discountPercent > 0 && (
                    <div className="absolute right-3 top-3">
                      <span className="inline-block rounded-full bg-marea-discount px-2.5 py-1.5 text-xs font-extrabold text-white">
                        -{deal.discountPercent}%
                      </span>
                    </div>
                  )}
                </Link>

                <div className="min-w-0 flex-1 p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <Link href={`/deals/${deal.slug}`}>
                        <h3 className="line-clamp-1 text-base font-bold leading-snug text-marea-ink transition-colors duration-300 hover:text-marea-action">
                          {deal.title}
                        </h3>
                      </Link>
                      <p className="mt-1 text-sm text-marea-muted">
                        {deal.store.name} · {deal.category}
                      </p>
                    </div>
                    <button
                      onClick={() => removeFavorite(deal.id)}
                      className="rounded-lg p-2 text-red-700 transition-all duration-200 hover:bg-red-700/10"
                      title="Quitar de favoritos"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center gap-4">
                    <span className="font-display text-2xl font-bold text-marea-ink">
                      {formatPrice(deal.salePrice)}
                    </span>
                    {deal.originalPrice > deal.salePrice && (
                      <span className="text-sm text-marea-muted line-through">
                        {formatPrice(deal.originalPrice)}
                      </span>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-2">
                    <a
                      href={deal.store.id === 'amazon' ? buildAmazonUrl(deal.affiliateUrl) : deal.affiliateUrl}
                      target="_blank"
                      rel="nofollow sponsored"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-marea-action px-4 py-2 text-xs font-semibold text-white transition-all duration-200 hover:opacity-90"
                    >
                      <ShoppingCart className="h-3.5 w-3.5" />
                      Comprar en {deal.store.name}
                    </a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
