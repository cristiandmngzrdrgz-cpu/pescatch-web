import { getDealsPaginated, getDealCountsByStore } from '@/data/queries'
import { getPostsByCategory } from '@/data/blog-queries'
import { ProductCard } from '@/components/deals/product-card'
import { SearchPagination } from '@/components/search/search-pagination'
import { PriceRangeSlider } from '@/components/search/price-range-slider'
import { FilterDrawer } from '@/components/search/filter-drawer'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { groupDealsByProduct } from '@/lib/group-deals'
import { getCategorySeo, BLOG_CATEGORY_BY_SLUG } from '@/lib/seo/category-content'
import { CATEGORIES } from '@/types'
import type { DealFilters } from '@/types'
import Link from 'next/link'
import { Suspense } from 'react'
import { Fish, ArrowUpDown, Store, Tag, X, ChevronDown } from 'lucide-react'
import type { Metadata } from 'next'
import {
  generateBreadcrumbSchema,
  generateCollectionPageSchema,
  generateFAQSchema,
  buildMetadata,
  BASE_URL,
  JsonLd,
} from '@/lib/seo/schemas'

export const dynamic = 'force-dynamic'

const PAGE_SIZE = 12

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const category = CATEGORIES.find(c => c.slug === slug)
  if (!category) return { title: 'Categoría no encontrada | PesCatch' }

  const canonicalUrl = `${BASE_URL}/categories/${slug}`
  const seo = getCategorySeo(slug)

  return buildMetadata(
    {
      title: `${category.name} — Chollos y Ofertas | PesCatch`,
      description: seo?.intro || category.description || `Las mejores ofertas en ${category.name.toLowerCase()} de pesca. Encuentra chollos en Amazon y AliExpress.`,
      openGraph: {
        title: `${category.name} — Chollos de ${category.name} | PesCatch`,
        description: seo?.intro || category.description || `Encuentra los mejores chollos en ${category.name.toLowerCase()} de pesca.`,
        type: 'website',
        url: canonicalUrl,
      },
      twitter: {
        card: 'summary_large_image',
        title: `${category.name} — Chollos | PesCatch`,
        description: seo?.intro || category.description || `Los mejores chollos en ${category.name.toLowerCase()} al mejor precio.`,
      },
    },
    canonicalUrl,
  )
}

const SORT_OPTIONS = [
  { value: 'newest', label: 'Más recientes' },
  { value: 'discount', label: 'Mayor descuento' },
  { value: 'price_asc', label: 'Menor precio' },
  { value: 'price_desc', label: 'Mayor precio' },
  { value: 'popular', label: 'Más populares' },
] as const

const DISCOUNT_OPTIONS = [
  { value: '', label: 'Cualquier descuento' },
  { value: '10', label: 'Desde 10%' },
  { value: '20', label: 'Desde 20%' },
  { value: '30', label: 'Desde 30%' },
  { value: '50', label: 'Desde 50%' },
] as const

const STORE_OPTIONS = [
  { value: '', label: 'Todas las tiendas' },
  { value: 'amazon', label: 'Amazon' },
  { value: 'aliexpress', label: 'AliExpress' },
] as const

function buildFilterUrl(base: string, key: string, value: string, current: Record<string, string>): string {
  const params = new URLSearchParams(current)
  if (value) {
    params.set(key, value)
  } else {
    params.delete(key)
  }
  // Resetear página al cambiar filtros para evitar páginas vacías
  params.delete('page')
  const qs = params.toString()
  return qs ? `${base}?${qs}` : base
}

function Pill({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link href={href}
      className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all duration-200 ${
        active
          ? 'bg-marea-action font-semibold text-white'
          : 'border border-marea-border bg-marea-paper text-marea-muted hover:border-marea-action/50 hover:text-marea-action'
      }`}>
      {children}
    </Link>
  )
}

function ActiveChip({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-full border border-marea-action/25 bg-marea-action/10 px-3 py-1.5 text-xs font-medium text-marea-action transition-colors hover:bg-marea-action/15"
    >
      {label}
      <X className="h-3 w-3" />
    </Link>
  )
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ sortBy?: string; store?: string; minDiscount?: string; minPrice?: string; maxPrice?: string; page?: string }>
}) {
  const { slug } = await params
  const sp = await searchParams
  const category = CATEGORIES.find(c => c.slug === slug)

  if (!category) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-marea-action/10">
          <Fish className="h-8 w-8 text-marea-action" />
        </div>
        <h1 className="mb-2 font-display text-2xl font-bold text-marea-ink">Categoría no encontrada</h1>
        <Link href="/categories" className="font-semibold text-marea-action transition-colors hover:underline">Ver todas las categorías</Link>
      </div>
    )
  }

  const currentParams: Record<string, string> = {}
  if (sp.sortBy) currentParams.sortBy = sp.sortBy
  if (sp.store) currentParams.store = sp.store
  if (sp.minDiscount) currentParams.minDiscount = sp.minDiscount
  if (sp.minPrice) currentParams.minPrice = sp.minPrice
  if (sp.maxPrice) currentParams.maxPrice = sp.maxPrice

  const page = Math.max(1, Number(sp.page) || 1)

  const filters: DealFilters = { category: category.slug }
  if (sp.sortBy && SORT_OPTIONS.some(o => o.value === sp.sortBy)) {
    filters.sortBy = sp.sortBy as DealFilters['sortBy']
  }
  if (sp.store) filters.store = sp.store
  if (sp.minDiscount) filters.minDiscount = parseInt(sp.minDiscount, 10)
  if (sp.minPrice) filters.minPrice = parseInt(sp.minPrice, 10)
  if (sp.maxPrice) filters.maxPrice = parseInt(sp.maxPrice, 10)

  const [{ items: deals, total, totalPages }, storeCounts, seo, categoryPosts] = await Promise.all([
    getDealsPaginated(filters, page, PAGE_SIZE),
    getDealCountsByStore(category.slug),
    Promise.resolve(getCategorySeo(slug)),
    Promise.resolve(BLOG_CATEGORY_BY_SLUG[slug]).then(name => name ? getPostsByCategory(name, 3) : []),
  ])

  const baseUrl = `/categories/${slug}`
  const breadcrumbs = generateBreadcrumbSchema([
    { name: 'Inicio', url: '/' },
    { name: 'Categorías', url: '/categories' },
    { name: category.name, url: `${BASE_URL}${baseUrl}` },
  ])

  const collectionSchema = generateCollectionPageSchema({
    title: `${category.name} — Chollos y Ofertas`,
    description: seo?.intro || category.description || `Las mejores ofertas en ${category.name.toLowerCase()} de pesca.`,
    url: `${BASE_URL}${baseUrl}`,
    itemCount: deals.length,
    items: deals.map(d => ({ name: d.title, url: `${BASE_URL}/deals/${d.slug}` })),
  })

  const faqSchema = seo && seo.faq.length > 0 ? generateFAQSchema(seo.faq) : null

  const activeSort = sp.sortBy || 'newest'
  const activeFilters = [
    sp.store && STORE_OPTIONS.find(o => o.value === sp.store),
    sp.minDiscount,
    sp.minPrice,
    sp.maxPrice,
  ].filter(Boolean).length

  const clearFiltersUrl = buildFilterUrl(baseUrl, '', '', {})

  return (
    <>
      <JsonLd data={faqSchema ? [collectionSchema, breadcrumbs, faqSchema] : [collectionSchema, breadcrumbs]} />
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <Breadcrumb items={[
          { label: 'Inicio', href: '/' },
          { label: 'Categorías', href: '/categories' },
          { label: category.name },
        ]} />
        <h1 className="mb-2 font-display text-3xl font-bold tracking-tight text-marea-ink">{category.name}</h1>
        <p className="text-marea-muted">{category.description} &middot; {total} {total === 1 ? 'chollo disponible' : 'chollos disponibles'}{totalPages > 1 && <span> · Página {page} de {totalPages}</span>}</p>
      </div>

      {/* Subcategorías */}
      {category.subcategories.length > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2 border-b border-marea-border pb-6">
          <span className="mr-1 text-sm text-marea-muted">Subcategorías:</span>
          <Link href={buildFilterUrl(baseUrl, '', '', currentParams)}
            className="rounded-full bg-marea-action px-3.5 py-1.5 text-xs font-semibold text-white transition-all duration-200">
            Todo
          </Link>
          {category.subcategories.map((sub) => (
            <Link key={sub.id} href={`/categories/${category.slug}/${sub.slug}`}
              className="rounded-full border border-marea-border bg-marea-paper px-3.5 py-1.5 text-xs font-medium text-marea-muted transition-all duration-200 hover:border-marea-action/50 hover:text-marea-action">
              {sub.name}
            </Link>
          ))}
        </div>
      )}

      {/* Filtros */}
      <FilterDrawer activeCount={activeFilters}>
        <div className="mb-6 rounded-2xl border border-marea-border bg-marea-paper p-5">
          <div className="flex flex-wrap items-center gap-4">
            {/* Sort */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-3.5 w-3.5 text-marea-muted" />
              <span className="mr-1 text-xs text-marea-muted">Ordenar:</span>
              <div className="flex flex-wrap gap-1.5">
                {SORT_OPTIONS.map(opt => (
                  <Pill key={opt.value}
                    href={buildFilterUrl(baseUrl, 'sortBy', opt.value, currentParams)}
                    active={activeSort === opt.value}>
                    {opt.label}
                  </Pill>
                ))}
              </div>
            </div>

            {/* Store */}
            <div className="flex items-center gap-2">
              <Store className="h-3.5 w-3.5 text-marea-muted" />
              <span className="mr-1 text-xs text-marea-muted">Tienda:</span>
              <div className="flex flex-wrap gap-1.5">
                {STORE_OPTIONS.map(opt => {
                  const count = opt.value ? (storeCounts[opt.value] || 0) : total
                  return (
                    <Pill key={opt.value}
                      href={buildFilterUrl(baseUrl, 'store', opt.value, currentParams)}
                      active={(sp.store || '') === opt.value}>
                      {opt.label}
                      {count > 0 && <span className="ml-1 opacity-60">({count})</span>}
                    </Pill>
                  )
                })}
              </div>
            </div>

            {/* Discount */}
            <div className="flex items-center gap-2">
              <Tag className="h-3.5 w-3.5 text-marea-muted" />
              <span className="mr-1 text-xs text-marea-muted">Descuento:</span>
              <div className="flex flex-wrap gap-1.5">
                {DISCOUNT_OPTIONS.map(opt => (
                  <Pill key={opt.value}
                    href={buildFilterUrl(baseUrl, 'minDiscount', opt.value, currentParams)}
                    active={(sp.minDiscount || '') === opt.value}>
                    {opt.label}
                  </Pill>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="flex items-center gap-2">
              <span className="mr-1 text-xs text-marea-muted">Precio:</span>
              <Suspense fallback={<div className="h-5 w-full max-w-xs" />}>
                <PriceRangeSlider min={0} max={500} step={5} basePath={baseUrl} />
              </Suspense>
            </div>
          </div>
        </div>
      </FilterDrawer>

      {/* Filtros activos */}
      {activeFilters > 0 && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {sp.store && <ActiveChip label={STORE_OPTIONS.find(o => o.value === sp.store)?.label || sp.store} href={buildFilterUrl(baseUrl, 'store', '', currentParams)} />}
          {sp.minDiscount && <ActiveChip label={`Desde ${sp.minDiscount}%`} href={buildFilterUrl(baseUrl, 'minDiscount', '', currentParams)} />}
          {sp.minPrice && <ActiveChip label={`Desde ${sp.minPrice}€`} href={buildFilterUrl(baseUrl, 'minPrice', '', currentParams)} />}
          {sp.maxPrice && <ActiveChip label={`Hasta ${sp.maxPrice}€`} href={buildFilterUrl(baseUrl, 'maxPrice', '', currentParams)} />}
          <Link href={clearFiltersUrl} className="px-3 py-1.5 text-xs font-medium text-marea-muted hover:text-marea-action hover:underline">
            Limpiar filtros
          </Link>
        </div>
      )}

      {deals.length > 0 ? (
        <>
          <div className="grid grid-cols-1 gap-4">
            {groupDealsByProduct(deals).map((group) => (
              <ProductCard key={group.productId || group.slug} group={group} />
            ))}
          </div>
          <Suspense>
            <SearchPagination
              currentPage={page}
              totalPages={totalPages}
              total={total}
              pageSize={PAGE_SIZE}
              basePath={baseUrl}
            />
          </Suspense>
        </>
      ) : (
        <div className="rounded-2xl border border-marea-border bg-marea-paper py-16 text-center transition-all duration-200">
          <Fish className="mx-auto mb-3 h-10 w-10 text-marea-muted/50" />
          <p className="mb-3 text-marea-muted">No hay chollos que coincidan con los filtros seleccionados.</p>
          <Link href={clearFiltersUrl} className="font-semibold text-marea-action transition-colors hover:underline">Limpiar filtros</Link>

          <div className="mt-8 border-t border-marea-border pt-8">
            <p className="mb-4 text-sm text-marea-muted">Explora otras categorías</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {CATEGORIES.filter(c => c.slug !== slug).slice(0, 4).map((cat) => (
                <Link key={cat.id} href={`/categories/${cat.slug}`}
                  className="rounded-full border border-marea-border bg-marea-paper px-3.5 py-1.5 text-xs font-semibold text-marea-muted transition-all duration-200 hover:border-marea-action/50 hover:text-marea-action">
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Bloque SEO: intro + FAQ */}
      {seo && (
        <section className="mt-12 border-t border-marea-border pt-8">
          <div className="max-w-3xl">
            <p className="text-sm leading-relaxed text-marea-muted">{seo.intro}</p>
          </div>

          {seo.faq.length > 0 && (
            <div className="mt-8 grid max-w-3xl gap-3">
              {seo.faq.map((item) => (
                <details key={item.question}
                  className="group rounded-xl border border-marea-border bg-marea-paper px-5 py-4 transition-all duration-200">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-marea-ink">
                    {item.question}
                    <ChevronDown className="h-4 w-4 flex-shrink-0 text-marea-action transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-marea-muted">{item.answer}</p>
                </details>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Posts del blog de la categoría */}
      {categoryPosts.length > 0 && (
        <section className="mt-12 border-t border-marea-border pt-8">
          <h2 className="mb-4 font-display text-xl font-bold text-marea-ink">
            Guías de {category.name.toLowerCase()}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categoryPosts.map((post) => (
              <Link key={post.id} href={`/blog/${post.slug}`}
                className="rounded-xl border border-marea-border bg-marea-paper p-5 transition-all duration-200 hover:border-marea-action/40 hover:shadow-[0_8px_24px_rgba(11,26,48,0.06)]">
                <p className="text-sm font-semibold leading-snug text-marea-ink">{post.title}</p>
                <p className="mt-2 line-clamp-3 text-xs text-marea-muted">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
    </>
  )
}
