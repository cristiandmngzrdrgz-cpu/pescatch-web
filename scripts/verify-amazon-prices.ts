// PROPÓSITO: verificar contra la ficha real de Amazon los precios/tachados de los deals (hoy, slugs o ASINs) usando el parser del proyecto.
// FECHA: 2026-11-27
// Uso: npx tsx scripts/verify-amazon-prices.ts [--today] [--slugs=a,b] [--asins=B0...,B0...] [--limit N] [--delay ms] [--json path]
// Solo lectura: no escribe en la BD. Imprime propuesta de corrección y guarda informe JSON.
import 'dotenv/config'
import { createClient } from '@libsql/client'
import fs from 'fs'
import { parseAmazonPage } from '@/lib/price-scraper/amazon'
import { getNextUserAgent } from '@/lib/price-scraper/user-agents'

type DealRow = {
  id: string
  slug: string
  asin: string
  title: string
  salePrice: number
  originalPrice: number
  discountPercent: number
  stockStatus: string
  status: string
  storeUrl: string
}

const args = process.argv.slice(2)
const has = (f: string) => args.includes(f)
const val = (f: string, d = '') => {
  const a = args.find(x => x.startsWith(`${f}=`))
  return a ? a.slice(f.length + 1) : d
}

const today = has('--today')
const slugs = val('--slugs').split(',').filter(Boolean)
const asins = val('--asins').split(',').filter(Boolean)
const limit = Number(val('--limit', '0')) || 0
const delay = Number(val('--delay', '3000'))
const jsonPath = val('--json', `data/verify-amazon-${new Date().toISOString().slice(0, 10)}.json`)

const db = createClient({ url: 'file:data/pescatch.db' })
const q = async (s: string) => (await db.execute(s)).rows as unknown as DealRow[]

async function loadDeals(): Promise<DealRow[]> {
  if (asins.length) {
    const list = asins.map(a => `'${a}'`).join(',')
    return q(`select id, slug, asin, title, salePrice, originalPrice, discountPercent, stockStatus, status, storeUrl
             from deals where asin in (${list}) order by storeId, discountPercent desc`)
  }
  if (slugs.length) {
    const list = slugs.map(s => `'${s}'`).join(',')
    return q(`select id, slug, asin, title, salePrice, originalPrice, discountPercent, stockStatus, status, storeUrl
             from deals where slug in (${list})`)
  }
  if (today) {
    return q(`select id, slug, asin, title, salePrice, originalPrice, discountPercent, stockStatus, status, storeUrl
             from deals where storeId='amazon' and date(updatedAt)=date('now','localtime')
             order by discountPercent desc`)
  }
  return q(`select id, slug, asin, title, salePrice, originalPrice, discountPercent, stockStatus, status, storeUrl
           from deals where storeId='amazon' and status='published' order by discountPercent desc`)
}

function rawHints(html: string) {
  const textPrice: string[] = []
  for (const m of html.matchAll(/class="a-text-price"[^>]*>[\s\S]{0,400}?class="a-offscreen">\s*([\d.,]+)\s*€/gi)) {
    textPrice.push(m[1])
  }
  const mentions = {
    pvpr: /PVPR|Precio recomendado|Precio mediano/i.test(html),
    otherSellers: /Ver todas las opciones de compra|Otros vendedores/i.test(html),
    captcha: /Introduce los caracteres|Escribe los caracteres|no es un robot/i.test(html),
  }
  return { textPrice: [...new Set(textPrice)].slice(0, 6), mentions }
}

type Result = {
  asin: string
  slug: string
  db: { price: number; original: number; discount: number; stock: string }
  page: { price: number | null; original: number | null; stock: string; len: number; title: string } | null
  verdict: 'ok' | 'precio' | 'tachado' | 'bloqueado' | 'sin-precio'
  hints?: ReturnType<typeof rawHints>
}

async function fetchHtml(asin: string): Promise<{ html: string; status: number }> {
  const url = `https://www.amazon.es/dp/${asin}?th=1&psc=1`
  const res = await fetch(url, {
    headers: {
      'User-Agent': getNextUserAgent(),
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8',
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(20000),
  })
  return { html: await res.text(), status: res.status }
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

async function main() {
  let deals = await loadDeals()
  deals = deals.filter(d => d.asin)
  if (limit) deals = deals.slice(0, limit)
  console.log(`Verificando ${deals.length} fichas de Amazon (delay ${delay}ms)\n`)

  const results: Result[] = []
  for (const [i, d] of deals.entries()) {
    let r: Result
    try {
      const { html, status } = await fetchHtml(d.asin)
      const parsed = status === 200 ? parseAmazonPage(html) : null
      const title = (html.match(/<title[^>]*>([^<]+)</i)?.[1] || '').slice(0, 70)
      const blocked = html.length < 120000
      r = {
        asin: d.asin,
        slug: d.slug,
        db: { price: d.salePrice, original: d.originalPrice, discount: d.discountPercent, stock: d.stockStatus },
        page: { price: parsed?.price ?? null, original: parsed?.originalPrice ?? null, stock: parsed?.stock ?? '?', len: html.length, title },
        verdict: blocked ? 'bloqueado' : !parsed ? 'sin-precio' : 'ok',
        hints: rawHints(html),
      }
      if (!blocked && parsed) {
        const priceDiff = Math.abs(parsed.price - d.salePrice) >= 0.02
        const lostOriginal = d.discountPercent > 0 && !parsed.originalPrice
        const gainedOriginal = parsed.originalPrice && d.discountPercent === 0
        if (priceDiff) r.verdict = 'precio'
        else if (lostOriginal || gainedOriginal) r.verdict = 'tachado'
      }
    } catch (e) {
      r = {
        asin: d.asin,
        slug: d.slug,
        db: { price: d.salePrice, original: d.originalPrice, discount: d.discountPercent, stock: d.stockStatus },
        page: null,
        verdict: 'bloqueado',
      }
    }
    results.push(r)
    const p = r.page
    console.log(
      `${String(i + 1).padStart(2)}. ${r.verdict.toUpperCase().padEnd(10)} ${r.asin} | BD ${r.db.price}/${r.db.original} (${r.db.discount}%)` +
      (p ? ` | ficha ${p.price ?? '-'}/${p.original ?? '-'} (${p.len}b)` : ' | fetch KO') +
      ` | ${r.slug.slice(0, 45)}`,
    )
    if (i < deals.length - 1) await sleep(delay)
  }

  fs.mkdirSync('data', { recursive: true })
  fs.writeFileSync(jsonPath, JSON.stringify(results, null, 2))
  const counts = results.reduce<Record<string, number>>((acc, r) => ({ ...acc, [r.verdict]: (acc[r.verdict] || 0) + 1 }), {})
  console.log('\nResumen:', JSON.stringify(counts))
  console.log('Informe:', jsonPath)
}

main().catch(e => {
  console.error(e)
  process.exit(1)
})
