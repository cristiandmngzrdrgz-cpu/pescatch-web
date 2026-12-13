// PROPÓSITO: /llms.txt — resumen de la web para asistentes de IA (ChatGPT, Perplexity, etc.).
// FECHA: 2026-12-13
// Formato: https://llmstxt.org — texto plano con enlaces absolutos.
import { getDealsPaginated } from '@/data/queries'
import { getPosts } from '@/data/blog-queries'
import { CATEGORIES } from '@/types'
import { BASE_URL } from '@/lib/seo/schemas'

export const revalidate = 3600

function formatPrice(n: number): string {
  return `${n.toFixed(2).replace('.', ',')} €`
}

function listItem(label: string, url: string, detail?: string): string {
  return `- [${label}](${url})${detail ? `: ${detail}` : ''}`
}

export async function GET() {
  const [posts, dealsResult] = await Promise.all([
    getPosts(5000),
    getDealsPaginated({ sortBy: 'discount' }, 1, 20),
  ])

  const today = new Date().toISOString().slice(0, 10)

  // Guías evergreen: fuera los roundups semanales ("chollos-..."), que caducan.
  const guides = posts
    .filter((p) => !p.slug.startsWith('chollos-'))
    .slice(0, 20)

  const deals = dealsResult.items

  const lines: string[] = [
    '# PesCatch',
    '',
    `> Chollos de material de pesca verificados en España. Publicamos ofertas de Amazon y AliExpress con el precio contrastado contra la ficha de la tienda: si no hay descuento real, el producto aparece a precio de ficha y se dice. Incluye guías de compra y comparativas escritas por pescadores.`,
    '',
    `Última actualización de este resumen: ${today}. Precios en euros (EUR) con IVA.`,
    '',
    '## Cómo se leen los precios',
    '',
    '- El descuento solo se muestra cuando existe un precio anterior real en la ficha de la tienda.',
    '- Cada ficha indica la fecha de la última verificación del precio.',
    '- El enlace de compra es de afiliado (Amazon o AliExpress); el precio no cambia para el comprador.',
    '',
    '## Categorías',
    '',
    ...CATEGORIES.map((cat) =>
      listItem(cat.name, `${BASE_URL}/categories/${cat.slug}`, cat.description),
    ),
    '',
    '## Guías y comparativas',
    '',
    ...(guides.length > 0
      ? guides.map((p) =>
          listItem(p.title, `${BASE_URL}/blog/${p.slug}`, p.excerpt?.slice(0, 160)),
        )
      : ['- (sin guías publicadas)']),
    '',
    '## Chollos con descuento real verificado',
    '',
    ...(deals.length > 0
      ? deals.map((d) => {
          const discount =
            d.originalPrice > d.salePrice
              ? ` antes ${formatPrice(d.originalPrice)}, -${d.discountPercent} %`
              : ' a precio de ficha (sin descuento)'
          const store = d.store?.name ?? ''
          return listItem(
            d.title,
            `${BASE_URL}/deals/${d.slug}`,
            `${formatPrice(d.salePrice)}${discount}${store ? ` · ${store}` : ''} · ${d.category}`,
          )
        })
      : ['- (sin chollos publicados)']),
    '',
    '## Enlaces',
    '',
    listItem('Blog', `${BASE_URL}/blog`),
    listItem('Todas las categorías', `${BASE_URL}/categories`),
    listItem('Búsqueda', `${BASE_URL}/search`),
    listItem('Canal de Telegram', 'https://t.me/pescatch'),
    listItem('Contacto', `${BASE_URL}/contact`),
    '',
  ]

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600, s-maxage=3600',
    },
  })
}
