// PROPÓSITO: corregir las 2 fichas de Rapala Down Deep Husky Jerk tras verificar sus fichas de Amazon (31-dic-2026):
//   - B000677JP6 (12,75 €, 4,7★ 33) es la talla 12 cm / 15 g, no 10 cm → título/slug "12 cm" + post semana 51.
//     (No era un duplicado del de 10 cm: son dos tallas distintas.)
//   - B001B2QIE8 (14,99 €, 4,6★ 387) es la talla 10 cm / 11 g (modelo DHJ10SB) → título limpio + slug nuevo.
// Actualiza Sheet (name), local y Turso (deals y products) y el post publicado de la semana 51; los slugs viejos
// se redirigen con 308 en next.config.ts.
// FECHA: 2026-12-31
// Uso: npx tsx scripts/_archive/fix-rapala-down-deep-2026-12-31.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient, type Client } from '@libsql/client'
import path from 'path'
import { readAllRows, updateRowByIndex } from '../../src/lib/sync/google-sheets-client'

const FIXES = [
  {
    asin: 'B000677JP6',
    oldSlug: 'rapala-down-deep-husky-jerk-10-cm---seuelo-suspending',
    newSlug: 'rapala-down-deep-husky-jerk-12-cm---seuelo-suspending',
    newTitle: 'Rapala Down Deep Husky Jerk 12 cm — señuelo suspending',
    rating: 4.7,
    reviews: 33,
  },
  {
    asin: 'B001B2QIE8',
    oldSlug: 'rapala---seuelo-de-pesca-down-deep-husky-jerk---material-de-pesca-resistente---s',
    newSlug: 'rapala-down-deep-husky-jerk-10-cm-11g---seuelo-suspending',
    newTitle: 'Rapala Down Deep Husky Jerk 10 cm — señuelo suspending',
    rating: 4.6,
    reviews: 387,
  },
]

const POST_SLUG = 'chollos-pesca-semana-51-2026'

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
  const now = new Date().toISOString()
  for (const f of FIXES) {
    const cur = (await db.execute({ sql: 'SELECT id, productId, slug, title, rating, reviewCount FROM deals WHERE asin=?', args: [f.asin] })).rows[0]
    if (!cur) { console.log(`  — [${label}] ${f.asin}: NO ENCONTRADO`); continue }
    const slugOk = cur.slug === f.newSlug || cur.slug === f.oldSlug
    if (!slugOk) { console.log(`  ⚠️ [${label}] ${f.asin}: slug inesperado "${cur.slug}"`); continue }
    if (cur.slug === f.newSlug && cur.title === f.newTitle) {
      if (Number(cur.rating) === f.rating && Number(cur.reviewCount) === f.reviews) { console.log(`  ✓ [${label}] ${f.asin}: ya al día`); continue }
    }
    if (cur.slug === f.oldSlug) {
      const clash = (await db.execute({ sql: 'SELECT id FROM deals WHERE slug=?', args: [f.newSlug] })).rows[0]
      if (clash) { console.log(`  ⚠️ [${label}] ${f.asin}: el slug nuevo ya existe (${clash.id})`); continue }
    }
    console.log(`  ${apply ? '✎' : '·'} [${label}] ${f.asin}: "${cur.title}" → "${f.newTitle}" | slug ${f.oldSlug} → ${f.newSlug} | ${cur.rating}★/${cur.reviewCount} → ${f.rating}★/${f.reviews}`)
    if (!apply) continue
    await db.execute({
      sql: 'UPDATE deals SET slug=?, title=?, rating=?, reviewCount=?, metaTitle=NULL, metaDescription=NULL, updatedAt=? WHERE id=?',
      args: [f.newSlug, f.newTitle, f.rating, f.reviews, now, String(cur.id)],
    })
    await db.execute({
      sql: 'UPDATE products SET slug=?, name=?, rating=?, reviewCount=?, updatedAt=? WHERE id=?',
      args: [f.newSlug, f.newTitle, f.rating, f.reviews, now, String(cur.productId)],
    })
  }
  // Post semana 51: el Rapala citado es el de 12 cm
  const post = (await db.execute({ sql: 'SELECT id, content FROM posts WHERE slug=?', args: [POST_SLUG] })).rows[0]
  if (!post) { console.log(`  — [${label}] post ${POST_SLUG}: no existe`); return }
  let c = String(post.content)
  const before = c
  c = c.replaceAll('Rapala Down Deep Husky Jerk 10 cm', 'Rapala Down Deep Husky Jerk 12 cm')
  c = c.replaceAll('rapala-down-deep-husky-jerk-10-cm---seuelo-suspending', 'rapala-down-deep-husky-jerk-12-cm---seuelo-suspending')
  c = c.replace('por un jerkbait suspending de Rapala pensado para trabajar', 'por un jerkbait suspending de Rapala de 12 cm y 15 g pensado para trabajar')
  if (c.includes('Down Deep Husky Jerk 10 cm') || c.includes('rapala-down-deep-husky-jerk-10-cm')) throw new Error(`[${label}] quedan referencias al 10 cm en el post`)
  if (c === before) { console.log(`  ✓ [${label}] post ${POST_SLUG}: ya actualizado`); return }
  console.log(`  ${apply ? '✎' : '·'} [${label}] post ${POST_SLUG}: Rapala 10 cm → 12 cm (${(before.match(/Down Deep Husky Jerk 10 cm/g) || []).length} menciones)`)
  if (apply) await db.execute({ sql: 'UPDATE posts SET content=?, updatedAt=? WHERE id=?', args: [c, now, String(post.id)] })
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
  else console.log('\nSiguiente: npx tsx scripts/improve-deal-metas.ts --only rapala-down-deep-husky-jerk-12-cm---seuelo-suspending,rapala-down-deep-husky-jerk-10-cm-11g---seuelo-suspending --apply --prod\nY: npx tsx scripts/publish-post.ts chollos-pesca-semana-51-2026 --apply')
}

main().catch(e => { console.error(e); process.exit(1) })
