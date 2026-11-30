// PROPÓSITO: dejar finas las 5 fichas nuevas aprobadas el 30-nov (categoría en el Sheet,
//            slug limpio + rating/reviews reales en local y Turso).
// FECHA: 2026-11-30
// USO: npx tsx scripts/fix-new-deals-2026-11-30.ts [--apply]
import 'dotenv/config'
import { config as loadEnv } from 'dotenv'
import { createClient } from '@libsql/client'
import { getDb } from '../src/lib/db'
import { readAllRows, updateRowByIndex } from '../src/lib/sync/google-sheets-client'

const APPLY = process.argv.includes('--apply')

type Fix = {
  asin: string
  slug: string
  category: string
  rating: number
  reviews: number
}

const FIXES: Fix[] = [
  { asin: 'B002UPKQVG', slug: 'rapala-deep-tail-dancer', category: 'senuelos', rating: 4.7, reviews: 657 },
  { asin: 'B08SJ16MNH', slug: 'savage-gear-gravity-stick-kit', category: 'senuelos', rating: 4.7, reviews: 170 },
  { asin: 'B004O6LQ3Q', slug: 'abu-garcia-gt-boat', category: 'canas', rating: 4.2, reviews: 319 },
  { asin: 'B09G31YDRC', slug: 'shakespeare-salt-carrete', category: 'carretes', rating: 4.4, reviews: 222 },
  { asin: 'B0CDLY3G4B', slug: 'mitchell-mx-surf', category: 'carretes', rating: 4.4, reviews: 136 },
]

async function fixSheet() {
  const { headers, rows } = await readAllRows()
  const iUrl = headers.indexOf('amazonUrl')
  const iCat = headers.indexOf('category')
  const iName = headers.indexOf('name')
  if (iUrl < 0 || iCat < 0) throw new Error('Columnas amazonUrl/category no encontradas')

  for (const fix of FIXES) {
    const rowIndex = rows.findIndex(r => String(r[iUrl] ?? '').includes(fix.asin))
    if (rowIndex < 0) {
      console.log(`  ⚠️  Sheet: ${fix.asin} no encontrado`)
      continue
    }
    const current = String(rows[rowIndex][iCat] ?? '')
    if (current === fix.category) {
      console.log(`  ✓ Sheet ${fix.asin}: categoría ya es "${current}"`)
      continue
    }
    console.log(`  ✎ Sheet ${fix.asin}: "${current}" -> "${fix.category}" (${String(rows[rowIndex][iName]).slice(0, 45)})`)
    if (APPLY) await updateRowByIndex(rowIndex, 'category', fix.category)
  }
}

async function fixDb(label: string, db: ReturnType<typeof createClient>) {
  for (const fix of FIXES) {
    const found = (await db.execute({ sql: 'SELECT id, slug, category FROM deals WHERE asin = ?', args: [fix.asin] })).rows[0]
    if (!found) {
      console.log(`  ⚠️  ${label}: ${fix.asin} no existe (pendiente de sync)`)
      continue
    }
    console.log(`  ✎ ${label} ${fix.asin}: slug ${found.slug} -> ${fix.slug} | cat ${found.category} -> ${fix.category} | ${fix.rating}★ ${fix.reviews}`)
    if (APPLY) {
      await db.execute({
        sql: `UPDATE deals SET slug = ?, category = ?, rating = ?, reviewCount = ?, updatedAt = datetime('now') WHERE id = ?`,
        args: [fix.slug, fix.category, fix.rating, fix.reviews, found.id],
      })
    }
  }
}

async function main() {
  console.log(APPLY ? '=== APPLY ===' : '=== DRY-RUN ===')
  console.log('\n[Sheet]')
  await fixSheet()

  console.log('\n[Local]')
  await fixDb('local', getDb())

  loadEnv({ path: '.env.vercel' })
  const url = process.env.TURSO_DATABASE_URL
  const authToken = process.env.TURSO_AUTH_TOKEN
  if (!url) {
    console.log('\n[Turso] sin TURSO_DATABASE_URL en .env.vercel, se omite')
  } else {
    console.log('\n[Turso]')
    await fixDb('turso', createClient({ url, authToken }))
  }

  console.log(APPLY ? '\nListo.' : '\nDry-run. Usa --apply para escribir.')
}

main().catch(e => {
  console.error(e)
  process.exit(1)
})
