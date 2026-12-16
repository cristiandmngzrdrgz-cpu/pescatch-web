import { getDealsPaginated, getBrands } from '@/data/queries'
import { ProductCard } from '@/components/deals/product-card'
import { SearchPagination } from '@/components/search/search-pagination'
import { groupDealsByProduct } from '@/lib/group-deals'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'
import { Fish } from 'lucide-react'
import type { Metadata } from 'next'
import type { DealFilters } from '@/types'
import { generateBreadcrumbSchema, generateCollectionPageSchema, buildMetadata, BASE_URL, JsonLd } from '@/lib/seo/schemas'

export const revalidate = 120

const PAGE_SIZE = 12

function formatBrand(slug: string): string {
  return slug
    .split(/[-_]/)
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const brands = await getBrands()
  const match = brands.find(b => b.brand.toLowerCase() === formatBrand(slug).toLowerCase())
  const brand = match?.brand || formatBrand(slug)

  const canonicalUrl = `${BASE_URL}/marca/${slug}`

  return buildMetadata(
    {
      title: `${brand} — Chollos y Ofertas de ${brand} | PesCatch`,
      description: `Encuentra los mejores chollos de ${brand} en pesca.${match ? ` ${match.count} ofertas en Amazon y AliExpress.` : ''}`,
      openGraph: {
        title: `${brand} — Chollos de ${brand} en PesCatch`,
        description: `Los mejores chollos de ${brand} en material de pesca al mejor precio.`,
        type: 'website',
        url: canonicalUrl,
      },
      twitter: {
        card: 'summary_large_image',
        title: `${brand} — Chollos | PesCatch`,
        description: `Encuentra chollos de ${brand} en pesca.`,
      },
    },
    canonicalUrl,
  )
}

export default async function BrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>
  searchParams: Promise<{ page?: string }>
}) {
  const { slug } = await params
  const sp = await searchParams
  const brands = await getBrands()
  const match = brands.find(b => b.brand.toLowerCase() === formatBrand(slug).toLowerCase())
  const brand = match?.brand || formatBrand(slug)

  if (!match) notFound()

  const page = Math.max(1, Number(sp.page) || 1)

  const filters: DealFilters = { brand }
  const { items: deals, total, totalPages } = await getDealsPaginated(filters, page, PAGE_SIZE)

  const breadcrumbs = generateBreadcrumbSchema([
    { name: 'Inicio', url: '/' },
    { name: 'Marcas', url: '/marcas' },
    { name: brand, url: `${BASE_URL}/marca/${slug}` },
  ])

  const collectionSchema = generateCollectionPageSchema({
    title: `${brand} — Chollos y Ofertas`,
    description: `Los mejores chollos de ${brand} en pesca.`,
    url: `${BASE_URL}/marca/${slug}`,
    itemCount: deals.length,
    items: deals.map(d => ({ name: d.title, url: `${BASE_URL}/deals/${d.slug}` })),
  })

  return (
    <>
      <JsonLd data={[collectionSchema, breadcrumbs]} />
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-6 flex items-center gap-2 text-sm text-marea-muted" aria-label="Ruta de navegación">
        <Link href="/" className="transition-colors hover:text-marea-action">Inicio</Link>
        <span className="text-marea-border">/</span>
        <Link href="/marcas" className="transition-colors hover:text-marea-action">Marcas</Link>
        <span className="text-marea-border">/</span>
        <span className="text-marea-ink">{brand}</span>
      </nav>

      <div className="mb-8">
        <h1 className="mb-2 font-display text-3xl font-bold tracking-tight text-marea-ink">{brand}</h1>
        <p className="text-marea-muted">
          {total} {total === 1 ? 'chollo disponible' : 'chollos disponibles'} de {brand}
          {match && <> &middot; Hasta -{match.maxDiscount}% &middot; Desde {match.minPrice.toFixed(0)}€</>}
          {totalPages > 1 && <span> &middot; Página {page} de {totalPages}</span>}
        </p>
      </div>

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
              basePath={`/marca/${slug}`}
            />
          </Suspense>
        </>
      ) : (
        <div className="rounded-2xl border border-marea-border bg-marea-paper py-16 text-center transition-all duration-200">
          <Fish className="mx-auto mb-3 h-10 w-10 text-marea-muted/50" />
          <p className="mb-3 text-marea-muted">No hay chollos de {brand} actualmente.</p>
          <Link href="/marcas" className="font-semibold text-marea-action transition-colors hover:underline">Ver todas las marcas</Link>
        </div>
      )}
    </div>
    </>
  )
}
