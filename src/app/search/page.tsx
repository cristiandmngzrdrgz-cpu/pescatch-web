import { getDealsPaginated } from '@/data/queries'
import { ProductCard } from '@/components/deals/product-card'
import { SearchPagination } from '@/components/search/search-pagination'
import { PriceRangeSlider } from '@/components/search/price-range-slider'
import { FilterDrawer } from '@/components/search/filter-drawer'
import { groupDealsByProduct } from '@/lib/group-deals'
import { STORES, CATEGORIES } from '@/types'
import { Search, X } from 'lucide-react'
import Link from 'next/link'
import { Suspense } from 'react'
import type { DealFilters } from '@/types'
import type { Metadata } from 'next'
import { generateSearchResultsPageSchema, generateBreadcrumbSchema, buildMetadata, BASE_URL, JsonLd } from '@/lib/seo/schemas'

export const dynamic = 'force-dynamic'

const PAGE_SIZE = 12

const SORT_OPTIONS = [
  { value: 'newest', label: 'Mas recientes' },
  { value: 'discount', label: 'Mayor descuento' },
  { value: 'price_asc', label: 'Precio: menor a mayor' },
  { value: 'price_desc', label: 'Precio: mayor a menor' },
  { value: 'popular', label: 'Mas votados' },
] as const

const PUBLIC_SORT_VALUES = new Set<string>(SORT_OPTIONS.map((option) => option.value))

const DISCOUNT_OPTIONS = [
  { value: '10', label: '>10%' },
  { value: '30', label: '>30%' },
  { value: '50', label: '>50%' },
] as const

const STORE_LABELS: Record<string, string> = {
  amazon: 'Amazon',
  aliexpress: 'AliExpress',
  'fishing-tackle-bait': 'Fishing T&B',
  'total-fishing-tackle': 'Total Fishing',
  'pure-fishing': 'Pure Fishing',
}

function buildUrl(
  current: Record<string, string>,
  overrides: Record<string, string | undefined | null>,
): string {
  const sp = new URLSearchParams()
  for (const [key, value] of Object.entries(current)) {
    if (value) sp.set(key, value)
  }
  for (const [key, value] of Object.entries(overrides)) {
    if (value === null || value === undefined) sp.delete(key)
    else if (value) sp.set(key, value)
    else sp.delete(key)
  }
  // Resetear página al cambiar cualquier filtro
  if (!('page' in overrides)) sp.delete('page')
  const qs = sp.toString()
  return qs ? `/search?${qs}` : '/search'
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const sp = await searchParams
  const query = sp.q ? (Array.isArray(sp.q) ? sp.q[0] : sp.q) : ''

  const title = query
    ? `Resultados para "${query}" | PesCatch`
    : 'Todos los chollos | PesCatch'
  const description = query
    ? `Busca y compara ofertas de material de pesca para "${query}" en Amazon y AliExpress.`
    : 'Todos los chollos y ofertas de material de pesca. Carretes, cañas, señuelos y accesorios al mejor precio.'
  const canonicalUrl = `${BASE_URL}/search${query ? `?q=${encodeURIComponent(query)}` : ''}`

  return buildMetadata(
    {
      title,
      description,
      openGraph: {
        title,
        description,
        type: 'website',
        url: canonicalUrl,
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
      },
      robots: {
        index: true,
        follow: true,
      },
    },
    canonicalUrl,
  )
}

function Chip({ label, href }: { label: string; href: string }) {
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

const pillClass = (active: boolean) =>
  `rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${
    active
      ? 'bg-marea-action text-white'
      : 'border border-marea-border bg-marea-paper text-marea-muted hover:border-marea-action/50 hover:text-marea-action'
  }`

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams

  const getParam = (key: string): string => {
    const v = sp[key]
    if (!v) return ''
    return Array.isArray(v) ? v[0] : v
  }

  const query = getParam('q')
  const categoryFilter = getParam('category')
  const storeFilter = getParam('store')
  const minDiscount = getParam('minDiscount')
  const minPrice = getParam('minPrice')
  const maxPrice = getParam('maxPrice')
  const requestedSort = getParam('sortBy')
  const sortBy = PUBLIC_SORT_VALUES.has(requestedSort) ? requestedSort : 'newest'
  const page = Math.max(1, Number(getParam('page')) || 1)

  const currentParams: Record<string, string> = {
    q: query,
    category: categoryFilter,
    store: storeFilter,
    minDiscount,
    minPrice,
    maxPrice,
    sortBy,
  }

  const filters: DealFilters = {
    search: query || undefined,
    category: categoryFilter || undefined,
    store: storeFilter || undefined,
    minDiscount: minDiscount ? Number(minDiscount) : undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    sortBy: sortBy as DealFilters['sortBy'],
  }

  const { items: deals, total, totalPages } = await getDealsPaginated(filters, page, PAGE_SIZE)

  const categoryName = categoryFilter ? CATEGORIES.find(c => c.slug === categoryFilter)?.name : null
  const storeName = storeFilter ? STORE_LABELS[storeFilter] || storeFilter : null

  const hasActiveFilters = Boolean(query || categoryFilter || storeFilter || minDiscount || minPrice || maxPrice)

  const breadcrumbs = generateBreadcrumbSchema([
    { name: 'Inicio', url: '/' },
    { name: 'Buscar', url: '/search' },
  ])

  const searchSchema = generateSearchResultsPageSchema(query, deals.length)

  return (
    <>
      <JsonLd data={[searchSchema, breadcrumbs]} />
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-6 flex items-center gap-2 text-sm text-marea-muted" aria-label="Ruta de navegación">
        <Link href="/" className="transition-colors hover:text-marea-action">Inicio</Link>
        <span className="text-marea-border">/</span>
        <span className="text-marea-ink">{query ? `Resultados para "${query}"` : 'Todos los chollos'}</span>
      </nav>

      <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-marea-ink">
            {query ? `Resultados para "${query}"` : 'Todos los chollos'}
          </h1>
          <p className="mt-1 text-sm text-marea-muted">
            {total} chollo{total !== 1 ? 's' : ''} encontrado{total !== 1 ? 's' : ''}
            {totalPages > 1 && <span> · Página {page} de {totalPages}</span>}
          </p>
        </div>
      </div>

      {/* Filter bar */}
      <FilterDrawer activeCount={[storeFilter, minDiscount, minPrice, maxPrice, categoryFilter].filter(Boolean).length}>
        <div className="mb-6 space-y-4 rounded-2xl border border-marea-border bg-marea-paper p-5">

        {/* Store filter row */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 flex-shrink-0 text-xs font-semibold uppercase tracking-wider text-marea-muted">Tienda</span>
          {STORES.map((store) => {
            const active = storeFilter === store.id
            return (
              <Link
                key={store.id}
                href={buildUrl(currentParams, { store: active ? null : store.id })}
                className={pillClass(active)}
              >
                {STORE_LABELS[store.id] || store.name}
              </Link>
            )
          })}
          {storeFilter && (
            <Link href={buildUrl(currentParams, { store: null })} className="px-2 py-1.5 text-marea-muted hover:text-marea-action" aria-label="Quitar filtro de tienda">
              <X className="inline h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {/* Discount + Sort row */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 flex-shrink-0 text-xs font-semibold uppercase tracking-wider text-marea-muted">Dto.</span>
          {DISCOUNT_OPTIONS.map((opt) => {
            const active = minDiscount === opt.value
            return (
              <Link
                key={opt.value}
                href={buildUrl(currentParams, { minDiscount: active ? null : opt.value })}
                className={pillClass(active)}
              >
                {opt.label}
              </Link>
            )
          })}
          {minDiscount && (
            <Link href={buildUrl(currentParams, { minDiscount: null })} className="px-2 py-1.5 text-marea-muted hover:text-marea-action" aria-label="Quitar filtro de descuento">
              <X className="inline h-3.5 w-3.5" />
            </Link>
          )}

          <span className="mx-2 h-5 w-px bg-marea-border" />

          <span className="mr-1 flex-shrink-0 text-xs font-semibold uppercase tracking-wider text-marea-muted">Orden</span>
          {SORT_OPTIONS.map((opt) => {
            const active = sortBy === opt.value
            return (
              <Link
                key={opt.value}
                href={buildUrl(currentParams, { sortBy: opt.value })}
                className={pillClass(active)}
              >
                {opt.label}
              </Link>
            )
          })}
        </div>

        {/* Price filter row */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 flex-shrink-0 text-xs font-semibold uppercase tracking-wider text-marea-muted">Precio</span>
          <Suspense fallback={<div className="h-5 w-full max-w-xs" />}>
            <PriceRangeSlider min={0} max={500} step={5} />
          </Suspense>
        </div>
        </div>
      </FilterDrawer>
      {hasActiveFilters && (
        <div className="mb-6 flex flex-wrap items-center gap-2">
          {query && <Chip label={`"${query}"`} href={buildUrl(currentParams, { q: null })} />}
          {categoryName && <Chip label={categoryName} href={buildUrl(currentParams, { category: null })} />}
          {storeName && <Chip label={storeName} href={buildUrl(currentParams, { store: null })} />}
          {minDiscount && <Chip label={`>${minDiscount}%`} href={buildUrl(currentParams, { minDiscount: null })} />}
          {minPrice && <Chip label={`>${minPrice}€`} href={buildUrl(currentParams, { minPrice: null })} />}
          {maxPrice && <Chip label={`<${maxPrice}€`} href={buildUrl(currentParams, { maxPrice: null })} />}
        </div>
      )}

      {/* Results */}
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
            />
          </Suspense>
        </>
      ) : (
        <div className="rounded-2xl border border-marea-border bg-marea-paper py-20 text-center">
          <Search className="mx-auto mb-4 h-12 w-12 text-marea-muted/60" />
          <p className="mb-2 text-lg text-marea-muted">No se encontraron chollos</p>
          <p className="mx-auto mb-6 max-w-md text-sm text-marea-muted">
            {hasActiveFilters
              ? 'Ningún chollo coincide con los filtros seleccionados. Prueba a ajustar los criterios.'
              : 'No hay chollos disponibles actualmente. Vuelve pronto.'}
          </p>
          {hasActiveFilters && (
            <Link href="/search" className="inline-flex items-center gap-2 text-sm font-semibold text-marea-action transition-colors hover:underline">
              Limpiar filtros &rarr;
            </Link>
          )}

          <div className="mt-8 border-t border-marea-border pt-8">
            <p className="mb-4 text-sm text-marea-muted">¿No encuentras lo que buscas?</p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {CATEGORIES.slice(0, 4).map((cat) => (
                <Link key={cat.id} href={`/search?category=${cat.slug}`}
                  className="rounded-full border border-marea-border bg-marea-paper px-3.5 py-1.5 text-xs font-semibold text-marea-muted transition-all duration-200 hover:border-marea-action/50 hover:text-marea-action">
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  )
}
