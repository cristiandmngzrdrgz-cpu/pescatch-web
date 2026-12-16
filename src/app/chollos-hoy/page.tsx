import { getDeals } from '@/data/queries'
import { ProductCard } from '@/components/deals/product-card'
import { Breadcrumb } from '@/components/ui/breadcrumb'
import { groupDealsByProduct } from '@/lib/group-deals'
import {
  generateBreadcrumbSchema,
  generateCollectionPageSchema,
  generateFAQSchema,
  buildMetadata,
  BASE_URL,
  JsonLd,
} from '@/lib/seo/schemas'
import type { Metadata } from 'next'
import { Clock, ChevronDown } from 'lucide-react'
import { CATEGORIES } from '@/types'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

const FALLBACK_LIMIT = 12

export async function generateMetadata(): Promise<Metadata> {
  const canonicalUrl = `${BASE_URL}/chollos-hoy`
  return buildMetadata(
    {
      title: 'Chollos de Hoy — Ofertas de Pesca Publicadas Hoy | PesCatch',
      description:
        'Los chollos de pesca publicados hoy en PesCatch: carretes, cañas, señuelos y accesorios recién añadidos con ofertas verificadas en Amazon y AliExpress.',
      openGraph: {
        title: 'Chollos de Hoy — Ofertas de Pesca | PesCatch',
        description: 'Las ofertas de material de pesca más recientes, publicadas hoy.',
        type: 'website',
        url: canonicalUrl,
      },
      twitter: {
        card: 'summary_large_image',
        title: 'Chollos de Hoy | PesCatch',
        description: 'Los chollos de pesca recién publicados hoy.',
      },
    },
    canonicalUrl,
  )
}

const FAQ = [
  {
    question: '¿Cuándo se actualizan los chollos de hoy?',
    answer:
      'Esta página recoge todos los chollos publicados hoy en PesCatch. Se actualiza a lo largo del día según vamos añadiendo y verificando nuevas ofertas.',
  },
  {
    question: '¿Cómo sé que un chollo es de hoy?',
    answer:
      'Cada chollo muestra la fecha de publicación. La página de hoy solo incluye los añadidos en las últimas 24 horas; los más antiguos siguen disponibles en las categorías y en la búsqueda.',
  },
  {
    question: '¿Qué hago si hoy no hay novedades?',
    answer:
      'Si no se ha publicado ningún chollo nuevo hoy, mostramos las ofertas más recientes para que no te vayas con las manos vacías. Puedes volver mañana o explorar los top chollos.',
  },
]

export default async function ChollosHoyPage() {
  const todayStart = new Date()
  todayStart.setHours(0, 0, 0, 0)
  const publishedSince = todayStart.toISOString()

  const todaysDeals = await getDeals({ sortBy: 'newest', publishedSince })

  const grouped = groupDealsByProduct(todaysDeals)
  const isFallback = grouped.length === 0

  const dealsToShow = isFallback
    ? groupDealsByProduct(await getDeals({ sortBy: 'newest' })).slice(0, FALLBACK_LIMIT)
    : grouped

  const breadcrumbs = generateBreadcrumbSchema([
    { name: 'Inicio', url: '/' },
    { name: 'Chollos de Hoy', url: `${BASE_URL}/chollos-hoy` },
  ])

  const collectionSchema = generateCollectionPageSchema({
    title: 'Chollos de Hoy',
    description: isFallback
      ? 'Los chollos de pesca más recientes publicados en PesCatch'
      : 'Los chollos de pesca publicados hoy en PesCatch',
    url: `${BASE_URL}/chollos-hoy`,
    itemCount: dealsToShow.length,
    items: dealsToShow.map(g => ({ name: g.title, url: `${BASE_URL}/deals/${g.slug}` })),
  })

  const faqSchema = generateFAQSchema(FAQ)

  return (
    <>
      <JsonLd data={[collectionSchema, breadcrumbs, faqSchema]} />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-10">
          <Breadcrumb items={[{ label: 'Inicio', href: '/' }, { label: 'Chollos de Hoy' }]} />
          <div className="mb-2 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-marea-action/20 bg-marea-action/10">
              <Clock className="h-5 w-5 text-marea-action" />
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-marea-ink">Chollos de Hoy</h1>
          </div>
          <p className="text-marea-muted">
            {isFallback
              ? 'Hoy aún no se ha publicado ningún chollo nuevo, así que te mostramos las ofertas más recientes.'
              : `Los chollos publicados hoy, verificados y listos para aprovechar: ${dealsToShow.length} ${dealsToShow.length === 1 ? 'oferta' : 'ofertas'}.`}
          </p>
        </div>

        {dealsToShow.length > 0 ? (
          <div className="grid grid-cols-1 gap-4">
            {dealsToShow.map((group) => (
              <ProductCard key={group.productId || group.slug} group={group} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-marea-border bg-marea-paper py-16 text-center">
            <p className="mb-3 text-marea-muted">No hay chollos publicados todavía.</p>
            <Link href="/top-chollos" className="font-semibold text-marea-action transition-colors hover:underline">
              Ver los top chollos
            </Link>
          </div>
        )}

        {/* Bloque SEO: intro + FAQ */}
        <section className="mt-16 border-t border-marea-border pt-8">
          <div className="max-w-3xl">
            <p className="text-sm leading-relaxed text-marea-muted">
              Cada día en PesCatch revisamos las ofertas de material de pesca en Amazon y AliExpress y
              publicamos los chollos que superan nuestra verificación de precio. Esta página reúne todo lo que se ha
              añadido hoy: carretes, cañas, señuelos, cajas, ropa y accesorios. Si buscas novedades frescas, vuelve
              cada mañana.
            </p>
          </div>

          <div className="mt-8 grid max-w-3xl gap-3">
            {FAQ.map((item) => (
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

          <div className="mt-10 flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm text-marea-muted">Explora por categoría:</span>
            {CATEGORIES.map((cat) => (
              <Link key={cat.id} href={`/categories/${cat.slug}`}
                className="rounded-full border border-marea-border bg-marea-paper px-3.5 py-1.5 text-xs font-semibold text-marea-muted transition-all duration-200 hover:border-marea-action/50 hover:text-marea-action">
                {cat.name}
              </Link>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}
