// PROPÓSITO: rellenar review/pros/contras de fichas YA publicadas usando la IA de Groq,
//            a partir de la ficha real de Amazon (features + descripción) o de los datos
//            que ya hay en la BD. No inventa: si no hay datos de origen, se salta la ficha.
// FECHA: 2026-11-15
// USO: npx tsx scripts/enrich-published.ts [--limit 10] [--only slug1,slug2] [--min-price 40] [--apply]
//      Sin --apply hace dry-run: imprime la salida de la IA y escribe
//      data/enrich-published-<fecha>.json para revisarla antes de tocar nada.
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient, type Client } from '@libsql/client'
import { writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'
import { enrichWithAI } from '../src/lib/enrich-ai'

const APPLY = process.argv.includes('--apply')

function arg(name: string, fallback: number): number {
  const i = process.argv.indexOf(`--${name}`)
  if (i < 0) return fallback
  const v = Number(process.argv[i + 1])
  return Number.isFinite(v) ? v : fallback
}

function argList(name: string): string[] {
  const i = process.argv.indexOf(`--${name}`)
  if (i < 0) return []
  return (process.argv[i + 1] || '').split(',').map(s => s.trim()).filter(Boolean)
}

const LIMIT = arg('limit', 10)
const MIN_PRICE = arg('min-price', 40)
const ONLY = argList('only')

/** Relleno que este proyecto ya decidió no volver a publicar. */
const BANNED = [
  /garant[íi]a no especificada/i,
  /accesorios no incluidos/i,
  /disponibilidad limitada$/i,
  /marca reconocida/i,
  /descatalogad/i,
]

interface DealRow {
  slug: string
  title: string
  brand: string | null
  category: string
  storeId: string
  asin: string | null
  description: string
  technicalSpecs: string
  pros: string
  cons: string
  review: string
  salePrice: number
}

interface Preview {
  slug: string
  title: string
  source: 'amazon' | 'db'
  review: string
  pros: string[]
  cons: string[]
  technicalSpecs: Record<string, string>
  skipped?: string
}

function loadProdEnv() {
  for (const file of ['.env.vercel', '.env.local']) {
    const parsed = config({ path: file }).parsed || {}
    for (const [k, v] of Object.entries(parsed)) {
      if (v && process.env[k] === undefined) process.env[k] = v
    }
  }
  if (!process.env.TURSO_DATABASE_URL) {
    console.error('TURSO_DATABASE_URL no definido (.env.vercel / .env.local)')
    process.exit(1)
  }
}

function parseJson<T>(raw: unknown, fallback: T): T {
  try {
    return JSON.parse(String(raw ?? '')) as T
  } catch {
    return fallback
  }
}

function cleanList(items: string[]): string[] {
  return items
    .map(s => String(s).trim())
    .filter(s => s.length > 12 && !BANNED.some(re => re.test(s)))
}

async function pickDeals(db: Client): Promise<DealRow[]> {
  const where = [
    "status = 'published'",
    "(review IS NULL OR review = '')",
    "(pros IS NULL OR pros = '[]' OR pros = '')",
    'COALESCE(salePrice, 0) >= ?',
  ]
  const args: (string | number)[] = [MIN_PRICE]

  if (ONLY.length > 0) {
    where.push(`slug IN (${ONLY.map(() => '?').join(',')})`)
    args.push(...ONLY)
  }

  const res = await db.execute({
    sql: `SELECT slug, title, brand, category, storeId, asin, description, technicalSpecs, pros, cons, review, salePrice
          FROM deals WHERE ${where.join(' AND ')}
          ORDER BY salePrice DESC LIMIT ?`,
    args: [...args, LIMIT],
  })
  return res.rows as unknown as DealRow[]
}

async function enrichOne(deal: DealRow): Promise<Preview> {
  const base: Preview = {
    slug: deal.slug,
    title: deal.title,
    source: 'db',
    review: '',
    pros: [],
    cons: [],
    technicalSpecs: {},
  }

  let description = String(deal.description || '')
  let features: string[] = []
  let brand = String(deal.brand || '')
  let specs = parseJson<Record<string, string>>(deal.technicalSpecs, {})

  if (deal.storeId === 'amazon' && deal.asin) {
    const { scrapeAmazonDetails } = await import('./discover/amazon')
    const details = await scrapeAmazonDetails(deal.asin)
    if (details.description || details.features.length > 0) {
      base.source = 'amazon'
      description = details.description || description
      features = details.features
      brand = details.brand || brand
    }
  }

  // Sin datos de origen no se llama a la IA: lo único que podría hacer es inventar.
  if (!description && features.length === 0 && Object.keys(specs).length === 0) {
    base.skipped = 'sin descripción, features ni specs de origen'
    return base
  }

  const ai = await enrichWithAI({
    title: deal.title,
    brand,
    description,
    features,
    specs,
    category: deal.category,
  })

  if (!ai) {
    base.skipped = 'la IA no devolvió JSON válido'
    return base
  }

  const review = ai.review.trim()
  const pros = cleanList(ai.pros)
  const cons = cleanList(ai.cons)

  if (review.length < 80 || pros.length < 2 || cons.length < 1) {
    base.skipped = `salida floja (review ${review.length} chars, ${pros.length} pros, ${cons.length} contras)`
    return base
  }

  return { ...base, review, pros, cons, technicalSpecs: ai.technicalSpecs || {} }
}

async function applyPreview(db: Client, p: Preview): Promise<number> {
  const r = await db.execute({
    sql: `UPDATE deals SET review = ?, pros = ?, cons = ?, updatedAt = datetime('now')
          WHERE slug = ? AND (review IS NULL OR review = '')`,
    args: [p.review, JSON.stringify(p.pros), JSON.stringify(p.cons), p.slug],
  })
  return r.rowsAffected
}

async function main() {
  loadProdEnv()
  const local = createClient({ url: 'file:data/pescatch.db' })
  const turso = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN,
  })

  const deals = await pickDeals(turso)
  console.log(`Fichas candidatas (publicadas, sin análisis, >= ${MIN_PRICE} EUR): ${deals.length}`)

  const previews: Preview[] = []
  for (const deal of deals) {
    console.log(`\n→ ${deal.slug.slice(0, 70)} (${deal.salePrice} EUR)`)
    const p = await enrichOne(deal)
    previews.push(p)

    if (p.skipped) {
      console.log(`  ⚠️  saltada: ${p.skipped}`)
      continue
    }

    console.log(`  REVIEW: ${p.review}`)
    console.log(`  PROS:   ${p.pros.join(' | ')}`)
    console.log(`  CONTRAS:${' '}${p.cons.join(' | ')}`)
  }

  const dir = join(process.cwd(), 'data')
  mkdirSync(dir, { recursive: true })
  const reportPath = join(dir, `enrich-published-${new Date().toISOString().slice(0, 10)}.json`)
  writeFileSync(reportPath, JSON.stringify({
    generatedAt: new Date().toISOString(),
    criteria: { limit: LIMIT, minPrice: MIN_PRICE, only: ONLY },
    previews,
  }, null, 2), 'utf8')
  console.log(`\nInforme: ${reportPath}`)

  const ready = previews.filter(p => !p.skipped)
  console.log(`Listas para aplicar: ${ready.length} · saltadas: ${previews.length - ready.length}`)

  if (!APPLY) {
    console.log('\n(DRY-RUN: revisa el informe y repite con --apply)')
    return
  }

  let localUpdated = 0
  let tursoUpdated = 0
  for (const p of ready) {
    localUpdated += await applyPreview(local, p)
    tursoUpdated += await applyPreview(turso, p)
  }
  console.log(`\n✅ Aplicado: ${localUpdated} local · ${tursoUpdated} Turso`)
}

main().catch(e => { console.error(e); process.exit(1) })
