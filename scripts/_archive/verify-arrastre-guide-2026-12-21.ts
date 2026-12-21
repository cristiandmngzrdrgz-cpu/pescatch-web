// PROPÓSITO: verificar la guía de carretes de arrastre (6 cards, 6 CTAs, FAQ, enlaces, metas y deals vivos).
// FECHA: 2026-12-21
// Uso: npx tsx scripts/_archive/verify-arrastre-guide-2026-12-21.ts
import 'dotenv/config'
import { createClient } from '@libsql/client'
import { getPostBySlug } from '../../src/data/blog-queries'
import { extractProducts, extractFAQs, extractToc, mdToHtml } from '../../src/lib/blog-renderer'

const SLUG = 'mejores-carretes-arrastre-embarcacion-currican-2026'

async function main() {
  const post = await getPostBySlug(SLUG, true)
  if (!post) throw new Error('Post no encontrado')

  const { products } = extractProducts(post.content)
  const faqs = extractFAQs(post.content)
  const toc = extractToc(post.content)
  const html = mdToHtml(post.content, products)
  const ctas = (html.match(/data-cta="buy"/g) || []).length
  const leftover = (html.match(/PRODUCT_IMG/g) || []).length
  const dealLinks = Array.from(post.content.matchAll(/\]\((\/deals\/[^)]+)\)/g)).map((m) => m[1])

  console.log(`status=${post.status} hidden=${post.hidden} publishedAt=${post.publishedAt}`)
  console.log(`chars=${post.content.length} products=${products.length} faqs=${faqs.length} ctas=${ctas} leftoverMarkers=${leftover}`)
  console.log(`html=${html.length} chars | featuredImage=${post.featuredImage}`)
  console.log(`metaTitle (${post.metaTitle.length}): ${post.metaTitle}`)
  console.log(`metaDescription (${post.metaDescription.length}): ${post.metaDescription}`)
  console.log(`TOC (${toc.length}): ${toc.map((t) => t.text).join(' | ')}`)

  console.log('--- productos ---')
  const db = createClient({ url: 'file:data/pescatch.db' })
  for (const p of products) {
    const r = (await db.execute({
      sql: "SELECT status, stockStatus, salePrice, rating, reviewCount FROM deals WHERE slug = ?",
      args: [p.slug || ''],
    })).rows[0]
    console.log(`${p.title} | ${p.stores[0]?.price} | ${p.rating}★ | badge=${p.badge} ${p.badgeColor} | slug=${p.slug} | deal=${r ? `${r.status}/${r.stockStatus} ${r.salePrice}€ ${r.rating}★/${r.reviewCount}` : 'NO ENCONTRADO'}`)
  }
  db.close()

  console.log('--- faqs ---')
  faqs.forEach((f) => console.log(`- ${f.question} (${f.answer.length})`))
  console.log('--- enlaces /deals ---')
  dealLinks.forEach((l) => console.log(l))

  if (products.length !== 6) throw new Error(`Esperaba 6 products, hay ${products.length}`)
  if (ctas !== 6) throw new Error(`Esperaba 6 CTAs, hay ${ctas}`)
  if (leftover !== 0) throw new Error(`Quedan ${leftover} marcadores PRODUCT_IMG sin renderizar`)
  if (faqs.length !== 6) throw new Error(`Esperaba 6 FAQs, hay ${faqs.length}`)
  if (post.metaDescription.length > 158) throw new Error(`metaDescription demasiado larga: ${post.metaDescription.length}`)
  if (/\|\s*PesCatch/i.test(post.metaTitle)) throw new Error('metaTitle lleva sufijo | PesCatch')
  for (const p of products) {
    if (!p.badgeColor || !/^#[0-9A-Fa-f]{6}$/.test(p.badgeColor)) throw new Error(`badgeColor no hex en ${p.title}: ${p.badgeColor}`)
  }
  if (dealLinks.length !== 6) throw new Error(`Esperaba 6 enlaces /deals en el contenido, hay ${dealLinks.length}`)
  for (const l of dealLinks) {
    if (!products.some((p) => l === `/deals/${p.slug}`)) throw new Error(`Enlace /deals sin producto: ${l}`)
  }
  console.log('✅ Verificación OK')
}

main().catch((e) => { console.error(e); process.exit(1) })
