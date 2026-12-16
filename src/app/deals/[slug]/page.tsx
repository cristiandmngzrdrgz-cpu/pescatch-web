import { notFound, permanentRedirect } from 'next/navigation'
import { getDealBySlug, getRelatedDeals, getDealsByProduct } from '@/data/queries'
import { getPostsByAsin, getGuidePostsForCategory } from '@/data/blog-queries'
import { formatPrice, formatDate } from '@/lib/utils'
import type { Metadata } from 'next'
import Image from 'next/image'
import dynamicImport from 'next/dynamic'
import { buildAmazonUrl } from '@/lib/amazon-affiliate'
import { getPriceVerdict } from '@/lib/price-verdict'
import { ImageCarousel } from '@/components/deals/image-carousel'
import { ShareButton } from '@/components/deals/share-button'
import { generateProductSchema, generateItemPageSchema, generateBreadcrumbSchema, buildMetadata, BASE_URL, JsonLd } from '@/lib/seo/schemas'

const PriceHistoryChart = dynamicImport(() => import('@/components/deals/price-history-chart').then(m => ({ default: m.PriceHistoryChart })))
const CommentsSection = dynamicImport(() => import('@/components/deals/comments-section').then(m => ({ default: m.CommentsSection })))

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const deal = await getDealBySlug(slug)
  if (!deal) return {}
  const title = deal.metaTitle || `${deal.title} — ${formatPrice(deal.salePrice)}`
  const description = deal.metaDescription || deal.description?.slice(0, 160) || `Oferta en ${deal.title} — ${deal.store?.name ?? ''} — ${formatPrice(deal.salePrice)}`
  const canonicalUrl = deal.canonicalUrl || `${BASE_URL}/deals/${slug}`
  
  return buildMetadata(
    {
      title,
      description,
      openGraph: { 
        title, 
        description, 
        type: 'website', 
        images: deal.imageUrl ? [{ url: deal.imageUrl }] : [],
        url: canonicalUrl,
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: deal.imageUrl ? [deal.imageUrl] : [],
      },
    },
    canonicalUrl
  )
}
import { Badge } from '@/components/ui/badge'
import { BadgeCheck, Store, Truck, Package, BarChart3, Tag, Star, Clock, Zap, Shield, RefreshCw, TrendingDown, TrendingUp } from 'lucide-react'
import { Separator } from '@/components/ui/separator'
import { DealCard } from '@/components/deals/deal-card'
import { PriceComparison } from '@/components/deals/price-comparison'
import { VoteButtons } from '@/components/deals/vote-buttons'
import { FavoriteButton } from '@/components/deals/favorites'
import { DealCtaButton } from '@/components/deals/deal-cta-button'
import { MobileCtaButton } from '@/components/deals/mobile-cta-button'
import { PriceAlertButton } from '@/components/deals/price-alert-button'
import { AdBanner } from '@/components/ads/AdBanner'
import { DealViewTracker } from '@/components/deals/deal-view-tracker'
import { CATEGORIES, STORES } from '@/types'
import Link from 'next/link'

function isExpiringSoon(expiresAt?: string): { soon: boolean; daysLeft: number } {
  if (!expiresAt) return { soon: false, daysLeft: 0 }
  const now = new Date()
  const expires = new Date(expiresAt)
  const diffMs = expires.getTime() - now.getTime()
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  return { soon: daysLeft > 0 && daysLeft <= 7, daysLeft }
}

export default async function DealDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ 'alert-cancelled'?: string }>
}) {
  const { slug } = await params
  const { 'alert-cancelled': alertCancelled } = await searchParams
  const deal = await getDealBySlug(slug)

  if (!deal) {
    // Ficha retirada (poda de catálogo o producto muerto): 308 a su categoría en vez
    // de un 404 seco, para no tirar lo que ya estuviera indexado.
    const unpublished = await getDealBySlug(slug, true)
    if (unpublished) {
      const cat = CATEGORIES.find(c => c.id === unpublished.category)
      permanentRedirect(cat ? `/categories/${cat.slug}` : '/')
    }
    notFound()
  }

  const related = await getRelatedDeals(deal)
  const storeDeals = deal.productId ? await getDealsByProduct(deal.productId) : []
  const asinPosts = deal.asin ? await getPostsByAsin(deal.asin) : []
  // Sin coincidencia por ASIN (AliExpress no tiene) la ficha enlaza a las guías de su
  // categoría: toda ficha lleva al menos un enlace interno al blog.
  const blogPosts = asinPosts.length > 0 ? asinPosts : await getGuidePostsForCategory(deal.category)
  const category = CATEGORIES.find(c => c.id === deal.category)
  const storeMeta = STORES.find(s => s.id === deal.store.id || s.name === deal.store.name)
  const storeLabel = storeMeta?.name || deal.store.name
  const { soon: expiringSoon, daysLeft } = isExpiringSoon(deal.expiresAt)
  // Veredicto con nuestro histórico: la única pregunta real del usuario es si compra ahora.
  const priceVerdict = getPriceVerdict(deal.priceHistory, deal.salePrice)
  const verdictStyle = priceVerdict
    ? priceVerdict.tone === 'good'
      ? { color: '#15803D', background: 'rgba(21,128,61,0.08)', border: '1px solid rgba(21,128,61,0.25)' }
      : priceVerdict.tone === 'warn'
        ? { color: '#B45309', background: 'rgba(180,83,9,0.08)', border: '1px solid rgba(180,83,9,0.25)' }
        : { color: '#5B6B7C', background: 'rgba(91,107,124,0.06)', border: '1px solid rgba(91,107,124,0.2)' }
    : null

  const breadcrumbs = generateBreadcrumbSchema(
    [
      { name: 'Inicio', url: '/' },
      ...(category ? [{ name: category.name, url: `/categories/${category.slug}` }] : []),
      { name: deal.title, url: `${BASE_URL}/deals/${slug}` },
    ],
    `${BASE_URL}/deals/${slug}#breadcrumb`,
  )

  const productSchema = generateProductSchema({
    title: deal.title,
    description: deal.description,
    imageUrl: deal.imageUrl,
    images: deal.images?.filter(Boolean),
    salePrice: deal.salePrice,
    originalPrice: deal.originalPrice,
    currency: deal.currency,
    stockStatus: deal.stockStatus,
    affiliateUrl: deal.store.id === 'amazon' ? buildAmazonUrl(deal.affiliateUrl) : deal.affiliateUrl,
    storeName: deal.store.name,
    rating: deal.rating,
    reviewCount: deal.reviewCount,
    sku: deal.id,
    brand: deal.brand,
    shippingCost: deal.shippingCost,
    ean: deal.ean || undefined,
    slug,
    expiresAt: deal.expiresAt || undefined,
    review: deal.review || undefined,
    pros: deal.pros?.length ? deal.pros : undefined,
    publishedAt: deal.publishedAt,
  })

  const affiliateUrl = deal.store.id === 'amazon' ? buildAmazonUrl(deal.affiliateUrl) : deal.affiliateUrl

  const itemPageSchema = generateItemPageSchema({
    title: deal.title,
    description: deal.description || deal.title,
    slug,
    imageUrl: deal.imageUrl || undefined,
    publishedAt: deal.publishedAt,
    updatedAt: deal.updatedAt,
    brand: deal.brand || undefined,
    category: category?.name,
  })

  return (
    <>
      <DealViewTracker dealId={deal.id} category={deal.category} />
      <JsonLd data={[itemPageSchema, productSchema, breadcrumbs]} />
      <div className="mx-auto max-w-7xl px-4 py-8 pb-24 lg:pb-8">

      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 overflow-x-auto whitespace-nowrap text-sm text-marea-muted" aria-label="Ruta de navegación">
        <Link href="/" className="transition-colors hover:text-marea-action">Inicio</Link>
        <span className="text-marea-border">/</span>
        {category && (
          <>
            <Link href={`/categories/${category.slug}`} className="transition-colors hover:text-marea-action">
              {category.name}
            </Link>
            <span className="text-marea-border">/</span>
          </>
        )}
        <span className="truncate font-medium text-marea-ink">{deal.title}</span>
      </nav>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-5">
        {/* Gallery + Main Content */}
        <div className="lg:col-span-3">
          <ImageCarousel
            images={deal.images.filter(i => i).length > 0 ? deal.images : (deal.imageUrl ? [deal.imageUrl] : [])}
            title={deal.title}
            badge={
              deal.discountPercent > 0 ? (
                <Badge className="rounded-lg border-0 bg-marea-discount px-3 py-1.5 font-display text-sm font-bold text-white transition-all duration-300">
                  -{deal.discountPercent}%
                </Badge>
              ) : undefined
            }
            verifiedBadge={deal.store.id === 'aliexpress'}
            stockBadge={
              deal.stockStatus === 'limited' ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B45309]/25 bg-white/95 px-3 py-1.5 text-xs font-medium text-[#B45309]">
                  <Clock className="h-3 w-3" />
                  Stock limitado
                </span>
              ) : undefined
            }
          />

          {/* Analysis + Specs */}
          {(deal.review?.trim() || Object.keys(deal.technicalSpecs).length > 0 || deal.pros.length > 0 || deal.cons.length > 0) && (
            <div className="mt-10 space-y-8">
              {deal.review?.trim() && (
                <section>
                  <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-marea-ink">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-marea-action/10">
                      <Tag className="h-4 w-4 text-marea-action" />
                    </div>
                    Análisis
                  </h2>
                  <p className="text-[1.05rem] leading-[1.75] text-marea-ink/80">{deal.review}</p>
                </section>
              )}

              {Object.keys(deal.technicalSpecs).length > 0 && (
                <section>
                  <h2 className="mb-4 flex items-center gap-2 font-display text-xl font-bold text-marea-ink">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-marea-action/10">
                      <BarChart3 className="h-4 w-4 text-marea-action" />
                    </div>
                    Características técnicas
                  </h2>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(deal.technicalSpecs).map(([key, value]) => (
                      <div key={key} className="flex justify-between rounded-xl border border-marea-border bg-marea-paper px-4 py-3 text-sm transition-colors duration-200 hover:border-marea-action/40">
                        <span className="text-marea-muted">{key}</span>
                        <span className="font-semibold text-marea-ink">{value}</span>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {(deal.pros.length > 0 || deal.cons.length > 0) && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {deal.pros.length > 0 && (
                    <div className="rounded-2xl border border-marea-success/20 bg-marea-success/5 p-5 transition-all duration-200 hover:shadow-[0_8px_24px_rgba(21,128,61,0.08)]">
                      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-marea-success">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-marea-success/15">
                          <svg width="10" height="10" viewBox="0 0 10 10"><path d="M2 5l2 2 4-4" stroke="#15803D" strokeWidth="1.5" fill="none" strokeLinecap="round" /></svg>
                        </div>
                        Pros
                      </h3>
                      <ul className="space-y-2">
                        {deal.pros.map((p, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-marea-ink/80">
                            <span className="mt-0.5 font-bold text-marea-success">+</span>
                            {p}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {deal.cons.length > 0 && (
                    <div className="rounded-2xl border border-red-700/15 bg-red-700/5 p-5 transition-all duration-200 hover:shadow-[0_8px_24px_rgba(185,28,28,0.08)]">
                      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-red-700">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-700/10">
                          <svg width="10" height="10" viewBox="0 0 10 10"><path d="M3 3l4 4M7 3l-4 4" stroke="#B91C1C" strokeWidth="1.5" fill="none" strokeLinecap="round" /></svg>
                        </div>
                        Contras
                      </h3>
                      <ul className="space-y-2">
                        {deal.cons.map((c, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-marea-ink/80">
                            <span className="mt-0.5 font-bold text-red-700">−</span>
                            {c}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <CommentsSection dealId={deal.id} />
        </div>

        {/* Sidebar */}
        <div className="space-y-6 lg:col-span-2">
          {/* Store + Title */}
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-marea-muted">
              <Store className="h-4 w-4 text-marea-muted" />
              <span className="font-medium text-marea-ink/80">{deal.store.name}</span>
              {deal.store.reputation === 'good' && (
                <BadgeCheck className="h-4 w-4 text-marea-success" />
              )}
              <span className="ml-auto text-xs text-marea-muted">{formatDate(deal.publishedAt)}</span>
            </div>
            <h1 className="font-display text-3xl font-bold leading-tight tracking-tight text-marea-ink">{deal.title}</h1>
          </div>

          {/* Urgency badge */}
          {expiringSoon && (
            <div className="flex items-center gap-2 rounded-xl border border-marea-discount/25 bg-marea-discount/5 px-4 py-3 text-sm font-semibold text-marea-discount">
              <Zap className="h-5 w-5" />
              <span>Oferta por tiempo limitado — quedan {daysLeft} {daysLeft === 1 ? 'día' : 'días'}</span>
            </div>
          )}

          {/* Price Box */}
          <div className="rounded-2xl border border-marea-border bg-marea-paper p-6 shadow-[0_1px_2px_rgba(11,26,48,0.04)]">
            <div className="mb-4 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-4xl font-bold tracking-tight text-marea-ink">
                {formatPrice(deal.salePrice)}
              </span>
              {deal.originalPrice > deal.salePrice && (
                <span className="text-xl text-marea-muted line-through">
                  {formatPrice(deal.originalPrice)}
                </span>
              )}
              {deal.discountPercent > 0 && (
              <span className="ml-auto inline-flex items-center rounded-full border border-marea-discount/25 bg-marea-discount/10 px-3 py-1.5 text-sm font-extrabold text-marea-discount">
                Ahorras {deal.discountPercent}%
              </span>
              )}
            </div>

            <div className="space-y-2.5 text-sm text-marea-muted">
              {deal.brand && (
                <Link href={`/marca/${deal.brand.toLowerCase().replace(/\s+/g, '-')}`}
                  className="group flex items-center gap-2.5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-marea-bone">
                    <Tag className="h-4 w-4 text-marea-muted" />
                  </div>
                  <span className="font-medium text-marea-ink transition-colors duration-200 group-hover:text-marea-action">{deal.brand}</span>
                </Link>
              )}
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-marea-bone">
                  <Truck className="h-4 w-4 text-marea-muted" />
                </div>
                <span>{deal.shippingCost === 0 ? 'Envío gratuito' : `Envío: ${formatPrice(deal.shippingCost)}`}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-marea-bone">
                  <Package className={`h-4 w-4 ${deal.stockStatus === 'in_stock' ? 'text-marea-success' : deal.stockStatus === 'limited' ? 'text-[#B45309]' : 'text-red-700'}`} />
                </div>
                <span className={`font-medium ${deal.stockStatus === 'in_stock' ? 'text-marea-success' : deal.stockStatus === 'limited' ? 'text-[#B45309]' : 'text-red-700'}`}>
                  {deal.stockStatus === 'in_stock' ? 'En stock' : deal.stockStatus === 'limited' ? `Últimas ${deal.stockCount} unidades` : 'Sin stock'}
                </span>
              </div>
              {deal.rating && (
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-marea-bone">
                    <Star className="h-4 w-4 fill-[#B45309] text-[#B45309]" />
                  </div>
                  <span className="font-medium text-marea-ink">{deal.rating} · {deal.reviewCount} valoraciones</span>
                </div>
              )}
            </div>
          </div>

          {/* Multi-Store Price Comparison */}
          <PriceComparison deals={storeDeals} currentDealId={deal.id} />

          {/* CTA Buttons */}
          <div className="space-y-3">
            <DealCtaButton
              href={affiliateUrl}
              storeName={storeLabel}
              storeId={deal.store.id}
              price={formatPrice(deal.salePrice)}
              dealId={deal.id}
              category={deal.category}
              discountPercent={deal.discountPercent}
              shippingFree={deal.shippingCost === 0}
            />

            {/* Trust badges */}
            <div className="flex items-center justify-center gap-4 pt-1 text-xs text-marea-muted">
              <div className="flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-marea-success" />
                <span>Pago seguro</span>
              </div>
              {deal.shippingCost === 0 && (
                <div className="flex items-center gap-1.5">
                  <Truck className="h-3.5 w-3.5 text-marea-action" />
                  <span>Envío gratis</span>
                </div>
              )}
              <div className="flex items-center gap-1.5">
                <RefreshCw className="h-3.5 w-3.5 text-marea-muted" />
                <span>Devolución fácil</span>
              </div>
            </div>
            <div className="rounded-xl border border-marea-action/15 bg-marea-action/5 p-3 text-center text-xs">
              <span className="text-marea-muted">¿Quieres que te avise cuando baje? </span>
              <Link href="/telegram" className="font-semibold text-marea-action">Únete al Telegram → 1 mensaje/semana</Link>
            </div>

            <PriceAlertButton dealId={deal.id} dealSlug={deal.slug} currentPrice={deal.salePrice} alertCancelled={alertCancelled === 'true'} />

            <div className="flex gap-2">
              <ShareButton url={`${BASE_URL}/deals/${deal.slug}`} title={deal.title} />
              <FavoriteButton dealId={deal.id} />
            </div>
          </div>

          {/* Ad: Deal sidebar (rectangle, no intrusivo bajo CTA).
              Solo se renderiza cuando hay slot configurado (post-aprobación AdSense). */}
          {process.env.NEXT_PUBLIC_ADSENSE_SLOT_DEAL ? (
            <AdBanner slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_DEAL} format="rectangle" />
          ) : null}

          {/* Votes */}
          <div className="rounded-2xl border border-marea-border bg-marea-paper p-5 transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(11,26,48,0.06)]">
            <VoteButtons dealId={deal.id} initialUp={deal.votesUp} initialDown={deal.votesDown} />
          </div>

          {/* Price History */}
          <section className="rounded-2xl border border-marea-border bg-marea-paper p-5 transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(11,26,48,0.06)]">
            <h2 className="mb-4 flex items-center gap-2 font-display text-lg font-bold text-marea-ink">
              <BarChart3 className="h-5 w-5 text-marea-action" />
              Precio histórico
            </h2>
            <PriceHistoryChart history={deal.priceHistory} />
            <div className="mt-4 grid grid-cols-3 gap-3 text-center text-sm">
              <div className="rounded-xl bg-marea-bone p-3 transition-transform duration-200 hover:scale-105">
                <div className="mb-0.5 text-xs text-marea-muted">Actual</div>
                <div className="font-display font-bold text-marea-ink">{formatPrice(deal.salePrice)}</div>
              </div>
              <div className="rounded-xl bg-marea-success/5 p-3 transition-transform duration-200 hover:scale-105">
                <div className="mb-0.5 text-xs text-marea-muted">Mínimo</div>
                <div className="font-display font-bold text-marea-success">{formatPrice(deal.priceHistory.length > 0 ? Math.min(...deal.priceHistory.map(p => p.price)) : deal.salePrice)}</div>
              </div>
              <div className="rounded-xl bg-marea-bone p-3 transition-transform duration-200 hover:scale-105">
                <div className="mb-0.5 text-xs text-marea-muted">Máximo</div>
                <div className="font-display font-bold text-marea-ink">{formatPrice(deal.priceHistory.length > 0 ? Math.max(...deal.priceHistory.map(p => p.price)) : deal.salePrice)}</div>
              </div>
            </div>
            {priceVerdict && verdictStyle && (
              <div className="mt-3 flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold" style={verdictStyle}>
                {priceVerdict.tone === 'warn'
                  ? <TrendingUp className="mt-px h-4 w-4 shrink-0" />
                  : <TrendingDown className="mt-px h-4 w-4 shrink-0" />}
                <span>{priceVerdict.label}</span>
              </div>
            )}
          </section>

          {/* Additional Info */}
          <section className="rounded-2xl border border-marea-border bg-marea-paper p-5 transition-shadow duration-200 hover:shadow-[0_8px_24px_rgba(11,26,48,0.06)]">
            <h2 className="mb-4 font-display text-lg font-bold text-marea-ink">Información adicional</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-marea-border py-2">
                <span className="text-marea-muted">Publicado</span>
                <span className="font-semibold text-marea-ink">{formatDate(deal.publishedAt)}</span>
              </div>
              <div className="flex justify-between border-b border-marea-border py-2">
                <span className="text-marea-muted">Categoría</span>
                <span className="font-semibold text-marea-ink">{category?.name}</span>
              </div>
              <div className="flex justify-between py-2">
                <span className="text-marea-muted">Tienda</span>
                <span className="font-semibold text-marea-ink">{deal.store.name}</span>
              </div>
              {deal.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-3">
                  {deal.tags.map((tag) => (
                    <Link key={tag} href={`/search?q=${tag}`}
                      className="rounded-full border border-marea-border bg-marea-bone px-3 py-1.5 text-xs text-marea-muted transition-colors duration-200 hover:border-marea-action/40 hover:text-marea-action">
                      #{tag}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Related Deals */}
      {related.length > 0 && (
        <section className="mt-16">
          <Separator className="mb-10 bg-marea-border" />
          <div className="mb-8 text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-marea-border bg-marea-paper px-3 py-1 text-xs font-semibold uppercase tracking-wider text-marea-muted">
              <Star className="h-3 w-3" />
              Relacionados
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-marea-ink">Chollos relacionados</h2>
            <p className="mt-1 text-marea-muted">Otras ofertas que te pueden interesar</p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((d) => (
              <DealCard key={d.id} deal={d} />
            ))}
          </div>
        </section>
      )}

      {/* Related Blog Posts */}
      {blogPosts.length > 0 && (
        <section className="mt-12">
          <Separator className="mb-10 bg-marea-border" />
          <div className="mb-8 text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-marea-border bg-marea-paper px-3 py-1 text-xs font-semibold uppercase tracking-wider text-marea-muted">
              <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/></svg>
              Blog
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-marea-ink">Artículos relacionados</h2>
            <p className="mt-1 text-marea-muted">Aprende más sobre este producto en nuestro blog</p>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {blogPosts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`}
                className="group overflow-hidden rounded-2xl border border-marea-border bg-marea-paper transition-all duration-300 hover:-translate-y-1 hover:border-marea-action/40 hover:shadow-[0_10px_30px_rgba(11,26,48,0.08)]">
                {post.featuredImage && (
                  <div className="relative aspect-video overflow-hidden">
                    <Image src={post.featuredImage} alt={post.title} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
                  </div>
                )}
                <div className="p-5">
                  <div className="mb-2 flex items-center gap-2">
                    {post.category && (
                      <span className="rounded-full bg-marea-action/10 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-marea-action">
                        {post.category}
                      </span>
                    )}
                    <span className="text-xs text-marea-muted">{formatDate(post.publishedAt)}</span>
                  </div>
                  <h3 className="line-clamp-2 font-bold text-marea-ink transition-colors group-hover:text-marea-action">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="mt-2 line-clamp-2 text-sm text-marea-muted">{post.excerpt}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>

      {/* Sticky mobile CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden">
        <MobileCtaButton
          href={affiliateUrl}
          storeName={storeLabel}
          price={formatPrice(deal.salePrice)}
          dealId={deal.id}
          category={deal.category}
          discountPercent={deal.discountPercent}
        />
      </div>
    </>
  )
}
