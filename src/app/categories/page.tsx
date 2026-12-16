import { getDeals } from '@/data/queries'
import { ProductCard } from '@/components/deals/product-card'
import { groupDealsByProduct } from '@/lib/group-deals'
import { CATEGORIES } from '@/types'
import Link from 'next/link'
import { Fish } from 'lucide-react'
import type { Metadata } from 'next'
import { generateBreadcrumbSchema, buildMetadata, BASE_URL, JsonLd } from '@/lib/seo/schemas'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata(
    {
      title: 'Categorías de Pesca — Carretes, Cañas, Señuelos y más | PesCatch',
      description: 'Explora chollos de pesca por categoría: carretes, cañas, señuelos, accesorios, ropa y náutica. Encuentra las mejores ofertas en material de pesca en España.',
      openGraph: {
        title: 'Categorías de Pesca | PesCatch',
        description: 'Explora chollos de pesca por categoría: carretes, cañas, señuelos, accesorios, ropa y náutica.',
        type: 'website',
        url: `${BASE_URL}/categories`,
      },
    },
    `${BASE_URL}/categories`,
  )
}

export default async function CategoriesPage() {
  // Una sola query para todos los chollos, luego agrupamos en memoria
  // en vez de 6 llamadas a getDeals() en paralelo (N+1)
  const allDeals = await getDeals()
  const categoryDeals = new Map<string, Awaited<ReturnType<typeof getDeals>>>()
  for (const cat of CATEGORIES) {
    categoryDeals.set(cat.slug, allDeals.filter(d => d.category === cat.slug))
  }

  const breadcrumbs = generateBreadcrumbSchema([
    { name: 'Inicio', url: '/' },
    { name: 'Categorías', url: '/categories' },
  ])

  return (
    <>
      <JsonLd data={[breadcrumbs]} />
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-12 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-marea-action/20 bg-marea-action/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-marea-action">
          <Fish className="h-3 w-3" />
          Explora
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-marea-ink">Categorías</h1>
        <p className="mt-2 text-lg text-marea-muted">Explora los chollos por tipo de material de pesca</p>
      </div>

      <div className="space-y-16">
        {CATEGORIES.map((cat) => {
          const catDeals = categoryDeals.get(cat.slug) || []

          return (
            <section key={cat.id}>
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-marea-ink">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-marea-action/10">
                      <Fish className="h-5 w-5 text-marea-action" />
                    </div>
                    {cat.name}
                  </h2>
                  <p className="ml-11 mt-1 text-sm text-marea-muted">
                    {cat.description} &middot; {catDeals.length} {catDeals.length === 1 ? 'chollo disponible' : 'chollos disponibles'}
                  </p>
                </div>
                <Link href={`/categories/${cat.slug}`}
                  className="group flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-marea-action transition-colors duration-200 hover:underline">
                  Ver todo
                  <span className="inline-block transition-transform group-hover:translate-x-0.5">&rarr;</span>
                </Link>
              </div>

              {cat.subcategories.length > 0 && (
                <div className="mb-5 ml-11 flex flex-wrap gap-2">
                  {cat.subcategories.map((sub) => (
                    <Link key={sub.id} href={`/categories/${cat.slug}/${sub.slug}`}
                      className="rounded-full border border-marea-border bg-marea-paper px-3.5 py-1.5 text-xs font-medium text-marea-muted transition-all duration-200 hover:border-marea-action/50 hover:text-marea-action">
                      {sub.name}
                    </Link>
                  ))}
                </div>
              )}

              {catDeals.length > 0 ? (
                <div className="grid grid-cols-1 gap-4">
                  {groupDealsByProduct(catDeals.slice(0, 8)).map((group) => (
                    <ProductCard key={group.productId || group.slug} group={group} />
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-marea-border bg-marea-paper p-8 text-center transition-all duration-200">
                  <Fish className="mx-auto mb-2 h-8 w-8 text-marea-muted/50" />
                  <p className="text-sm text-marea-muted">No hay chollos en esta categoría actualmente.</p>
                </div>
              )}
            </section>
          )
        })}
      </div>
    </div>
    </>
  )
}
