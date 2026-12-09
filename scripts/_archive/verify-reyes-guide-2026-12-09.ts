// PROPÓSITO: verificar el borrador de la guía de Reyes (10 cards, 10 CTAs, FAQ y precios).
// FECHA: 2026-12-09
import 'dotenv/config'
import { getPostBySlug } from '../../src/data/blog-queries'
import { extractProducts, extractFAQs, mdToHtml } from '../../src/lib/blog-renderer'

async function main() {
  const post = await getPostBySlug('regalos-reyes-pescadores-2027', true)
  if (!post) throw new Error('Post no encontrado')

  const { products } = extractProducts(post.content)
  const faqs = extractFAQs(post.content)
  const html = mdToHtml(post.content, products)
  const ctas = (html.match(/data-cta="buy"/g) || []).length
  const leftover = (html.match(/PRODUCT_IMG/g) || []).length

  console.log(`status=${post.status} hidden=${post.hidden} publishedAt=${post.publishedAt}`)
  console.log(`chars=${post.content.length} products=${products.length} faqs=${faqs.length} ctas=${ctas} leftoverMarkers=${leftover}`)
  console.log(`html=${html.length} chars | featuredImage=${post.featuredImage}`)
  console.log('--- productos ---')
  for (const p of products) {
    console.log(`${p.title} | ${p.stores[0]?.price} | ${p.stores[0]?.url} | slug=${p.slug}`)
  }
  console.log('--- faqs ---')
  faqs.forEach((f) => console.log(`- ${f.question}`))
  if (products.length !== 10) throw new Error(`Esperaba 10 products, hay ${products.length}`)
  if (ctas !== 10) throw new Error(`Esperaba 10 CTAs, hay ${ctas}`)
  if (leftover !== 0) throw new Error(`Quedan ${leftover} marcadores sin renderizar`)
  if (faqs.length !== 8) throw new Error(`Esperaba 8 FAQs, hay ${faqs.length}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
