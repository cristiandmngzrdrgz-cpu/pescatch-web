// PROPÓSITO: Corregir copy de fichas verificado contra la ficha de Amazon (26-nov-2026).
//            - Los "Producto descatalogado" eran un malentendido: Amazon muestra
//              "Descatalogado por el fabricante: No" en esos ASIN.
//            - Se sustituyen por el stock real leído en la ficha.
//            - Se arregla el título del vadeador Shakespeare (Amazon: "Shakespeare
//              Sigma Vadeador de Pesca con Botas") y el espaciado de OKUMATrout.
//            Escribe en DB local, Google Sheet (solo el título) y Turso.
// FECHA: 2026-11-26
// USO: npx tsx scripts/fix-showcase-copy.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'
import { getDb } from '../src/lib/db'
import { readAllRows, updateCell } from '../src/lib/sync/google-sheets-client'

const APPLY = process.argv.includes('--apply')
const SHEET_DELAY_MS = 1100

interface Fix {
  slug: string
  asin?: string
  title?: string
  cons?: string[]
  stockNote: string
}

const FIXES: Fix[] = [
  {
    slug: 'okuma-magda-pro-line-counter-levelwind---carrete-de-arrastre',
    asin: 'B000CC96VK',
    stockNote: '3 unidades',
    cons: [
      'Sólo quedan 3 unidades en stock; puede no haber reposición',
      'Peso algo superior al de carretes más modernos, lo que puede cansar en jornadas largas',
    ],
  },
  {
    slug: 'mitchell-300-carrete-de-spinning-clsico',
    asin: 'B00EQAGC70',
    stockNote: '1 unidad',
    cons: ['Sólo queda 1 unidad en stock'],
  },
  {
    slug: 'shimano-torium-sw-saltwater-stardrag---carrete-mulitplier-para-zurdos-y-diestros',
    asin: 'B00U7W9K02',
    stockNote: '5 unidades',
    cons: [
      'Sólo quedan 5 unidades en stock; puede no haber reposición',
      'Poca información disponible sobre especificaciones técnicas',
    ],
  },
  {
    slug: 'okuma-coronado-cdx---carrete-ligero-de-agua-salada',
    asin: 'B074KQPMKT',
    stockNote: '2 unidades',
    cons: ['Quedan pocas unidades en stock (2), así que la disponibilidad puede cambiar de un día para otro'],
  },
  {
    slug: 'shakespeare',
    asin: 'B00FZ08FW0',
    title: 'Shakespeare Sigma Vadeador de Pesca con Botas',
    stockNote: 'en stock',
  },
  {
    slug: 'okumatrout-rod',
    asin: 'B0BBYSCFSP',
    title: 'Okuma Trout Rod',
    stockNote: 'en stock',
  },
]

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

async function main() {
  const db = await getDb()

  for (const fix of FIXES) {
    const row = (await db.execute({ sql: 'SELECT id, title, cons FROM deals WHERE slug = ?', args: [fix.slug] })).rows[0] as
      | Record<string, unknown>
      | undefined
    if (!row) {
      console.log(`⚠️  ${fix.slug}: no existe en local`)
      continue
    }
    const currentTitle = String(row.title || '')
    const currentCons = String(row.cons || '')
    const nextCons = fix.cons ? JSON.stringify(fix.cons) : currentCons
    const nextTitle = fix.title || currentTitle
    const titleChanged = nextTitle !== currentTitle
    const consChanged = nextCons !== currentCons
    console.log(`· ${fix.slug}`)
    if (titleChanged) console.log(`    título: "${currentTitle}" → "${nextTitle}"`)
    if (consChanged) console.log(`    cons: ${nextCons}`)
    if (!titleChanged && !consChanged) console.log('    sin cambios')
  }

  if (!APPLY) {
    console.log('\nDry-run. Ejecuta con --apply para escribir en local, Sheet y Turso.')
    return
  }

  // ── DB local ────────────────────────────────────────────────────────────────
  let localUpdated = 0
  for (const fix of FIXES) {
    const sets: string[] = []
    const args: string[] = []
    if (fix.title) { sets.push('title = ?'); args.push(fix.title) }
    if (fix.cons) { sets.push('cons = ?'); args.push(JSON.stringify(fix.cons)) }
    if (!sets.length) continue
    sets.push("updatedAt = datetime('now')")
    const r = await db.execute({ sql: `UPDATE deals SET ${sets.join(', ')} WHERE slug = ?`, args: [...args, fix.slug] })
    localUpdated += r.rowsAffected
    if (fix.title) {
      await db.execute({
        sql: 'UPDATE products SET name = ?, updatedAt = datetime(\'now\') WHERE id = (SELECT productId FROM deals WHERE slug = ?)',
        args: [fix.title, fix.slug],
      })
    }
  }
  console.log(`\nLocal: ${localUpdated} fichas actualizadas.`)

  // ── Google Sheet: solo los títulos (el copy de pros/cons de estas fichas está
  //    vacío en la hoja, así que el sync no lo revierte) ────────────────────────
  const { headers, rows } = await readAllRows()
  const iName = headers.indexOf('name')
  const iAsin = headers.indexOf('amazonVariantAsin')
  const iUrl = headers.indexOf('amazonUrl')
  let sheetUpdated = 0
  for (let i = 0; i < rows.length; i++) {
    const asin = iAsin >= 0 ? (rows[i][iAsin] || '').trim() : ''
    const url = iUrl >= 0 ? (rows[i][iUrl] || '') : ''
    const fix = FIXES.find(f => f.title && f.asin && (asin === f.asin || url.includes(f.asin)))
    if (!fix || !fix.title) continue
    if ((rows[i][iName] || '').trim() === fix.title) continue
    await writeCellWithRetry(i + 1, iName, fix.title)
    await sleep(SHEET_DELAY_MS)
    sheetUpdated++
    console.log(`  Sheet fila ${i + 2}: "${(rows[i][iName] || '').trim()}" → "${fix.title}"`)
  }
  console.log(`Sheet: ${sheetUpdated} filas actualizadas.`)

  // ── Turso ───────────────────────────────────────────────────────────────────
  loadProdEnv()
  if (!process.env.TURSO_DATABASE_URL) {
    console.log('Turso: TURSO_DATABASE_URL no definido, se omite.')
    return
  }
  const prod = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN })
  let tursoUpdated = 0
  for (const fix of FIXES) {
    const sets: string[] = []
    const args: string[] = []
    if (fix.title) { sets.push('title = ?'); args.push(fix.title) }
    if (fix.cons) { sets.push('cons = ?'); args.push(JSON.stringify(fix.cons)) }
    if (!sets.length) continue
    sets.push("updatedAt = datetime('now')")
    const r = await prod.execute({ sql: `UPDATE deals SET ${sets.join(', ')} WHERE slug = ?`, args: [...args, fix.slug] })
    tursoUpdated += r.rowsAffected
    if (fix.title) {
      await prod.execute({
        sql: 'UPDATE products SET name = ?, updatedAt = datetime(\'now\') WHERE id = (SELECT productId FROM deals WHERE slug = ?)',
        args: [fix.title, fix.slug],
      })
    }
  }
  console.log(`Turso: ${tursoUpdated} fichas actualizadas.`)
}

main().catch(err => {
  console.error('Error fatal:', err)
  process.exit(1)
})
