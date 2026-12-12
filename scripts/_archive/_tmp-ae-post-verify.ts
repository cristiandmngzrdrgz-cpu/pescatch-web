// PROPÓSITO: temporal — verificar el render del post AE (tarjetas, enlaces, slugs, hash local/Turso)
// FECHA: 2026-12-11
import 'dotenv/config'
import { config } from 'dotenv'
import crypto from 'node:crypto'
import { createClient } from '@libsql/client'
config({ path: '.env.vercel' })
import { extractProducts, mdToHtml } from '../src/lib/blog-renderer'

const SLUG = 'chollos-aliexpress-pesca-diciembre-2026'
const local = createClient({ url: 'file:./data/pescatch.db' })
const prod = createClient({ url: process.env.TURSO_DATABASE_URL!, authToken: process.env.TURSO_AUTH_TOKEN! })

function hash(s: string) {
  return crypto.createHash('sha1').update(s).digest('hex').slice(0, 10)
}

async function main() {
  const l = await local.execute({ sql: 'select * from posts where slug = ?', args: [SLUG] })
  const p = await prod.execute({ sql: 'select * from posts where slug = ?', args: [SLUG] })
  if (!l.rows.length || !p.rows.length) throw new Error('Post ausente en local o Turso')
  const post = l.rows[0]
  const prodPost = p.rows[0]

  const content = String(post.content)
  const prodContent = String(prodPost.content)
  console.log('chars local/turso:', content.length, prodContent.length, '| hash:', hash(content), hash(prodContent), content === prodContent ? 'IDÉNTICOS' : 'DIFERENTES')
  console.log('meta:', post.metaTitle)
  console.log('desc:', post.metaDescription)
  console.log('canonical:', post.canonicalUrl, '| focus:', post.focusKeyword)
  console.log('status/hidden/pub:', post.status, post.hidden, post.publishedAt)

  const { products, clean } = extractProducts(content)
  console.log('productos parseados:', products.length)
  if (products.length !== 9) throw new Error('Se esperaban 9 productos')

  const html = mdToHtml(clean, products)
  const buyButtons = (html.match(/Comprar · /g) || []).length
  const dealLinks = (html.match(/\/deals\//g) || []).length
  console.log('botones comprar:', buyButtons, '| enlaces /deals/:', dealLinks)
  console.log('placeholders sin resolver:', /PRODUCT_IMG|PRODUCTS_DATA/.test(html) ? 'SÍ (mal)' : 'no')

  for (const pr of products) {
    const d = await local.execute({ sql: "select salePrice, status from deals where slug = ? and status = 'published'", args: [pr.slug!] })
    const url = pr.stores[0]?.url || ''
    console.log(' ', pr.slug!.slice(0, 50), '|', pr.stores[0]?.price, '| deal:', d.rows.length ? 'publicado' : 'FALTA', '| url:', url.slice(0, 38) + '…', url.startsWith('https://s.click.aliexpress.com/') ? 'ok' : 'MAL')
  }
}

main().catch((e) => { console.error(e); process.exit(1) })
