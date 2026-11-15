// PROPÓSITO: podar el catálogo de deals publicados que no aportan nada: fichas a 0%
//            de descuento, tickets bajos (<20 €) y antiguas, sin clics ni menciones en
//            posts. Pasa a `draft` (nunca borra) en local y Turso emparejando por slug.
// FECHA: 2026-11-15
// USO: npx tsx scripts/prune-deals.ts [--apply] [--days 30] [--min-price 20] [--min-discount 10]
//      Sin --apply hace dry-run y escribe data/prune-deals-<fecha>.json con la lista
//      (sirve de rollback: UPDATE deals SET status='published' WHERE slug IN (...)).
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient, type Client } from '@libsql/client'
import { writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'

const APPLY = process.argv.includes('--apply')

function arg(name: string, fallback: number): number {
  const i = process.argv.indexOf(`--${name}`)
  if (i < 0) return fallback
  const v = Number(process.argv[i + 1])
  return Number.isFinite(v) ? v : fallback
}

const DAYS = arg('days', 30)
const MIN_PRICE = arg('min-price', 20)
const MIN_DISCOUNT = arg('min-discount', 10)

interface DealRow {
  slug: string
  title: string
  storeId: string
  category: string
  salePrice: number
  discountPercent: number
  featured: number
  publishedAt: string
  status: string
}

interface Protected {
  postSlugs: Set<string>
  clickedSlugs: Set<string>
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

/** Slugs citados en posts publicados via PRODUCTS_DATA / enlaces internos. */
async function loadPostSlugs(db: Client): Promise<Set<string>> {
  const slugs = new Set<string>()
  const res = await db.execute(`SELECT content FROM posts WHERE status = 'published'`)
  for (const row of res.rows) {
    const content = String(row.content ?? '')
    for (const m of content.matchAll(/"slug"\s*:\s*"([^"]+)"/g)) slugs.add(m[1])
    for (const m of content.matchAll(/\/deals\/([a-z0-9-]+)/g)) slugs.add(m[1])
  }
  return slugs
}

/**
 * Slugs con clics registrados. Se resuelven por slug (JOIN) y no por id: los IDs de
 * local y Turso no coinciden, y los clics solo existen en Turso.
 */
async function loadClickedSlugs(db: Client): Promise<Set<string>> {
  const slugs = new Set<string>()
  try {
    const res = await db.execute(
      `SELECT DISTINCT d.slug FROM click_tracking c JOIN deals d ON d.id = c.dealId`,
    )
    for (const row of res.rows) slugs.add(String(row.slug))
  } catch {
    // tabla ausente o vacía: sin clics que proteger
  }
  return slugs
}

async function loadProtected(db: Client, extraClicked?: Set<string>, extraPostSlugs?: Set<string>): Promise<Protected> {
  const postSlugs = await loadPostSlugs(db)
  for (const slug of extraPostSlugs ?? []) postSlugs.add(slug)
  const clickedSlugs = await loadClickedSlugs(db)
  for (const slug of extraClicked ?? []) clickedSlugs.add(slug)
  return { postSlugs, clickedSlugs }
}

/** Motivo por el que una ficha se queda publicada (null = candidata a borrador). */
function keepReason(d: DealRow, p: Protected): string | null {
  if (p.postSlugs.has(d.slug)) return 'citada en un post'
  if (Number(d.discountPercent) >= MIN_DISCOUNT) return `descuento >= ${MIN_DISCOUNT}%`
  if (Number(d.salePrice) >= 60) return 'ticket >= 60 EUR'
  if (Number(d.featured) === 1) return 'destacada en portada'
  if (p.clickedSlugs.has(d.slug)) return 'tiene clics'
  const age = (Date.now() - new Date(d.publishedAt).getTime()) / 86400000
  if (age <= DAYS) return `reciente (<= ${DAYS} d)`
  return null
}

function dropReason(d: DealRow): string {
  const price = Number(d.salePrice)
  const disc = Number(d.discountPercent)
  const parts: string[] = []
  parts.push(disc === 0 ? '0% descuento' : `${disc}% descuento`)
  parts.push(`${price.toFixed(2)} EUR`)
  if (price < MIN_PRICE) parts.push('ticket bajo')
  return parts.join(' · ')
}

async function main() {
  loadProdEnv()

  const local = createClient({ url: 'file:data/pescatch.db' })
  const turso = createClient({
    url: process.env.TURSO_DATABASE_URL!,
    authToken: process.env.TURSO_AUTH_TOKEN,
  })

  const localRows = await local.execute(
    `SELECT id, slug, title, storeId, category, salePrice, discountPercent, featured, publishedAt, status
     FROM deals WHERE status = 'published'`,
  )
  // Los clics viven en Turso (local casi siempre está vacío): se protegen en ambos.
  // Igual con los posts: hay posts publicados solo en Turso, y su slug debe proteger
  // el deal en local (si no, se despublica una ficha que un post enlaza).
  const tursoClicks = await loadClickedSlugs(turso)
  const tursoPostSlugs = await loadPostSlugs(turso)
  const localProtected = await loadProtected(local, tursoClicks, tursoPostSlugs)

  const candidates: DealRow[] = []
  const kept: { deal: DealRow; reason: string }[] = []

  for (const row of localRows.rows) {
    const deal = row as unknown as DealRow & { id: string }
    const reason = keepReason(deal, localProtected)
    if (reason) kept.push({ deal, reason })
    else candidates.push(deal)
  }

  // ---------- informe ----------
  console.log('=== PODA DE CATÁLOGO (local) ===')
  console.log(`Publicados: ${localRows.rows.length}`)
  console.log(`Se quedan: ${kept.length}`)
  console.log(`A borrador: ${candidates.length}`)

  const byKept = new Map<string, number>()
  for (const k of kept) byKept.set(k.reason, (byKept.get(k.reason) || 0) + 1)
  console.log('\nMotivos para quedarse:')
  for (const [reason, n] of [...byKept.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`  - ${reason}: ${n}`)
  }

  const zero = candidates.filter(c => Number(c.discountPercent) === 0).length
  const cheap = candidates.filter(c => Number(c.salePrice) < MIN_PRICE).length
  console.log(`\nDe las ${candidates.length} candidatas: ${zero} a 0% · ${cheap} por debajo de ${MIN_PRICE} EUR`)

  const byCategory = new Map<string, number>()
  for (const c of candidates) byCategory.set(c.category, (byCategory.get(c.category) || 0) + 1)
  console.log('Por categoría:')
  for (const [cat, n] of [...byCategory.entries()].sort((a, b) => b[1] - a[1])) {
    console.log(`  - ${cat}: ${n}`)
  }

  console.log('\nListado completo:')
  for (const c of candidates.sort((a, b) => Number(a.salePrice) - Number(b.salePrice))) {
    console.log(`  ${String(Number(c.salePrice).toFixed(2)).padStart(7)} EUR · ${dropReason(c).padEnd(38)} · ${c.storeId.padEnd(10)} · ${c.slug}`)
  }

  // ---------- informe para rollback ----------
  const stamp = new Date().toISOString().slice(0, 10)
  const dir = join(process.cwd(), 'data')
  mkdirSync(dir, { recursive: true })
  const reportPath = join(dir, `prune-deals-${stamp}.json`)
  writeFileSync(reportPath, JSON.stringify({
    generatedAt: new Date().toISOString(),
    criteria: { days: DAYS, minPrice: MIN_PRICE, minDiscount: MIN_DISCOUNT },
    toDraft: candidates.map(c => ({ slug: c.slug, title: c.title, salePrice: c.salePrice, discountPercent: c.discountPercent, category: c.category })),
    kept: kept.map(k => ({ slug: k.deal.slug, reason: k.reason })),
  }, null, 2), 'utf8')
  console.log(`\nInforme: ${reportPath}`)

  if (!APPLY) {
    console.log('\n(DRY-RUN: usa --apply para pasar estas fichas a draft en local y Turso)')
    return
  }

  // ---------- aplicar ----------
  const slugs = candidates.map(c => c.slug)
  let localUpdated = 0
  for (const slug of slugs) {
    const r = await local.execute({
      sql: `UPDATE deals SET status='draft', updatedAt=datetime('now') WHERE slug=? AND status='published'`,
      args: [slug],
    })
    localUpdated += r.rowsAffected
  }

  // Turso: los IDs divergen de local, se empareja siempre por slug.
  let tursoUpdated = 0
  const missingInTurso: string[] = []
  for (const slug of slugs) {
    const r = await turso.execute({
      sql: `UPDATE deals SET status='draft', updatedAt=datetime('now') WHERE slug=? AND status='published'`,
      args: [slug],
    })
    if (r.rowsAffected > 0) tursoUpdated += r.rowsAffected
    else missingInTurso.push(slug)
  }

  console.log(`\n✅ A borrador: ${localUpdated} local · ${tursoUpdated} Turso`)
  if (missingInTurso.length > 0) {
    console.log(`ℹ️  ${missingInTurso.length} slugs no estaban publicados en Turso (normal si venían de un sync pendiente)`)
  }
  console.log(`\nRollback: UPDATE deals SET status='published' WHERE slug IN (...);  lista en ${reportPath}`)
}

main().catch(e => { console.error(e); process.exit(1) })
