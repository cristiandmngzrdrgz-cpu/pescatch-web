// PROPÓSITO: Sanear el escaparate de fichas antes de Black Friday.
//            1) Quita de technicalSpecs las claves inventadas por la IA
//               ("Valoración: 5 estrellas", "Estado: Descatalogado", "Reviewer"...).
//            2) Quita pros/cons de plantilla ("Garantía no especificada",
//               "Accesorios no incluidos", "Marca reconocida: X", "5 estrellas"...).
//            3) Despublica el único deal published en out_of_stock (Yo-Zuri).
//            Escribe en DB local, Google Sheet y Turso: si solo se limpia la DB,
//            el siguiente sync devuelve los pros/cons desde la hoja.
//            Idempotente y dry-run por defecto.
// FECHA: 2026-11-26
// USO: npx tsx scripts/fix-showcase-quality.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'
import { getDb } from '../src/lib/db'
import { readAllRows, updateCell } from '../src/lib/sync/google-sheets-client'

const APPLY = process.argv.includes('--apply')
const SHEET_DELAY_MS = 1100

const UNPUBLISH_SLUGS = ['yo-zuri-crystal-deep-diver-110---seuelo-pesca']

function norm(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&lrm;|&rlm;/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
}

const SPEC_KEY_DROP = /^(valoracion|calificacion|rating|reviewer|valoracion en amazon(\.es)?)$/
const SPEC_VALUE_DROP = /(descatalogad|no disponible|^no especificad|^5 estrellas|^-$|^$)/

function cleanSpecs(raw: string): { value: string; removed: string[] } {
  const removed: string[] = []
  if (!raw || !raw.trim() || raw.trim() === '{}') return { value: raw, removed }
  let parsed: Record<string, unknown>
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { value: raw, removed }
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return { value: raw, removed }

  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(parsed)) {
    const k = String(key).replace(/&lrm;|&rlm;/gi, '').trim()
    const v = String(value ?? '').replace(/&lrm;|&rlm;/gi, '').trim()
    if (!k || !v) {
      removed.push(`${k || '(vacío)'}: ${v}`)
      continue
    }
    if (SPEC_KEY_DROP.test(norm(k)) || SPEC_VALUE_DROP.test(norm(v)) || /descatalogad/i.test(k)) {
      removed.push(`${k}: ${v}`)
      continue
    }
    out[k] = v
  }
  return { value: Object.keys(out).length ? JSON.stringify(out) : '{}', removed }
}

const FILLER_RE = [
  /^marca reconocida:/,
  /^buena relacion calidad-precio$/,
  /^producto especializado para pesca$/,
  /^garantia no especificada$/,
  /^accesorios no incluidos$/,
  /5 estrellas/,
  /5\s*[★⭐]/,
]

function cleanList(raw: string): { value: string; removed: string[] } {
  const removed: string[] = []
  if (!raw || !raw.trim() || raw.trim() === '[]') return { value: raw, removed }
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { value: raw, removed }
  }
  if (!Array.isArray(parsed)) return { value: raw, removed }

  const out: string[] = []
  for (const item of parsed) {
    const text = String(item ?? '').trim()
    if (!text) continue
    if (FILLER_RE.some(re => re.test(norm(text)))) {
      removed.push(text)
      continue
    }
    out.push(text)
  }
  return { value: JSON.stringify(out), removed }
}

function loadProdEnv() {
  const prod = config({ path: '.env.vercel' }).parsed || {}
  for (const [key, value] of Object.entries(prod)) {
    if (value !== '' && process.env[key] === undefined) {
      process.env[key] = value
    }
  }
}

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

async function writeCellWithRetry(rowIndex: number, colIndex: number, value: string) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      await updateCell(rowIndex, colIndex, value)
      return
    } catch (err) {
      const status = (err as { status?: number }).status
      if (status !== 429 || attempt === 4) throw err
      console.log(`  ⏳ cuota Sheets, esperando 65s (intento ${attempt}/4)`)
      await sleep(65000)
    }
  }
}

interface DealChange {
  id: string
  slug: string
  title: string
  technicalSpecs?: { from: string; to: string; removed: string[] }
  pros?: { from: string; to: string; removed: string[] }
  cons?: { from: string; to: string; removed: string[] }
  unpublish?: boolean
}

async function main() {
  const db = await getDb()
  const result = await db.execute(
    "SELECT id, slug, title, asin, technicalSpecs, pros, cons, status, stockStatus FROM deals WHERE status = 'published' OR stockStatus = 'out_of_stock'",
  )

  const changes: DealChange[] = []
  for (const raw of result.rows) {
    const row = raw as unknown as Record<string, unknown>
    const slug = String(row.slug || '')
    const change: DealChange = {
      id: String(row.id),
      slug,
      title: String(row.title || ''),
    }

    const specs = cleanSpecs(String(row.technicalSpecs || ''))
    if (specs.removed.length) change.technicalSpecs = { from: String(row.technicalSpecs || ''), to: specs.value, removed: specs.removed }

    const pros = cleanList(String(row.pros || ''))
    if (pros.removed.length) change.pros = { from: String(row.pros || ''), to: pros.value, removed: pros.removed }

    const cons = cleanList(String(row.cons || ''))
    if (cons.removed.length) change.cons = { from: String(row.cons || ''), to: cons.value, removed: cons.removed }

    if (UNPUBLISH_SLUGS.includes(slug) && row.status === 'published') change.unpublish = true

    if (change.technicalSpecs || change.pros || change.cons || change.unpublish) changes.push(change)
  }

  const specCount = changes.filter(c => c.technicalSpecs).length
  const prosCount = changes.filter(c => c.pros).length
  const consCount = changes.filter(c => c.cons).length
  const unpublishCount = changes.filter(c => c.unpublish).length
  console.log(`Fichas a tocar: ${changes.length}`)
  console.log(`  specs: ${specCount} · pros: ${prosCount} · cons: ${consCount} · despublicar: ${unpublishCount}`)
  for (const c of changes) {
    const bits: string[] = []
    if (c.technicalSpecs) bits.push(`specs −${c.technicalSpecs.removed.length}`)
    if (c.pros) bits.push(`pros −${c.pros.removed.length}`)
    if (c.cons) bits.push(`cons −${c.cons.removed.length}`)
    if (c.unpublish) bits.push('→ draft')
    console.log(`  · ${c.slug} [${bits.join(', ')}]`)
    for (const r of c.technicalSpecs?.removed || []) console.log(`      spec fuera: ${r}`)
    for (const r of c.pros?.removed || []) console.log(`      pro fuera: ${r}`)
    for (const r of c.cons?.removed || []) console.log(`      contra fuera: ${r}`)
  }

  if (!APPLY) {
    console.log('\nDry-run. Ejecuta con --apply para escribir en local, Sheet y Turso.')
    return
  }

  // ── DB local ────────────────────────────────────────────────────────────────
  let localUpdated = 0
  for (const c of changes) {
    const sets: string[] = []
    const args: (string | number)[] = []
    if (c.technicalSpecs) { sets.push('technicalSpecs = ?'); args.push(c.technicalSpecs.to) }
    if (c.pros) { sets.push('pros = ?'); args.push(c.pros.to) }
    if (c.cons) { sets.push('cons = ?'); args.push(c.cons.to) }
    if (c.unpublish) { sets.push("status = 'draft'") }
    if (!sets.length) continue
    sets.push("updatedAt = datetime('now')")
    const r = await db.execute({ sql: `UPDATE deals SET ${sets.join(', ')} WHERE id = ?`, args: [...args, c.id] })
    localUpdated += r.rowsAffected
  }
  console.log(`\nLocal: ${localUpdated} fichas actualizadas.`)

  // ── Google Sheet ────────────────────────────────────────────────────────────
  // Se limpia la hoja completa, no solo las filas de deals publicados: los drafts
  // llevarían el relleno a la web en cuanto se publiquen.
  const { headers, rows } = await readAllRows()
  const col = (name: string) => headers.indexOf(name)
  const iSpec = col('technicalSpecs')
  const iPros = col('pros')
  const iCons = col('cons')

  let sheetRows = 0
  let sheetCells = 0
  if (iSpec === -1 || iPros === -1 || iCons === -1) {
    console.log('Sheet: faltan columnas technicalSpecs/pros/cons, se omite.')
  } else {
    for (let i = 0; i < rows.length; i++) {
      const currentSpec = (rows[i][iSpec] || '').trim()
      const currentPros = (rows[i][iPros] || '').trim()
      const currentCons = (rows[i][iCons] || '').trim()
      if (!currentSpec && !currentPros && !currentCons) continue

      const spec = cleanSpecs(currentSpec)
      const pros = cleanList(currentPros)
      const cons = cleanList(currentCons)
      let touched = false

      if (spec.removed.length) {
        await writeCellWithRetry(i + 1, iSpec, spec.value)
        await sleep(SHEET_DELAY_MS)
        sheetCells++
        touched = true
      }
      if (pros.removed.length) {
        await writeCellWithRetry(i + 1, iPros, pros.value)
        await sleep(SHEET_DELAY_MS)
        sheetCells++
        touched = true
      }
      if (cons.removed.length) {
        await writeCellWithRetry(i + 1, iCons, cons.value)
        await sleep(SHEET_DELAY_MS)
        sheetCells++
        touched = true
      }
      if (touched) sheetRows++
    }
    console.log(`Sheet: ${sheetRows} filas / ${sheetCells} celdas actualizadas.`)
  }

  // ── Turso ───────────────────────────────────────────────────────────────────
  // Se limpia con los valores de Turso, no copiando los locales: hay fichas cuyo
  // enriquecimiento difiere entre entornos y copiar el local dejaría restos.
  loadProdEnv()
  if (!process.env.TURSO_DATABASE_URL) {
    console.log('Turso: TURSO_DATABASE_URL no definido, se omite.')
    return
  }
  const prod = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN })

  const prodRows = await prod.execute(
    "SELECT slug, technicalSpecs, pros, cons, status FROM deals WHERE status = 'published' OR stockStatus = 'out_of_stock'",
  )
  let tursoUpdated = 0
  for (const raw of prodRows.rows) {
    const row = raw as unknown as Record<string, unknown>
    const slug = String(row.slug || '')
    if (!slug) continue

    const sets: string[] = []
    const args: string[] = []

    const spec = cleanSpecs(String(row.technicalSpecs || ''))
    if (spec.removed.length) { sets.push('technicalSpecs = ?'); args.push(spec.value) }

    const pros = cleanList(String(row.pros || ''))
    if (pros.removed.length) { sets.push('pros = ?'); args.push(pros.value) }

    const cons = cleanList(String(row.cons || ''))
    if (cons.removed.length) { sets.push('cons = ?'); args.push(cons.value) }

    if (UNPUBLISH_SLUGS.includes(slug) && row.status === 'published') { sets.push("status = 'draft'") }

    if (!sets.length) continue
    sets.push("updatedAt = datetime('now')")
    const r = await prod.execute({ sql: `UPDATE deals SET ${sets.join(', ')} WHERE slug = ?`, args: [...args, slug] })
    tursoUpdated += r.rowsAffected
  }
  console.log(`Turso: ${tursoUpdated} fichas actualizadas.`)
}

main().catch(err => {
  console.error('Error fatal:', err)
  process.exit(1)
})
