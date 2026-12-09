// PROPÓSITO: verificar el post de la semana 49 tras sustituir el Battle 5000 por el Surfblaster III.
// FECHA: 2026-12-09
import 'dotenv/config'
import { getPostBySlug } from '../../src/data/blog-queries'
import { extractProducts, extractFAQs, mdToHtml } from '../../src/lib/blog-renderer'

async function main() {
  const post = await getPostBySlug('chollos-pesca-semana-49-2026', true)
  if (!post) throw new Error('Post no encontrado')
  const { products } = extractProducts(post.content)
  const faqs = extractFAQs(post.content)
  const html = mdToHtml(post.content, products)
  const ctas = (html.match(/data-cta="buy"/g) || []).length
  console.log(`status=${post.status} hidden=${post.hidden} chars=${post.content.length}`)
  console.log(`products=${products.length} faqs=${faqs.length} ctas=${ctas}`)
  console.log('--- card 8 ---')
  console.log(JSON.stringify(products[7], null, 1))
  console.log('--- menciones ---')
  console.log('Battle:', (post.content.match(/Battle/g) || []).length, '| Surfblaster:', (post.content.match(/PENN Surfblaster III/g) || []).length)
  console.log('105,99:', post.content.includes('105,99'), '| 139,99:', post.content.includes('139,99'), '| B0D19MW8K8:', post.content.includes('B0D19MW8K8'))
  if (products.length !== 8) throw new Error('Esperaba 8 productos')
  if (ctas !== 8) throw new Error(`Esperaba 8 CTAs, hay ${ctas}`)
  if ((post.content.match(/Battle/g) || []).length !== 1) throw new Error('Battle debería aparecer solo en la nota')
  console.log('--- FAQs ---')
  faqs.forEach((f) => console.log(`- ${f.question}`))
}

main().catch((e) => { console.error(e); process.exit(1) })
