import { notFound } from 'next/navigation'
import { getPostBySlug } from '@/data/blog-queries'
import Image from 'next/image'
import Link from 'next/link'
import { BlogCtaTracker } from '@/components/blog/blog-cta-tracker'
import type { Metadata } from 'next'
import {
  extractProducts,
  extractFAQs,
  extractToc,
  mdToHtml,
  bestStoreUrl,
  BADGE_LABELS,
  BADGE_COLORS,
} from '@/lib/blog-renderer'
import { generateBlogPostingSchema, generateBreadcrumbSchema, generateFAQSchema, buildMetadata, BASE_URL, JsonLd } from '@/lib/seo/schemas'
import { getExistingDealSlugs } from '@/data/queries'

// Artículos de blog: revalidar cada 10 minutos
export const revalidate = 600

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  try {
    const post = await getPostBySlug(slug)
    if (!post) return {}
    // El layout ya añade " | PesCatch": si el metaTitle guardado lo repite, se quita
    // para no acabar con "… | PesCatch | PesCatch" en el <title>.
    const title = (post.metaTitle || post.title).replace(/\s*\|\s*PesCatch(?:\s+Blog)?\s*$/i, '').trim()
    const description = post.metaDescription || post.excerpt
    const canonicalUrl = post.canonicalUrl || `${BASE_URL}/blog/${slug}`
    
    return buildMetadata(
      {
        title,
        description,
        openGraph: {
          title,
          description,
          type: 'article',
          images: post.featuredImage ? [{ url: post.featuredImage }] : [],
          url: canonicalUrl,
          publishedTime: post.publishedAt,
          modifiedTime: post.updatedAt,
          authors: [post.author],
          section: post.category,
          tags: post.tags,
        },
        twitter: {
          card: 'summary_large_image',
          title,
          description,
          images: post.featuredImage ? [post.featuredImage] : [],
        },
      },
      canonicalUrl
    )
  } catch { return {} }
}

function StarRating({ value }: { value: number }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(s => (
        <svg key={s} className="h-4 w-4" viewBox="0 0 24 24" fill={s <= Math.round(value) ? '#B45309' : '#E3DED2'}>
          <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>
      ))}
      <span className="ml-1 text-xs text-marea-muted">{value}</span>
    </div>
  )
}

function ScoreBar({ value, label }: { value: number; label: string }) {
  return (
    <div className="mb-2">
      <div className="mb-0.5 flex justify-between text-xs text-marea-muted">
        <span>{label}</span>
        <span>{value}/100</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-marea-bone">
        <div className="h-full rounded-full bg-marea-action" style={{ width: `${value}%` }} />
      </div>
    </div>
  )
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) notFound()

  const { products, clean } = extractProducts(post.content)

  // Solo enlazamos deals que existen y están publicados: los posts guardan el
  // slug del producto y muchos apuntan a fichas ya retiradas → 404 en producción.
  const liveDealSlugs = new Set(
    await getExistingDealSlugs(products.map((p) => p.slug).filter((s): s is string => Boolean(s)))
  )
  const hasDeal = (productSlug?: string): boolean => Boolean(productSlug && liveDealSlugs.has(productSlug))

  function badgeLabel(i: number): string {
    return products[i]?.badge ?? BADGE_LABELS[i] ?? ''
  }
  function badgeColor(i: number): string {
    return products[i]?.badgeColor ?? BADGE_COLORS[i] ?? BADGE_COLORS[4]
  }

  const toc = extractToc(clean)

  const blogSchema = generateBlogPostingSchema({
    title: post.title,
    excerpt: post.excerpt,
    content: post.content,
    featuredImage: post.featuredImage,
    author: post.author,
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    slug: post.slug,
    tags: post.tags,
    category: post.category,
  })

  const breadcrumbs = generateBreadcrumbSchema([
    { name: 'Inicio', url: '/' },
    { name: 'Blog', url: '/blog' },
    { name: post.title, url: `${BASE_URL}/blog/${slug}` },
  ])

  const faqs = extractFAQs(post.content)
  const faqSchema = faqs.length > 0 ? generateFAQSchema(faqs) : null

  return (
    <>
      <JsonLd data={[blogSchema, breadcrumbs, ...(faqSchema ? [faqSchema] : [])]} />
    <div className="mx-auto max-w-7xl px-4 py-12">
      <nav className="mb-8 flex items-center gap-2 text-sm text-marea-muted" aria-label="Ruta de navegación">
        <Link href="/" className="transition-colors hover:text-marea-action">Inicio</Link>
        <span className="text-marea-border">/</span>
        <Link href="/blog" className="transition-colors hover:text-marea-action">Blog</Link>
        <span className="text-marea-border">/</span>
        <span className="max-w-[200px] truncate text-marea-ink">{post.title}</span>
      </nav>

      <h1 className="mb-4 font-display text-3xl font-bold leading-tight text-marea-ink md:text-4xl">{post.title}</h1>
      <p className="mb-8 text-lg leading-[1.7] text-marea-muted">{post.excerpt}</p>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        {/* TOC Sidebar */}
        {toc.length > 0 && (
          <aside className="hidden lg:col-span-1 lg:block">
            <div className="sticky top-24 rounded-2xl border border-marea-border bg-marea-paper p-5">
              <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-marea-action">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16"/></svg>
                Contenido
              </div>
              <nav className="space-y-1.5">
                {toc.map((entry) => (
                  <a key={entry.id} href={`#${entry.id}`}
                    className="block rounded-lg px-3 py-1.5 text-xs text-marea-muted no-underline transition-all duration-200 hover:bg-marea-bone hover:text-marea-action">
                    {entry.text}
                  </a>
                ))}
              </nav>
            </div>
          </aside>
        )}

        {/* Main content */}
        <div className={toc.length > 0 ? 'lg:col-span-3' : 'mx-auto max-w-3xl lg:col-span-4'}>

          {/* Mobile TOC */}
          {toc.length > 0 && (
            <details className="mb-6 overflow-hidden rounded-2xl border border-marea-border bg-marea-paper lg:hidden">
              <summary className="flex cursor-pointer select-none items-center gap-2 p-4 text-sm font-semibold text-marea-action">
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16"/></svg>
                Contenido del artículo
              </summary>
              <div className="space-y-1 px-4 pb-4">
                {toc.map((entry) => (
                  <a key={entry.id} href={`#${entry.id}`}
                    className="block rounded-lg px-3 py-1.5 text-xs text-marea-muted no-underline transition-colors hover:text-marea-action">
                    {entry.text}
                  </a>
                ))}
              </div>
            </details>
          )}

          {/* Hero product cards */}
          {products.length > 0 && (
            <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p, i) => {
                const best = p.stores.reduce((a, b) => parseFloat(a.price) < parseFloat(b.price) ? a : b)
                return (
                <div key={i}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-marea-border bg-marea-paper transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_30px_rgba(11,26,48,0.08)]">
                  <div className="relative h-36 flex-shrink-0 overflow-hidden bg-marea-img-bg">
                    <Image src={p.image} alt={p.title} fill sizes="33vw" className="object-contain p-3 transition-transform duration-500 group-hover:scale-105" />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="rounded-full px-2 py-1 text-[0.6rem] font-bold"
                        style={{ background: `${badgeColor(i)}1A`, color: badgeColor(i), border: `1px solid ${badgeColor(i)}40` }}>
                        #{i + 1} {badgeLabel(i)}
                      </span>
                      {p.stores.length > 1 && (
                        <span className="rounded-full border border-marea-action/25 bg-marea-action/10 px-2 py-1 text-[0.6rem] font-bold text-marea-action">
                          {p.stores.length} tiendas
                        </span>
                      )}
                    </div>
                    <h3 className="mb-1 text-sm font-bold leading-snug text-marea-ink">{p.title}</h3>
                    <StarRating value={p.rating} />
                    <div className="mt-auto pt-2.5">
                      <a href={bestStoreUrl(best)} target="_blank" rel="nofollow sponsored"
                        className="flex w-full items-center justify-between rounded-xl border border-marea-action/20 bg-marea-action/5 p-2.5 no-underline transition-all duration-200 hover:bg-marea-action/10">
                        <span className="text-xs text-marea-muted">{best.name}</span>
                        <span className="text-sm font-bold text-marea-ink">{best.price}</span>
                      </a>
                      {hasDeal(p.slug) && (
                        <Link href={`/deals/${p.slug}`}
                          className="mt-1.5 flex items-center justify-center gap-1 rounded-lg border border-marea-action/20 py-1.5 text-[0.55rem] font-bold uppercase tracking-wider text-marea-action no-underline transition-all hover:bg-marea-action/10">
                          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/></svg>
                          En PesCatch
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )})}
            </div>
          )}

          {/* Article */}
          <div className="mb-10 text-base leading-relaxed text-marea-ink/80">
            <BlogCtaTracker />
            <div dangerouslySetInnerHTML={{ __html: mdToHtml(clean, products.map((p) => ({ ...p, slug: hasDeal(p.slug) ? p.slug : undefined }))) }} />
          </div>

          {/* Scores */}
          {products.length > 0 && (
            <div className="mb-10 rounded-2xl border border-marea-border bg-marea-paper p-6 md:p-8">
              <h2 className="mb-6 font-display text-xl font-bold text-marea-ink">Puntuaciones detalladas</h2>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {products.map((p, i) => (
                  <div key={i}>
                    <div className="mb-3 flex items-center gap-3">
                      <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-marea-img-bg">
                        <Image src={p.image} alt="" fill sizes="40px" className="object-contain p-1" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-marea-ink">{p.title}</div>
                        <div className="text-sm font-bold text-marea-ink">{p.stores[0]?.price || ''}</div>
                      </div>
                    </div>
                    {Object.entries(p.scores || {}).map(([label, value]) => (
                      <ScoreBar key={label} label={label} value={value} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Table comparison */}
          {products.length > 0 && (
            <div className="mb-10 overflow-hidden rounded-2xl border border-marea-border bg-marea-paper">
              <div className="p-6 pb-0">
                <h2 className="mb-1 font-display text-xl font-bold text-marea-ink">Comparativa rápida</h2>
                <p className="mb-4 text-sm text-marea-muted">Resumen de los productos analizados</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-marea-border">
                      <th className="p-4 text-left font-semibold text-marea-muted">Producto</th>
                      <th className="p-4 text-center font-semibold text-marea-muted">Precio</th>
                      <th className="p-4 text-center font-semibold text-marea-muted">Valoración</th>
                      <th className="hidden p-4 text-center font-semibold text-marea-muted sm:table-cell">Mejor tienda</th>
                      <th className="p-4 text-right font-semibold text-marea-muted"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p, i) => {
                      const best = p.stores.reduce((a, b) => parseFloat(a.price) < parseFloat(b.price) ? a : b)
                      return (
                        <tr key={i} className={`transition-colors hover:bg-marea-bone/60 ${i < products.length - 1 ? 'border-b border-marea-border' : ''}`}>
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg bg-marea-img-bg">
                                <img src={p.image} alt="" className="h-full w-full object-contain p-1" />
                              </div>
                              <div>
                                <div className="text-xs font-semibold text-marea-ink">{p.title}</div>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-center font-bold text-marea-ink">{best.price}</td>
                          <td className="p-4 text-center"><StarRating value={p.rating} /></td>
                          <td className="hidden p-4 text-center text-marea-muted sm:table-cell">{best.name}</td>
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              {hasDeal(p.slug) && (
                                <Link href={`/deals/${p.slug}`}
                                  className="rounded-full border border-marea-action/25 px-2 py-1 text-[0.55rem] font-bold uppercase tracking-wider text-marea-action no-underline transition-all hover:bg-marea-action/10">
                                  PesCatch
                                </Link>
                              )}
                              <a href={bestStoreUrl(best)} target="_blank" rel="nofollow sponsored"
                                className="inline-flex items-center gap-1 rounded-full bg-marea-action px-3 py-1.5 text-xs font-semibold text-white no-underline transition-all hover:gap-1.5">
                                Ver <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                              </a>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CTAs */}
          {products.length > 0 && (
            <div className="mb-10 rounded-2xl border border-marea-border bg-marea-paper p-6 md:p-8">
              <h2 className="mb-6 font-display text-xl font-bold text-marea-ink">Dónde comprar cada producto</h2>
              <div className="space-y-3">
                {products.map((p, i) => {
                  const sorted = [...p.stores].sort((a, b) => parseFloat(a.price) - parseFloat(b.price))
                  return (
                  <div key={i} className="rounded-xl border border-marea-border bg-marea-bone/40 p-4 transition-all duration-300">
                    <div className="mb-3 flex items-center gap-3">
                      <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-marea-img-bg">
                        <Image src={p.image} alt="" fill sizes="48px" className="object-contain p-1" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="rounded px-1.5 py-0.5 text-xs font-bold" style={{ background: `${badgeColor(i)}1A`, color: badgeColor(i) }}>#{i + 1}</span>
                          <div className="truncate text-sm font-semibold text-marea-ink">{p.title}</div>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      {sorted.map((s, si) => (
                        <a key={si} href={bestStoreUrl(s)} target="_blank" rel="nofollow sponsored"
                          className={`group flex items-center justify-between rounded-lg px-3 py-2 no-underline transition-all hover:bg-marea-action/5 ${si === 0 ? 'bg-marea-success/5' : ''}`}>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-marea-muted">{s.name}</span>
                            {si === 0 && (
                              <span className="rounded-full bg-marea-success/10 px-1.5 py-0.5 text-[0.6rem] font-bold text-marea-success">
                                Mejor precio
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`text-sm font-bold ${si === 0 ? 'text-marea-ink' : 'text-marea-muted'}`}>{s.price}</span>
                            <svg className="h-4 w-4 text-marea-muted transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                          </div>
                        </a>
                      ))}
                      {hasDeal(p.slug) && (
                        <Link href={`/deals/${p.slug}`}
                          className="mt-2 flex items-center justify-center gap-1 rounded-lg border border-marea-action/20 py-1.5 text-[0.55rem] font-bold uppercase tracking-wider text-marea-action no-underline transition-all hover:bg-marea-action/10">
                          <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/></svg>
                          Ver en PesCatch
                        </Link>
                      )}
                    </div>
                  </div>
                )})}
              </div>
            </div>
          )}

          {/* Ad */}
          <div className="rounded-xl border border-marea-border bg-marea-paper p-6 text-center">
            <p className="text-sm text-marea-muted">Publicidad</p>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}
