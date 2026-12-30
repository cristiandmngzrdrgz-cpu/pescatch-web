// PROPÓSITO: (1) corregir el título del Rapala Husky Jerk en el Sheet (el em dash llegó como "?"),
//            (2) parchear rating/reviewCount de los 8 deals nuevos del 30-dic en local (y con --prod en Turso).
// FECHA: 2026-12-30
// Uso: npx tsx scripts/_archive/patch-new-deals-2026-12-30.ts [--apply] [--prod] [--sheet]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient, type Client } from '@libsql/client'
import path from 'path'
import { readAllRows, updateRowByIndex } from '../../src/lib/sync/google-sheets-client'

const HUSKY_TITLE = 'Rapala Husky Jerk 12 cm GMN — jerkbait suspending'

const DEALS: { slug: string; rating: number; reviews: number; title?: string }[] = [
  { slug: 'mitchell-gt-pro-bolsa-portacaas-170-cm', rating: 4.3, reviews: 423 },
  { slug: 'abu-garcia-max-stx-carrete-de-baitcasting-perfil-bajo', rating: 4.6, reviews: 186 },
  { slug: 'okuma-avenger-abf-4000-carrete-spinning-baitfeeder', rating: 4.6, reviews: 154 },
  { slug: 'savage-gear-cannibal-shad-kit-6-shads-jig-heads', rating: 4.6, reviews: 51 },
  { slug: 'shakespeare-oracle-2-caa-de-mosca-7-ft-6-in-4', rating: 4.6, reviews: 50 },
  { slug: 'daiwa-j-braid-grand-x8e-300-m-022-mm-trenzado-multicolor', rating: 4.6, reviews: 39 },
  { slug: 'abu-garcia-cardinal-trolling-line-counter-20-lc-carrete-de-curricn', rating: 4.5, reviews: 27 },
  { slug: 'rapala-husky-jerk-12-cm-gmn-jerkbait-suspending', rating: 4.6, reviews: 313, title: HUSKY_TITLE },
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

async function patchDb(db: Client, label: string, apply: boolean) {
  for (const d of DEALS) {
    const res = await db.execute({ sql: 'SELECT id, title, rating, reviewCount, salePrice, originalPrice FROM deals WHERE slug=?', args: [d.slug] })
    const row = res.rows[0]
    if (!row) { console.log(`  — [${label}] ${d.slug}: NO ENCONTRADO`); continue }
    console.log(`  ${apply ? '✎' : '·'} [${label}] ${d.slug}: ${row.rating}★/${row.reviewCount} → ${d.rating}★/${d.reviews}${d.title ? ' | title → ' + d.title : ''}`)
    if (!apply) continue
    await db.execute({ sql: 'UPDATE deals SET rating=?, reviewCount=?, originalPrice=salePrice, discountPercent=0, updatedAt=? WHERE slug=?', args: [d.rating, d.reviews, new Date().toISOString(), d.slug] })
    if (d.title) {
      await db.execute({ sql: 'UPDATE deals SET title=? WHERE slug=?', args: [d.title, d.slug] })
      await db.execute({ sql: 'UPDATE products SET name=? WHERE id=(SELECT productId FROM deals WHERE slug=?)', args: [d.title, d.slug] })
      if (label === 'local') {
        // regenerar metas con el título corregido
        await db.execute({ sql: "UPDATE deals SET metaTitle=NULL, metaDescription=NULL WHERE slug=? AND (metaTitle LIKE '%?%' OR metaDescription LIKE '%?%')", args: [d.slug] })
      }
    }
  }
}

async function mirrorMeta(pdb: Client, apply: boolean) {
  const ldb = localDb()
  for (const d of DEALS) {
    const r = await ldb.execute({ sql: 'SELECT metaTitle, metaDescription FROM deals WHERE slug=?', args: [d.slug] })
    const row = r.rows[0]
    if (!row || !row.metaTitle) { console.log(`  — [meta] ${d.slug}: local sin metaTitle, no se espeja`); continue }
    console.log(`  ${apply ? '✎' : '·'} [meta] ${d.slug}: "${String(row.metaTitle).slice(0, 60)}"`)
    if (apply) {
      await pdb.execute({ sql: 'UPDATE deals SET metaTitle=?, metaDescription=? WHERE slug=?', args: [row.metaTitle, row.metaDescription, d.slug] })
    }
  }
}

async function fixSheet(apply: boolean) {
  const { headers, rows } = await readAllRows()
  const urlCol = headers.indexOf('amazonUrl')
  const idx = rows.findIndex(r => (r[urlCol] || '').includes('B001NXCY6Q'))
  if (idx < 0) { console.log('Sheet: fila del Husky no encontrada'); return }
  console.log(`Sheet fila ${idx + 2}: "${rows[idx][headers.indexOf('name')]}"`)
  if (apply) {
    await updateRowByIndex(idx, 'name', HUSKY_TITLE)
    console.log('Sheet: name actualizado')
  }
}

async function main() {
  const args = process.argv.slice(2)
  const apply = args.includes('--apply')
  const withProd = args.includes('--prod')
  const withSheet = args.includes('--sheet')
  if (withSheet) await fixSheet(apply)
  await patchDb(localDb(), 'local', apply)
  if (withProd) {
    const db = prodDb()
    if (!db) { console.log('Sin TURSO_DATABASE_URL — no se parchea Turso'); return }
    await patchDb(db, 'turso', apply)
    await mirrorMeta(db, apply)
  }
  if (!apply) console.log('\n[DRY-RUN] usa --apply para escribir')
}

main().catch(e => { console.error(e); process.exit(1) })
