import { getDb } from '@/lib/db'
import { seedDatabase } from '@/lib/seed'
import { DISABLED_STORES } from '@/data/queries'
import Link from 'next/link'
import { Fish } from 'lucide-react'
import type { Metadata } from 'next'
import { generateBreadcrumbSchema, buildMetadata, BASE_URL, JsonLd } from '@/lib/seo/schemas'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata(
    {
      title: 'Marcas de Pesca — Chollos por Marca | PesCatch',
      description: 'Explora chollos de material de pesca por marca: Shimano, Daiwa, Abu Garcia, Mitchell, Penn y más. Encuentra las mejores ofertas en España.',
      openGraph: {
        title: 'Marcas de Pesca | PesCatch',
        description: 'Explora chollos de pesca por marca: Shimano, Daiwa, Abu Garcia, Mitchell, Penn y más.',
        type: 'website',
        url: `${BASE_URL}/marcas`,
      },
    },
    `${BASE_URL}/marcas`,
  )
}

const POPULAR_BRANDS = ['Shimano', 'Daiwa', 'Abu Garcia', 'Mitchell', 'Penn', 'Caperlan', 'Shakespeare', 'Okuma', 'Rapala', 'Savage Gear']

function brandSlug(name: string): string {
  return name.toLowerCase().replace(/\s+/g, '-')
}

interface BrandRow {
  brand: string
  count: number
  min_price: number
  max_price: number
  max_discount: number
  stores: string
}

export default async function MarcasPage() {
  const db = getDb()
  await seedDatabase()

  const storePlaceholders = DISABLED_STORES.map(() => '?').join(',')
  const result = await db.execute({
    sql: `SELECT brand, COUNT(*) as count, MIN(salePrice) as min_price, MAX(salePrice) as max_price,
            MAX(discountPercent) as max_discount,
            GROUP_CONCAT(DISTINCT storeName) as stores
     FROM deals
     WHERE status = 'published' AND brand != ''
       AND (expiresAt IS NULL OR expiresAt > datetime('now'))
       AND storeId NOT IN (${storePlaceholders})
     GROUP BY LOWER(brand)
     ORDER BY count DESC, brand ASC`,
    args: DISABLED_STORES,
  })

  const brands: BrandRow[] = result.rows.map(r => ({
    brand: r.brand as string,
    count: Number(r.count),
    min_price: Number(r.min_price),
    max_price: Number(r.max_price),
    max_discount: Number(r.max_discount),
    stores: r.stores as string,
  }))

  const breadcrumbs = generateBreadcrumbSchema([
    { name: 'Inicio', url: '/' },
    { name: 'Marcas', url: '/marcas' },
  ])

  return (
    <>
      <JsonLd data={[breadcrumbs]} />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-12 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-marea-action/20 bg-marea-action/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-marea-action">
            <Fish className="h-3 w-3" />
            Marcas
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-marea-ink">Marcas de Pesca</h1>
          <p className="mt-2 text-lg text-marea-muted">Explora chollos por marca de material de pesca</p>
        </div>

        {brands.length > 0 ? (
          <>
            {/* Populares */}
            <section className="mb-12">
              <h2 className="mb-5 font-display text-xl font-bold text-marea-ink">Marcas populares</h2>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {brands
                  .filter(b => POPULAR_BRANDS.some(p => p.toLowerCase() === b.brand.toLowerCase()))
                  .map(b => {
                    const slug = brandSlug(b.brand)
                    return (
                      <Link key={slug} href={`/marca/${slug}`}
                        className="group relative overflow-hidden rounded-2xl border border-marea-border bg-marea-paper transition-all duration-300 hover:-translate-y-1 hover:border-marea-action/40 hover:shadow-[0_10px_30px_rgba(11,26,48,0.08)]"
                        style={{ aspectRatio: '1' }}>
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                          <h3 className="mb-1 text-sm font-bold text-marea-ink transition-colors group-hover:text-marea-action">{b.brand}</h3>
                          <p className="text-xs text-marea-muted">{b.count} {b.count === 1 ? 'chollo' : 'chollos'}</p>
                          {b.max_discount > 0 && (
                            <span className="mt-2 rounded-full bg-marea-discount/10 px-2 py-0.5 text-[0.65rem] font-bold text-marea-discount">
                              Hasta -{b.max_discount}%
                            </span>
                          )}
                        </div>
                      </Link>
                    )
                  })}
              </div>
            </section>

            {/* Todas */}
            <section>
              <h2 className="mb-5 font-display text-xl font-bold text-marea-ink">Todas las marcas</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {brands.map(b => {
                  const slug = brandSlug(b.brand)
                  return (
                    <Link key={slug} href={`/marca/${slug}`}
                      className="group flex items-center justify-between rounded-xl border border-marea-border bg-marea-paper p-4 transition-all duration-200 hover:border-marea-action/40">
                      <div>
                        <span className="text-sm font-medium text-marea-ink transition-colors group-hover:text-marea-action">{b.brand}</span>
                        <div className="mt-1 flex items-center gap-3">
                          <span className="text-xs text-marea-muted">{b.count} {b.count === 1 ? 'chollo' : 'chollos'}</span>
                          <span className="text-xs text-marea-muted">Desde {b.min_price.toFixed(0)}€</span>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-marea-action opacity-0 transition-opacity group-hover:opacity-100">
                        Ver &rarr;
                      </span>
                    </Link>
                  )
                })}
              </div>
            </section>
          </>
        ) : (
          <div className="rounded-2xl border border-marea-border bg-marea-paper py-16 text-center">
            <Fish className="mx-auto mb-3 h-10 w-10 text-marea-muted/50" />
            <p className="text-marea-muted">No hay marcas con chollos disponibles actualmente.</p>
            <Link href="/" className="mt-3 inline-block font-semibold text-marea-action transition-colors hover:underline">Volver al inicio</Link>
          </div>
        )}
      </div>
    </>
  )
}
