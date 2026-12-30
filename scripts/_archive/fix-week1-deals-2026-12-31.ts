// PROPÓSITO: corregir título/slug de 2 de las 8 fichas publicadas el 30-dic-2026 tras revisar la ficha:
//   - B08X1TTCHC: es "Abu Garcia Max3 Silver MAX" (modelo MAX4STX-L, variante Left-Handed), no "MAX STX".
//   - B09H38HFDF: la talla seleccionada es 7 ft | 4 wt, no 7 ft 6 in.
// Actualiza Sheet (name), local y Turso (deals.slug/title, products.slug/name) y deja metas a regenerar.
// FECHA: 2026-12-31
// Uso: npx tsx scripts/_archive/fix-week1-deals-2026-12-31.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient, type Client } from '@libsql/client'
import path from 'path'
import { readAllRows, updateRowByIndex } from '../../src/lib/sync/google-sheets-client'

const FIXES = [
  {
    asin: 'B09H38HFDF',
    oldSlug: 'shakespeare-oracle-2-caa-de-mosca-7-ft-6-in-4',
    newSlug: 'shakespeare-oracle-2-caa-de-mosca-7-ft-4',
    newTitle: 'Shakespeare Oracle 2 — caña de mosca 7 ft #4',
  },
  {
    asin: 'B08X1TTCHC',
    oldSlug: 'abu-garcia-max-stx-carrete-de-baitcasting-perfil-bajo',
    newSlug: 'abu-garcia-max3-silver-max-carrete-de-baitcasting-perfil-bajo',
    newTitle: 'Abu Garcia Max3 Silver MAX — carrete de baitcasting perfil bajo',
  },
]

function localDb(): Client {
  return createClient({ url: 'file:///' + path.resolve('data', 'pescatch.db').replace(/\\/g, '/') })
}

function prodDb(): Client | null {
  const parsed = config({ path: '.env.vercel' }).parsed || {}
  const url = process.env.TURSO_DATABASE_URL || parsed.TURSO_DATABASE_URL
  const token = process.env.TURSO_AUTH_TOKEN || parsed.TURSO_AUTH_TOKEN
  if (!url) return null
  return createClient({ url, authToken: token })
}

async function fixDb(db: Client, label: string, apply: boolean) {
  for (const f of FIXES) {
    const cur = (await db.execute({ sql: 'SELECT id, productId, slug, title FROM deals WHERE asin=?', args: [f.asin] })).rows[0]
    if (!cur) { console.log(`  — [${label}] ${f.asin}: NO ENCONTRADO`); continue }
    if (cur.slug === f.newSlug && cur.title === f.newTitle) { console.log(`  ✓ [${label}] ${f.asin}: ya corregido`); continue }
    if (cur.slug !== f.oldSlug) { console.log(`  ⚠️ [${label}] ${f.asin}: slug inesperado "${cur.slug}"`); continue }
    const clash = (await db.execute({ sql: 'SELECT id FROM deals WHERE slug=?', args: [f.newSlug] })).rows[0]
    if (clash) { console.log(`  ⚠️ [${label}] ${f.asin}: el slug nuevo ya existe (${clash.id})`); continue }
    console.log(`  ${apply ? '✎' : '·'} [${label}] ${f.asin}: "${cur.title}" → "${f.newTitle}" | slug ${f.oldSlug} → ${f.newSlug}`)
    if (!apply) continue
    const now = new Date().toISOString()
    await db.execute({
      sql: 'UPDATE deals SET slug=?, title=?, metaTitle=NULL, metaDescription=NULL, updatedAt=? WHERE id=?',
      args: [f.newSlug, f.newTitle, now, String(cur.id)],
    })
    await db.execute({
      sql: 'UPDATE products SET slug=?, name=?, updatedAt=? WHERE id=?',
      args: [f.newSlug, f.newTitle, now, String(cur.productId)],
    })
  }
}

async function fixSheet(apply: boolean) {
  const { headers, rows } = await readAllRows()
  const urlCol = headers.indexOf('amazonUrl')
  const nameCol = headers.indexOf('name')
  for (const f of FIXES) {
    const idx = rows.findIndex(r => (r[urlCol] || '').includes(f.asin))
    if (idx < 0) { console.log(`  Sheet ${f.asin}: fila no encontrada`); continue }
    const cur = rows[idx][nameCol]
    if (cur === f.newTitle) { console.log(`  ✓ Sheet ${f.asin}: ya corregido`); continue }
    console.log(`  ${apply ? '✎' : '·'} Sheet fila ${idx + 2} (${f.asin}): "${cur}" → "${f.newTitle}"`)
    if (apply) await updateRowByIndex(idx, 'name', f.newTitle)
  }
}

async function main() {
  const apply = process.argv.includes('--apply')
  await fixSheet(apply)
  await fixDb(localDb(), 'local', apply)
  const pdb = prodDb()
  if (pdb) await fixDb(pdb, 'turso', apply)
  else console.log('Sin TURSO_DATABASE_URL — no se toca Turso')
  if (!apply) console.log('\n[DRY-RUN] usa --apply para escribir')
  else console.log('\nSiguiente: npx tsx scripts/improve-deal-metas.ts --limit 100 --apply --prod')
}

main().catch(e => { console.error(e); process.exit(1) })
