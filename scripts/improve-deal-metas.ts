// PROPÓSITO: generar metaTitle/metaDescription de fichas publicadas que no las tienen,
//            priorizando las que tienen clics y descuento real. Plantillas deterministas,
//            sin claims inventados. Dry-run por defecto; --apply escribe en local y, con --prod, en Turso.
// FECHA: 2026-12-13
// Uso: npx tsx scripts/improve-deal-metas.ts [--limit N] [--all] [--apply] [--prod]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'
import type { Client } from '@libsql/client'
import path from 'path'
import { categorizeProduct } from '../src/lib/scraping-utils/categorizer'

function loadProdEnv() {
  const prod = config({ path: '.env.vercel' }).parsed || {}
  for (const [key, value] of Object.entries(prod)) {
    if (value !== '' && process.env[key] === undefined) process.env[key] = value
  }
}

loadProdEnv()

type DealRow = {
  id: string
  slug: string
  title: string
  salePrice: number
  originalPrice: number
  discountPercent: number
  category: string
  storeId: string
  updatedAt: string
  metaTitle: string | null
  metaDescription: string | null
  technicalSpecs: string | null
  review: string | null
}

/** Cómo se nombra la categoría en una frase ("carrete de pesca en Amazon…"). */
const CATEGORY_NOUN: Record<string, string> = {
  carretes: 'carrete de pesca',
  canas: 'caña de pesca',
  senuelos: 'señuelo',
  accesorios: 'accesorio de pesca',
  ropa: 'ropa técnica de pesca',
  nautica: 'equipo náutico',
}

/** Palabras que dejan una frase colgando si el título se corta justo detrás. */
const DANGLING = /[\s\-–—]+(?:de|del|con|para|por|y|e|en|la|el|los|las|un|una|al|a|o)$/i

function localDb(): Client {
  return createClient({ url: 'file:///' + path.resolve('data', 'pescatch.db').replace(/\\/g, '/') })
}

function prodDb(): Client | null {
  if (!process.env.TURSO_DATABASE_URL) return null
  return createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN })
}

function formatPrice(n: number): string {
  return `${n.toFixed(2).replace('.', ',')} €`
}

// Recorta el título al primer separador editorial y limita a `max` caracteres sin
// cortar palabras ni dejar conectores colgando ("… Combinación de").
function shortTitle(title: string, max = 46): string {
  const segments = title
    .split(/\s+[—–|]\s+|\s+-\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
  // Títulos que empiezan solo con la marca ("Rapala — Alicates …"): el primer
  // segmento no identifica el producto, así que se acumulan hasta tener texto útil.
  let acc = segments[0] ?? title.trim()
  for (let i = 1; i < segments.length && acc.length < 18; i++) {
    const candidate = `${acc} — ${segments[i]}`
    if (candidate.length > max) break
    acc = candidate
  }

  acc = acc.replace(/[\s\-–—]+$/, '')
  if (acc.length > max) {
    const cut = acc.slice(0, max)
    const lastSpace = cut.lastIndexOf(' ')
    acc = (lastSpace > max * 0.55 ? cut.slice(0, lastSpace) : cut).trim()
  }
  // Quita conectores finales y de nuevo separadores sueltos.
  let prev = ''
  while (prev !== acc) {
    prev = acc
    acc = acc.replace(DANGLING, '').replace(/[\s\-–—]+$/, '').trim()
  }
  return acc || title.trim().slice(0, max)
}

function clamp(text: string, max = 160): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const lastSpace = cut.lastIndexOf(' ')
  return (cut.slice(0, lastSpace) > '' ? cut.slice(0, lastSpace) : cut).replace(/[.,;:]$/, '') + '…'
}

function buildMeta(deal: DealRow): { metaTitle: string; metaDescription: string } {
  const short = shortTitle(deal.title)
  const store = deal.storeId === 'amazon' ? 'Amazon' : deal.storeId === 'aliexpress' ? 'AliExpress' : deal.storeId

  // La categoría de la ficha manda: es la que ve el usuario en la miga y el listado,
  // así que la meta no debe contradecir la página. El categorizador solo rellena huecos.
  const guessed = categorizeProduct(deal.title)
  const noun = CATEGORY_NOUN[deal.category] ?? CATEGORY_NOUN[guessed] ?? 'producto de pesca'

  const metaTitle = `${short} — ${formatPrice(deal.salePrice)}`

  const hasDiscount = deal.originalPrice > deal.salePrice && deal.discountPercent > 0
  const pricePart = hasDiscount
    ? `${formatPrice(deal.salePrice)} (antes ${formatPrice(deal.originalPrice)}, -${deal.discountPercent} %)`
    : `${formatPrice(deal.salePrice)}, a precio de ficha`

  const hasSpecs = Boolean(deal.technicalSpecs && deal.technicalSpecs !== '' && deal.technicalSpecs !== '{}')
  const hasReview = Boolean(deal.review && String(deal.review).trim().length > 0)
  const base = `${short}, ${noun} en ${store} por ${pricePart}.`

  // La descripción de Google se corta hacia los 158 caracteres: se elige el cierre
  // más informativo que quepa entero, nunca se recorta a mitad de palabra.
  const tails = [
    ...(hasSpecs && hasReview ? [' Especificaciones, análisis y alternativas en PesCatch.'] : []),
    ...(hasReview ? [' Análisis y alternativas en PesCatch.'] : []),
    ' Precio contrastado contra la ficha de la tienda.',
    ' Ficha y alternativas en PesCatch.',
  ]
  const metaDescription =
    tails.map((t) => base + t).find((text) => text.length <= 158) ??
    clamp(tails[tails.length - 1] ? base + tails[tails.length - 1] : base, 158)

  return { metaTitle, metaDescription: metaDescription.trim() }
}

async function clickSlugs(): Promise<Set<string>> {
  if (!process.env.TURSO_DATABASE_URL) return new Set()
  try {
    const prod = prodDb()
    if (!prod) return new Set()
    const res = await prod.execute(`
      SELECT DISTINCT d.slug
      FROM click_tracking ct
      JOIN deals d ON d.id = ct.dealId
      WHERE d.slug IS NOT NULL
    `)
    return new Set(res.rows.map((r) => String(r.slug)))
  } catch {
    return new Set()
  }
}

/**
 * Espeja a Turso las metas que ya están en local pero no en producción (por ejemplo
 * si un espejado se cortó a medias). Compara por slug y solo escribe lo que difiere.
 */
async function resyncProd(apply: boolean) {
  const pdb = prodDb()
  if (!pdb) {
    console.error('TURSO_DATABASE_URL no está definido')
    process.exit(1)
  }
  const ldb = localDb()
  const [l, p] = await Promise.all([
    ldb.execute("SELECT slug, metaTitle, metaDescription, updatedAt FROM deals WHERE status = 'published'"),
    pdb.execute("SELECT slug, metaTitle, metaDescription FROM deals WHERE status = 'published'"),
  ])
  const prodBySlug = new Map(p.rows.map((r) => [String(r.slug), r]))
  const pending = l.rows.filter((r) => {
    const t = prodBySlug.get(String(r.slug))
    if (!t) return false
    return String(r.metaTitle ?? '') !== String(t.metaTitle ?? '') || String(r.metaDescription ?? '') !== String(t.metaDescription ?? '')
  })

  console.log(`=== improve-deal-metas RESYNC (${apply ? 'APPLY' : 'DRY-RUN'}) — ${pending.length} fichas con metas distintas ===`)
  for (const r of pending.slice(0, 10)) console.log(`  · ${String(r.slug)} | ${String(r.metaTitle ?? '').slice(0, 60)}`)

  if (!apply) {
    console.log('\n[DRY-RUN] Añade --apply para espejar.')
    return
  }

  let mirrored = 0
  for (const r of pending) {
    let attempt = 0
    for (;;) {
      try {
        const res = await pdb.execute({
          sql: 'UPDATE deals SET metaTitle = ?, metaDescription = ?, updatedAt = ? WHERE slug = ?',
          args: [r.metaTitle ?? null, r.metaDescription ?? null, r.updatedAt ?? new Date().toISOString(), String(r.slug)],
        })
        mirrored += res.rowsAffected
        break
      } catch (e) {
        attempt++
        if (attempt >= 3) throw e
        await new Promise((res) => setTimeout(res, 500 * attempt))
      }
    }
  }
  console.log(`Turso actualizado por slug: ${mirrored}`)
}

async function main() {
  const args = process.argv.slice(2)
  const apply = args.includes('--apply')
  const prod = args.includes('--prod')
  const all = args.includes('--all')

  if (args.includes('--resync')) {
    await resyncProd(apply)
    return
  }
  const limitArg = args.find((a) => a.startsWith('--limit='))
  const limit = limitArg ? Number(limitArg.split('=')[1]) : 40

  const db = localDb()
  const where = all
    ? "status = 'published'"
    : "status = 'published' AND (metaTitle IS NULL OR metaTitle = '' OR metaDescription IS NULL OR metaDescription = '')"

  const res = await db.execute(
    `SELECT id, slug, title, salePrice, originalPrice, discountPercent, category, storeId, updatedAt, metaTitle, metaDescription, technicalSpecs, review
     FROM deals WHERE ${where}`,
  )
  const deals = res.rows as unknown as DealRow[]

  const clicks = await clickSlugs()
  deals.sort((a, b) => {
    const ca = clicks.has(a.slug) ? 1 : 0
    const cb = clicks.has(b.slug) ? 1 : 0
    if (ca !== cb) return cb - ca
    if (b.discountPercent !== a.discountPercent) return b.discountPercent - a.discountPercent
    return String(b.updatedAt).localeCompare(String(a.updatedAt))
  })

  const selected = deals.slice(0, limit)
  console.log(`=== improve-deal-metas (${apply ? 'APPLY' : 'DRY-RUN'}) — ${selected.length}/${deals.length} fichas ===`)

  const updates: { deal: DealRow; metaTitle: string; metaDescription: string }[] = []
  for (const deal of selected) {
    const meta = buildMeta(deal)
    updates.push({ deal, ...meta })
    console.log(`\n[${deal.slug}]`)
    console.log(`  T: ${meta.metaTitle} (${meta.metaTitle.length})`)
    console.log(`  D: ${meta.metaDescription} (${meta.metaDescription.length})`)
  }

  if (!apply) {
    console.log('\n[DRY-RUN] Añade --apply para escribir. Añade --prod para espejar a Turso por slug.')
    return
  }

  const now = new Date().toISOString()
  for (const u of updates) {
    await db.execute({
      sql: 'UPDATE deals SET metaTitle = ?, metaDescription = ?, updatedAt = ? WHERE id = ?',
      args: [u.metaTitle, u.metaDescription, now, u.deal.id],
    })
  }
  console.log(`\nLocal actualizado: ${updates.length}`)

  if (prod) {
    const pdb = prodDb()
    if (!pdb) {
      console.error('--prod pedido pero TURSO_DATABASE_URL no está definido')
      process.exit(1)
    }
    let mirrored = 0
    for (const u of updates) {
      let attempt = 0
      let ok = false
      while (!ok && attempt < 3) {
        try {
          const r = await pdb.execute({
            sql: 'UPDATE deals SET metaTitle = ?, metaDescription = ?, updatedAt = ? WHERE slug = ?',
            args: [u.metaTitle, u.metaDescription, now, u.deal.slug],
          })
          mirrored += r.rowsAffected
          ok = true
        } catch (e) {
          attempt++
          if (attempt >= 3) throw e
          await new Promise((r) => setTimeout(r, 500 * attempt))
        }
      }
    }
    console.log(`Turso actualizado por slug: ${mirrored}`)
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
