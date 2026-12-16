import { getPosts, getPostsCount } from '@/data/blog-queries'
import type { BlogPost } from '@/types'
import Link from 'next/link'
import Image from 'next/image'
import { Calendar, ArrowRight, BookOpen, ChevronLeft, ChevronRight, Clock, Fish } from 'lucide-react'
import type { Metadata } from 'next'
import { generateBreadcrumbSchema, generateCollectionPageSchema, buildMetadata, BASE_URL, JsonLd } from '@/lib/seo/schemas'

// Blog: revalidar cada 10 minutos (contenido menos volátil que los deals)
export const revalidate = 600

const POSTS_PER_PAGE = 12

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata(
    {
      title: 'Blog de Pesca - Guías, Comparativas y Consejos | PesCatch',
      description: 'Comparativas de productos, guías de pesca y consejos para pescadores. Análisis honestos escritos por pescadores para ayudarte a elegir el mejor equipo.',
      openGraph: {
        title: 'Blog de Pesca | PesCatch',
        description: 'Comparativas de productos, guías de pesca y consejos para pescadores.',
        type: 'website',
        url: `${BASE_URL}/blog`,
      },
      twitter: {
        card: 'summary_large_image',
        title: 'Blog de Pesca | PesCatch',
        description: 'Comparativas de productos y guías de pesca.',
      },
    },
    `${BASE_URL}/blog`,
  )
}

function readingTime(content: string): string {
  const words = content.split(/\s+/).length
  const minutes = Math.max(1, Math.round(words / 200))
  return `${minutes} min lectura`
}

function extractProductCount(content: string): number {
  const match = content.match(/<!--\s*PRODUCTS_DATA:\s*(\[.*?\])\s*-->/)
  if (!match) return 0
  try { return JSON.parse(match[1]).length } catch { return 0 }
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>
}) {
  const params = await searchParams
  const currentPage = Math.max(1, parseInt(params.page || '1', 10) || 1)
  const offset = (currentPage - 1) * POSTS_PER_PAGE

  let posts: BlogPost[] = []
  let totalPosts = 0
  try {
    ;[posts, totalPosts] = await Promise.all([
      getPosts(POSTS_PER_PAGE, offset),
      getPostsCount(),
    ])
  } catch (e) {
    console.error('Blog page error:', e)
  }

  const totalPages = Math.max(1, Math.ceil(totalPosts / POSTS_PER_PAGE))

  const breadcrumbs = generateBreadcrumbSchema([
    { name: 'Inicio', url: '/' },
    { name: 'Blog', url: '/blog' },
  ])

  const collectionSchema = generateCollectionPageSchema({
    title: 'Blog de Pesca',
    description: 'Comparativas de productos, guías de pesca y consejos para pescadores.',
    url: `${BASE_URL}/blog`,
    itemCount: posts.length,
    items: posts.map(p => ({ name: p.title, url: `${BASE_URL}/blog/${p.slug}` })),
  })

  return (
    <>
      <JsonLd data={[collectionSchema, breadcrumbs]} />
    <div className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-12">
        <div className="mb-4 flex items-center gap-3">
          <div className="h-10 w-1 rounded-full bg-marea-action" />
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-marea-action/20 bg-marea-action/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-marea-action">
              <BookOpen className="h-3 w-3" />
              Blog
            </div>
          </div>
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-marea-ink md:text-4xl">Blog de Pesca</h1>
        <p className="mt-2 max-w-xl text-lg text-marea-muted">Guías, comparativas y consejos para ayudarte a elegir el mejor equipo de pesca.</p>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-2xl border border-marea-border bg-marea-paper p-16 text-center">
          <Fish className="mx-auto mb-4 h-12 w-12 text-marea-muted/50" />
          <p className="text-lg text-marea-muted">Próximamente nuevos artículos.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {posts.map(post => {
            const pCount = extractProductCount(post.content)
            return (
              <Link key={post.id} href={`/blog/${post.slug}`}
                className="group flex h-[380px] flex-col overflow-hidden rounded-2xl border border-marea-border bg-marea-paper no-underline transition-all duration-300 hover:-translate-y-1 hover:border-marea-action/40 hover:shadow-[0_10px_30px_rgba(11,26,48,0.08)]">
                {post.featuredImage ? (
                  <div className="relative h-44 flex-shrink-0 overflow-hidden bg-marea-img-bg">
                    <Image src={post.featuredImage} alt="" fill sizes="50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  </div>
                ) : (
                  <div className="relative flex h-44 flex-shrink-0 items-center justify-center overflow-hidden bg-marea-img-bg">
                    <Fish className="h-16 w-16 text-marea-muted/20" />
                  </div>
                )}
                <div className="flex flex-1 flex-col p-5">
                  <div className="mb-2 flex items-center gap-2">
                    {post.category && (
                      <span className="rounded-full bg-marea-action/10 px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-wider text-marea-action">
                        {post.category}
                      </span>
                    )}
                    {pCount > 0 && (
                      <span className="rounded-full border border-marea-border bg-marea-bone px-2.5 py-0.5 text-[0.6rem] font-bold text-marea-muted">
                        {pCount} productos
                      </span>
                    )}
                  </div>
                  <h2 className="mb-1.5 line-clamp-2 font-display text-xl font-bold leading-snug text-marea-ink transition-colors group-hover:text-marea-action">{post.title}</h2>
                  <p className="mb-3 line-clamp-2 text-sm leading-relaxed text-marea-muted">{post.excerpt}</p>
                  <div className="mt-auto flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-marea-muted">
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(post.publishedAt).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                      <span className="text-marea-border">·</span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {readingTime(post.content)}
                      </span>
                    </div>
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-marea-action transition-all group-hover:gap-2.5">
                      <BookOpen className="h-3.5 w-3.5" />
                      Leer <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-12 flex items-center justify-center gap-2">
          {currentPage > 1 && (
            <Link
              href={`/blog?page=${currentPage - 1}`}
              className="flex items-center gap-1.5 rounded-xl border border-marea-border bg-marea-paper px-4 py-2.5 text-sm font-semibold text-marea-action transition-all duration-200 hover:border-marea-action/40"
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Link>
          )}
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
              .map((p, idx, arr) => (
                <span key={p} className="flex items-center">
                  {idx > 0 && arr[idx - 1] !== p - 1 && (
                    <span className="px-1 text-marea-muted">...</span>
                  )}
                  {p === currentPage ? (
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-marea-action text-sm font-bold text-white">
                      {p}
                    </span>
                  ) : (
                    <Link href={`/blog?page=${p}`}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-medium text-marea-muted transition-all duration-200 hover:bg-marea-bone hover:text-marea-ink">
                      {p}
                    </Link>
                  )}
                </span>
              ))}
          </div>
          {currentPage < totalPages && (
            <Link
              href={`/blog?page=${currentPage + 1}`}
              className="flex items-center gap-1.5 rounded-xl border border-marea-border bg-marea-paper px-4 py-2.5 text-sm font-semibold text-marea-action transition-all duration-200 hover:border-marea-action/40"
            >
              Siguiente
              <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      )}
    </div>
    </>
  )
}
