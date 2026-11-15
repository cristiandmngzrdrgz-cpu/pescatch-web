// PROPÓSITO: limpiar el relleno generado por el enriquecimiento heurístico antiguo:
//            pros/contras de plantilla ("Marca reconocida", "Garantía no especificada",
//            "Accesorios no incluidos"...) y reviews que eran un copia-pega de la
//            descripción de Amazon ("Destaca por Descatalogado por el fabricante").
// FECHA: 2026-11-15
// USO: npx tsx scripts/cleanup-generic-enrichment.ts [--apply]
//      Sin --apply hace dry-run. Toca local y Turso.
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient, type Client } from '@libsql/client'

const APPLY = process.argv.includes('--apply')

/** Frases que el generador antiguo metía siempre, dijera lo que dijera la ficha. */
const GENERIC = [
  'Marca reconocida',
  'Garantía no especificada',
  'Accesorios no incluidos',
  'Disponibilidad limitada',
  'Buena relación calidad-precio',
  'Producto especializado para pesca',
]

/** Reviews que son la descripción de Amazon copiada, no un análisis. */
const GARBAGE_REVIEW = [
  /^destaca por/i,
  /descatalogado por el fabricante/i,
  /producto de pesca con buena relación calidad-precio\.?$/i,
]

function loadProdEnv() {
  for (const file of ['.env.vercel', '.env.local']) {
    const parsed = config({ path: file }).parsed || {}
    for (const [k, v] of Object.entries(parsed)) {
      if (v && process.env[k] === undefined) process.env[k] = v
    }
  }
  if (!process.env.TURSO_DATABASE_URL) {
    console.error('TURSO_DATABASE_URL no definido')
    process.exit(1)
  }
}

interface Plan {
  slug: string
  prosBefore: string[]
  consBefore: string[]
  prosAfter: string[]
  consAfter: string[]
  reviewCleared: boolean
}

function planFor(row: Record<string, unknown>): Plan | null {
  const pros = JSON.parse(String(row.pros || '[]')) as string[]
  const cons = JSON.parse(String(row.cons || '[]')) as string[]
  const review = String(row.review || '')

  const prosAfter = pros.filter(p => !GENERIC.some(g => p.startsWith(g)))
  const consAfter = cons.filter(c => !GENERIC.some(g => c.startsWith(g)))
  const reviewCleared = review.length > 0 && GARBAGE_REVIEW.some(re => re.test(review.trim()))

  const changed =
    prosAfter.length !== pros.length ||
    consAfter.length !== cons.length ||
    reviewCleared
  if (!changed) return null

  return {
    slug: String(row.slug),
    prosBefore: pros,
    consBefore: cons,
    prosAfter,
    consAfter,
    reviewCleared,
  }
}

async function run(db: Client, label: string) {
  const res = await db.execute(`SELECT slug, pros, cons, review FROM deals`)
  const plans: Plan[] = []
  for (const row of res.rows) {
    const p = planFor(row as Record<string, unknown>)
    if (p) plans.push(p)
  }

  const removedPros = plans.reduce((n, p) => n + (p.prosBefore.length - p.prosAfter.length), 0)
  const removedCons = plans.reduce((n, p) => n + (p.consBefore.length - p.consAfter.length), 0)
  const clearedReviews = plans.filter(p => p.reviewCleared).length

  console.log(`\n=== ${label} ===`)
  console.log(`Fichas afectadas: ${plans.length}`)
  console.log(`Pros genéricos fuera: ${removedPros} · Contras genéricas fuera: ${removedCons} · Reviews vaciadas: ${clearedReviews}`)

  for (const p of plans.slice(0, 15)) {
    const bits: string[] = []
    if (p.prosBefore.length !== p.prosAfter.length) bits.push(`pros ${p.prosBefore.length}→${p.prosAfter.length}`)
    if (p.consBefore.length !== p.consAfter.length) bits.push(`cons ${p.consBefore.length}→${p.consAfter.length}`)
    if (p.reviewCleared) bits.push('review fuera')
    console.log(`  - ${p.slug.slice(0, 60)} (${bits.join(', ')})`)
  }
  if (plans.length > 15) console.log(`  … y ${plans.length - 15} más`)

  if (APPLY) {
    for (const p of plans) {
      await db.execute({
        sql: `UPDATE deals SET pros=?, cons=?, review=CASE WHEN ?=1 THEN '' ELSE review END, updatedAt=datetime('now') WHERE slug=?`,
        args: [JSON.stringify(p.prosAfter), JSON.stringify(p.consAfter), p.reviewCleared ? 1 : 0, p.slug],
      })
    }
    console.log(`✅ Aplicado en ${label}: ${plans.length} fichas`)
  }

  // Fichas que la ficha de Amazon marca como descatalogadas: decisión manual.
  const disc = await db.execute(
    `SELECT slug, status FROM deals WHERE lower(review) LIKE '%descatalogad%' OR lower(description) LIKE '%descatalogad%'`,
  )
  if (disc.rows.length > 0) {
    console.log('\n  Fichas que mencionan "descatalogado" (revisar a mano):')
    for (const r of disc.rows) console.log(`   [${r.status}] ${r.slug}`)
  }

  return plans.length
}

async function main() {
  loadProdEnv()
  const local = createClient({ url: 'file:data/pescatch.db' })
  const turso = createClient({ url: process.env.TURSO_DATABASE_URL!, authToken: process.env.TURSO_AUTH_TOKEN })

  await run(local, 'LOCAL')
  await run(turso, 'TURSO')

  if (!APPLY) console.log('\n(DRY-RUN: usa --apply para escribir en local y Turso)')
}

main().catch(e => { console.error(e); process.exit(1) })
