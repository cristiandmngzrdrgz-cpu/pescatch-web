import { getHomepageHighlights, getDealCountsByCategory, getDealsPaginated } from '@/data/queries'
import { getPosts } from '@/data/blog-queries'
import { ProductCard } from '@/components/deals/product-card'
import { AdBanner } from '@/components/ads/AdBanner'
import { groupDealsByProduct } from '@/lib/group-deals'
import { formatPrice } from '@/lib/utils'
import Image from 'next/image'
import { Fish, ArrowRight, Clock, Star, Shield, BadgeCheck, ChevronRight, Anchor, Wind, Target, Backpack, Shirt, Ship, Tag, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import { CATEGORIES } from '@/types'
import type { BlogPost } from '@/types'
import type { Metadata } from 'next'
import { buildMetadata, BASE_URL, generateCollectionPageSchema, JsonLd } from '@/lib/seo/schemas'

// Revalidar cada 5 minutos — equilibrio entre frescura y rendimiento/SEO
export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata(
    {
      title: 'PesCatch - Chollos de Material de Pesca',
      description: 'Los mejores chollos y ofertas de material de pesca en España. Carretes, cañas, señuelos y accesorios al mejor precio en Amazon y AliExpress. Guías y comparativas escritas por pescadores.',
      openGraph: {
        title: 'PesCatch - Chollos de Material de Pesca',
        description: 'Los mejores chollos y ofertas de material de pesca en España. Ahorra hasta un 50%.',
        type: 'website',
        url: BASE_URL,
      },
    },
    BASE_URL,
  )
}

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  carretes: Anchor,
  canas: Wind,
  senuelos: Target,
  accesorios: Backpack,
  ropa: Shirt,
  nautica: Ship,
}

const categoryImages: Record<string, string> = {
  carretes: '/images/cat-carretes.jpg',
  canas: '/images/cat-canas.jpg',
  senuelos: '/images/cat-senuelos.jpg',
  accesorios: '/images/cat-accesorios.jpg',
  ropa: '/images/cat-ropa.jpg',
  nautica: '/images/cat-nautica.jpg',
}

/** Cabecera de sección con la regla de medir del lenguaje «Marea». */
function SectionHeading({
  label,
  title,
  description,
  action,
}: {
  label: string
  title: string
  description: string
  action?: { href: string; text: string }
}) {
  return (
    <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <div className="flex items-end gap-3">
          <span className="font-display text-xs font-semibold uppercase tracking-[0.14em] text-marea-muted">
            {label}
          </span>
          <span
            aria-hidden
            className="mb-1 h-2.5 flex-1 border-t border-[#C9C2B2]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(90deg, #C9C2B2 0 1px, transparent 1px 14px)',
              backgroundSize: '100% 5px',
              backgroundRepeat: 'no-repeat',
            }}
          />
        </div>
        <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-marea-ink md:text-[30px]">
          {title}
        </h2>
        <p className="mt-1 text-[15px] leading-relaxed text-marea-muted">{description}</p>
      </div>
      {action && (
        <Link href={action.href} className="inline-flex items-center gap-1 text-sm font-semibold text-marea-action transition-all hover:gap-2">
          {action.text} <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  )
}

export default async function HomePage() {
  const [featured, latestResult, topDiscountsResult, posts] = await Promise.all([
    getHomepageHighlights(4),
    getDealsPaginated({ sortBy: 'newest' }, 1, 20),
    getDealsPaginated({ sortBy: 'discount' }, 1, 12),
    getPosts(4),
  ])
  const latest = latestResult.items
  const topDiscounts = topDiscountsResult.items
  const totalDeals = latestResult.total
  const categoryDealCounts = new Map(Object.entries(await getDealCountsByCategory()))

  const groupedFeatured = groupDealsByProduct(featured)
  const groupedLatest = groupDealsByProduct(latest).sort((a, b) => {
    const aDate = Math.max(...a.deals.map(d => new Date(d.publishedAt).getTime()))
    const bDate = Math.max(...b.deals.map(d => new Date(d.publishedAt).getTime()))
    return bDate - aDate
  })
  const groupedTopDiscounts = groupDealsByProduct(topDiscounts)
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, 4)

  const itemListSchema = generateCollectionPageSchema({
    title: 'Chollos de material de pesca - PesCatch',
    description: 'Los mejores chollos y ofertas de material de pesca destacados en PesCatch',
    url: BASE_URL,
    itemCount: Math.min(featured.length, 20),
    items: featured.slice(0, 20).map(d => ({
      name: d.title,
      url: `${BASE_URL}/deals/${d.slug}`,
    })),
  })

  return (
    <>
      <JsonLd data={[itemListSchema]} />
      <div className="bg-marea-bone">
        {/* HERO — compacto: promesa y buscador, el catálogo se ve antes */}
        <section className="relative overflow-hidden bg-marea-navy">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(135deg, #F4F1E9 0 1px, transparent 1px 9px)',
            }}
          />
          <div className="relative mx-auto max-w-3xl px-4 py-14 md:py-16">
            <p className="font-display text-xs font-semibold uppercase tracking-[0.16em] text-[#F0A202]">
              Amazon y AliExpress · España
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.125rem,5vw,3.5rem)] font-bold leading-[1.02] tracking-tight text-marea-bone">
              El chollo se mide.
              <br />
              <span className="text-[#F0A202]">No se inventa.</span>
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-marea-bone/75">
              {totalDeals} ofertas con el precio contrastado en la ficha de la tienda. Si no hay
              descuento real, lo ponemos: precio de ficha y cero teatro.
            </p>

            <form action="/search" className="mt-6 flex max-w-xl gap-2">
              <input
                type="search"
                name="q"
                placeholder="Busca carrete, caña, señuelo…"
                aria-label="Buscar chollos"
                className="h-12 flex-1 rounded-[10px] border border-marea-bone/25 bg-marea-paper px-3.5 text-[15px] text-marea-ink placeholder:text-marea-muted focus:outline-none focus:ring-2 focus:ring-marea-action"
              />
              <button
                type="submit"
                className="h-12 rounded-[10px] bg-marea-action px-5 text-[15px] font-semibold text-white transition-colors hover:bg-[#0B5E75]"
              >
                Buscar
              </button>
            </form>

            <div className="mt-4 flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categories/${cat.slug}`}
                  className="rounded-full border border-marea-bone/20 px-3 py-1 text-[12.5px] font-medium text-marea-bone/85 transition-colors hover:border-marea-bone/45 hover:text-marea-bone"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Trust bar — datos verificables, no métricas de vanidad */}
        <section className="border-b border-marea-border bg-marea-bone py-3.5">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 text-sm text-marea-muted">
            <span className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-marea-action" />
              Precios contrastados con la ficha de la tienda
            </span>
            <span aria-hidden className="hidden h-5 w-px bg-marea-border sm:block" />
            <span className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-marea-discount" />
              Sin tachados inflados: si no hay descuento real, lo decimos
            </span>
            <span aria-hidden className="hidden h-5 w-px bg-marea-border sm:block" />
            <span className="flex items-center gap-2">
              <BadgeCheck className="h-4 w-4 text-marea-success" />
              {totalDeals} chollos activos
            </span>
          </div>
        </section>

        {/* BLOG — Featured posts */}
        {posts.length > 0 && (
          <section className="bg-marea-bone py-16 md:py-20">
            <div className="mx-auto max-w-7xl px-4">
              <SectionHeading
                label="Guías"
                title="Guías y comparativas"
                description="Análisis honestos escritos por pescadores para ayudarte a elegir."
                action={{ href: '/blog', text: 'Ver todos los artículos' }}
              />
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {posts.map((post: BlogPost) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-marea-border bg-marea-paper transition-all duration-300 hover:-translate-y-1 hover:border-marea-action/40 hover:shadow-[0_10px_30px_rgba(11,26,48,0.08)]"
                  >
                    <div className="relative h-[190px] bg-marea-img-bg">
                      {post.featuredImage ? (
                        <Image
                          src={post.featuredImage}
                          alt=""
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <Fish className="absolute bottom-4 right-4 h-24 w-24 text-marea-border" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <span className="w-fit rounded-full bg-marea-action/10 px-2.5 py-0.5 font-display text-[0.62rem] font-semibold uppercase tracking-[0.08em] text-marea-action">
                        {post.category || 'Artículo'}
                      </span>
                      <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-marea-ink transition-colors group-hover:text-marea-action">
                        {post.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-marea-muted">
                        {post.excerpt}
                      </p>
                      <div className="mt-4 flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 text-marea-muted">
                          <Clock className="h-3 w-3" />
                          {new Date(post.publishedAt).toLocaleDateString('es-ES', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </span>
                        <span className="flex items-center gap-1.5 font-semibold text-marea-action transition-all group-hover:gap-2.5">
                          Leer <ArrowRight className="h-3 w-3" />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Featured Deals */}
        {groupedFeatured.length > 0 && (
          <section className="bg-marea-paper py-16 md:py-20">
            <div className="mx-auto max-w-7xl px-4">
              <SectionHeading
                label="Destacados"
                title="Chollos destacados"
                description="Las mejores ofertas seleccionadas por nuestro equipo."
                action={{ href: '/top-chollos', text: 'Ver los mejores' }}
              />
              <div className="grid grid-cols-1 gap-4">
                {groupedFeatured.map((group) => (
                  <ProductCard key={group.productId || group.slug} group={group} variant="light" />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Top discounts — ahorro real para el usuario */}
        {groupedTopDiscounts.length > 0 && (
          <section className="border-y border-marea-border bg-marea-bone py-16 md:py-20">
            <div className="mx-auto max-w-7xl px-4">
              <SectionHeading
                label="Ahorro real"
                title="Chollos con mayor descuento"
                description="Descuentos reales sobre el precio original, con precio y stock verificados."
                action={{ href: '/search?sortBy=discount', text: 'Ver todos con descuento' }}
              />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {groupedTopDiscounts.map((group) => (
                  <Link
                    key={group.productId || group.slug}
                    href={`/deals/${group.slug}`}
                    className="flex flex-col rounded-2xl border border-marea-border bg-marea-paper p-5 transition-all duration-300 hover:-translate-y-1 hover:border-marea-action/40 hover:shadow-[0_10px_30px_rgba(11,26,48,0.08)]"
                  >
                    <span
                      className="mb-3 w-fit rounded-full px-2.5 py-1 font-display text-xs font-bold"
                      style={
                        group.discountPercent > 0
                          ? { background: 'rgba(217,72,15,0.10)', color: '#D9480F', border: '1px solid rgba(217,72,15,0.25)' }
                          : { background: '#F4F1E9', color: '#5B6B7C', border: '1px solid #E3DED2' }
                      }
                    >
                      {group.discountPercent > 0 ? `−${group.discountPercent}%` : 'Precio'} · {formatPrice(group.bestPrice)}
                    </span>
                    <h3 className="line-clamp-2 flex-1 text-sm font-semibold leading-snug text-marea-ink">
                      {group.title}
                    </h3>
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-marea-muted">
                      <TrendingUp className="h-3 w-3 text-marea-action" />
                      {group.storeCount === 1 ? group.bestStore : `${group.bestStore} · ${group.storeCount} tiendas`}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Ad: Home - entre Destacados y Categorias (no intrusivo, horizontal).
            Solo se renderiza cuando hay slot configurado (post-aprobación AdSense). */}
        {process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME ? (
          <section className="bg-marea-bone py-6">
            <div className="mx-auto max-w-7xl px-4">
              <AdBanner slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME} format="horizontal" className="mx-auto max-w-4xl" />
            </div>
          </section>
        ) : null}

        {/* Categories */}
        <section className="bg-marea-paper py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4">
            <SectionHeading
              label="Explora"
              title="Categorías"
              description="Explora los chollos por tipo de material de pesca."
              action={{ href: '/categories', text: 'Ver todas' }}
            />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORIES.map((cat) => {
                const dealCount = categoryDealCounts.get(cat.slug) || 0
                const Icon = categoryIcons[cat.slug] || Fish
                const bg = categoryImages[cat.slug]
                return (
                  <Link
                    key={cat.id}
                    href={`/categories/${cat.slug}`}
                    className="group overflow-hidden rounded-2xl border border-marea-border bg-marea-paper transition-all duration-300 hover:-translate-y-1 hover:border-marea-action/40 hover:shadow-[0_10px_30px_rgba(11,26,48,0.08)]"
                  >
                    <div className="relative h-36 bg-marea-img-bg">
                      {bg && (
                        <Image
                          src={bg}
                          alt=""
                          fill
                          sizes="(max-width: 640px) 100vw, 33vw"
                          className="object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                        />
                      )}
                      <span className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-xl border border-marea-border bg-marea-paper/95 text-marea-action backdrop-blur">
                        <Icon className="h-5 w-5" />
                      </span>
                      {dealCount > 0 && (
                        <span className="absolute right-4 top-4 rounded-full bg-marea-paper/95 px-2.5 py-1 font-display text-[0.68rem] font-bold text-marea-ink backdrop-blur">
                          {dealCount} {dealCount === 1 ? 'chollo' : 'chollos'}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between p-5">
                      <h3 className="font-display text-xl font-bold text-marea-ink">{cat.name}</h3>
                      <span className="flex items-center gap-1 text-sm font-semibold text-marea-action transition-all group-hover:gap-2">
                        Ver chollos <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>

        {/* Popular Brands */}
        <section className="bg-marea-bone py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4">
            <SectionHeading
              label="Marcas"
              title="Chollos por marca"
              description="Explora las mejores ofertas de las marcas más populares."
              action={{ href: '/marcas', text: 'Ver todas las marcas' }}
            />
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7">
              {['shimano', 'daiwa', 'abu-garcia', 'mitchell', 'penn', 'okuma', 'rapala', 'caperlan', 'yo-zuri', 'berkley'].map((brand) => (
                <Link
                  key={brand}
                  href={`/marca/${brand}`}
                  className="rounded-2xl border border-marea-border bg-marea-paper p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-marea-action/40"
                >
                  <span className="text-sm font-semibold text-marea-ink transition-colors group-hover:text-marea-action">
                    {brand.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Latest Deals */}
        <section className="bg-marea-paper py-16 md:py-20">
          <div className="mx-auto max-w-7xl px-4">
            <SectionHeading
              label="Nuevos"
              title="Últimos chollos"
              description="Las ofertas más recientes añadidas a PesCatch."
              action={{ href: '/search', text: 'Ver todo el catálogo' }}
            />
            <div className="grid grid-cols-1 gap-4">
              {groupedLatest.slice(0, 4).map((group) => (
                <ProductCard key={group.productId || group.slug} group={group} variant="light" />
              ))}
            </div>
          </div>
        </section>

        {/* CTA: Newsletter + Telegram */}
        <section className="relative overflow-hidden bg-marea-navy py-16 md:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-[0.05]"
            style={{
              backgroundImage:
                'repeating-linear-gradient(135deg, #F4F1E9 0 1px, transparent 1px 9px)',
            }}
          />
          <div className="relative mx-auto max-w-3xl px-4 text-center">
            <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-marea-bone/20 bg-marea-bone/5">
              <Star className="h-5 w-5 text-[#F0A202]" />
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-marea-bone md:text-3xl">
              No te pierdas ningún chollo
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-marea-bone/75">
              Recibe los mejores descuentos directamente en tu email o en Telegram. Un email a la
              semana, sin ruido.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/#newsletter"
                className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-marea-action px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B5E75]"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>
                Suscribirme al newsletter
              </Link>
              <a
                href="https://t.me/pescatch"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-marea-bone/25 px-6 py-3 text-sm font-semibold text-marea-bone transition-colors hover:border-marea-bone/50 hover:bg-marea-bone/5"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" /></svg>
                Síguenos en Telegram
              </a>
            </div>
          </div>
        </section>
      </div>
    </>
  )
}
