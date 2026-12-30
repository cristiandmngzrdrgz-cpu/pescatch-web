// PROPÓSITO: corregir los precios de las fichas del roundup semana 52 verificadas
//            el 27-dic-2026 contra la ficha real (Playwright/Invoke-WebRequest).
//            El 20-dic el post presumía "los siete con descuento real"; hoy solo el
//            Shakespeare Salt conserva tachado (−38 %). El resto: Tanager −4 %,
//            Sougayilang −4 %, Goture −6 %, y Rapala/Okuma/MX Surf a 0 %.
//            Escribe en local + Turso + Sheet (aliexpressPrice manda en el sync).
// FECHA: 2026-12-27
// USO: npx tsx scripts/_archive/fix-roundup-week52-2026-12-27.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'
import type { Client } from '@libsql/client'
import path from 'path'
import { readAllRows, updateRowByIndex } from '../../src/lib/sync/google-sheets-client'

interface Fix {
  slug: string
  sheetName: string
  priceCol: string
  originalCol: string
  price: number
  original: number
  rating?: number
  reviews?: number
  note: string
}

const FIXES: Fix[] = [
  {
    slug: 'caa-sougayilang-carbono-18-21-m_aliexpress',
    sheetName: 'Caña Sougayilang carbono 1,8-2,1 m',
    priceCol: 'aliexpressPrice',
    originalCol: 'aliexpressOriginalPrice',
    price: 15.79,
    original: 16.5,
    rating: 4.6,
    reviews: 244,
    note: 'AE ficha 27-dic: 15,79€, antes del descuento 16,50€',
  },
  {
    slug: 'combo-goture-tenkara-36-m_aliexpress',
    sheetName: 'Combo Goture Tenkara 3,6 m',
    priceCol: 'aliexpressPrice',
    originalCol: 'aliexpressOriginalPrice',
    price: 30.0,
    original: 31.86,
    rating: 4.5,
    reviews: 115,
    note: 'AE ficha 27-dic: 30,00€, antes del descuento 31,86€',
  },
  {
    slug: 'carrete-okuma-121bb-15-kg_aliexpress',
    sheetName: 'Carrete Okuma 12+1BB 15 kg',
    priceCol: 'aliexpressPrice',
    originalCol: 'aliexpressOriginalPrice',
    price: 37.99,
    original: 37.99,
    rating: 4.7,
    reviews: 232,
    note: 'AE ficha 27-dic: 37,99€ sin línea de descuento (0 %)',
  },
  {
    slug: 'mitchell-tanager-camuflaje-combo-caa-carrete-para-trucha-y-perca',
    sheetName: 'Mitchell Tanager Camuflaje — combo caña + carrete para trucha y perca',
    priceCol: 'amazonPrice',
    originalCol: 'amazonOriginalPrice',
    price: 39.79,
    original: 41.43,
    note: 'Amazon ficha 27-dic: 39,79€, tachado 41,43€ (−4 %)',
  },
]

function tursoClient(): Client {
  const prod = config({ path: '.env.vercel' }).parsed || {}
  if (!prod.TURSO_DATABASE_URL) throw new Error('TURSO_DATABASE_URL no definido en .env.vercel')
  return createClient({ url: prod.TURSO_DATABASE_URL, authToken: prod.TURSO_AUTH_TOKEN })
}

function localClient(): Client {
  return createClient({ url: 'file:///' + path.resolve('data', 'pescatch.db').replace(/\\/g, '/') })
}

const fmt = (n: number) => n.toFixed(2).replace('.', ',')

async function main() {
  const apply = process.argv.includes('--apply')
  const today = new Date().toISOString().split('T')[0]
  const dbs: Array<[string, Client]> = [
    ['local', localClient()],
    ['turso', tursoClient()],
  ]

  for (const fix of FIXES) {
    const pct = Math.round(((fix.original - fix.price) / fix.original) * 100)
    console.log(`\n${fix.sheetName} → ${fmt(fix.price)}€/${fmt(fix.original)}€ (${pct}%) · ${fix.note}`)

    for (const [name, db] of dbs) {
      const r = await db.execute({
        sql: 'SELECT id, salePrice, originalPrice, discountPercent, commission, rating, reviewCount FROM deals WHERE slug = ?',
        args: [fix.slug],
      })
      if (r.rows.length === 0) {
        console.log(`  ${name}: ⚠️ deal no encontrado`)
        continue
      }
      const before = r.rows[0] as Record<string, number>
      console.log(
        `  ${name}: ${before.salePrice}€/${before.originalPrice}€ (${before.discountPercent}%) → ${fix.price}€/${fix.original}€ (${pct}%)`,
      )
      if (!apply) continue

      const rate = Number(before.salePrice) > 0 && Number(before.commission) > 0
        ? Number(before.commission) / Number(before.salePrice)
        : 0
      const commission = Math.round(fix.price * rate * 100) / 100
      const rating = fix.rating ?? before.rating
      const reviews = fix.reviews ?? before.reviewCount
      await db.execute({
        sql: `UPDATE deals SET salePrice = ?, originalPrice = ?, discountPercent = ?,
                rating = ?, reviewCount = ?, commission = ?,
                pendingPrice = NULL, pendingPriceCount = 0, updatedAt = ?
              WHERE slug = ?`,
        args: [fix.price, fix.original, pct, rating, reviews, commission, new Date().toISOString(), fix.slug],
      })
      if (fix.rating !== undefined) {
        await db.execute({
          sql: 'UPDATE products SET rating = ?, reviewCount = ? WHERE id = (SELECT productId FROM deals WHERE slug = ?)',
          args: [fix.rating, fix.reviews, fix.slug],
        })
      }
      const ph = await db.execute({
        sql: 'SELECT COUNT(*) as c FROM price_history WHERE dealId = ? AND date = ?',
        args: [String(before.id), today],
      })
      if (Number((ph.rows[0] as Record<string, unknown>)?.c ?? 0) === 0) {
        await db.execute({
          sql: 'INSERT INTO price_history (dealId, date, price) VALUES (?, ?, ?)',
          args: [String(before.id), today, fix.price],
        })
      }
      console.log(`  ${name}: ✅ actualizado (+price_history ${today})`)
    }

    const { headers, rows } = await readAllRows()
    const nameIdx = headers.indexOf('name')
    const rowIdx = rows.findIndex((row) => String(row[nameIdx] || '') === fix.sheetName)
    if (rowIdx < 0) {
      console.log('  sheet: ⚠️ fila no encontrada')
      continue
    }
    if (!apply) {
      console.log(`  sheet: fila ${rowIdx + 2} → ${fix.priceCol} ${fmt(fix.price)} · ${fix.originalCol} ${fmt(fix.original)}`)
      continue
    }
    await updateRowByIndex(rowIdx, fix.priceCol, fmt(fix.price))
    await updateRowByIndex(rowIdx, fix.originalCol, fmt(fix.original))
    console.log(`  sheet: ✅ fila ${rowIdx + 2} actualizada`)
  }

  console.log(apply ? '\n✅ Aplicado en local + Turso + Sheet.' : '\nDRY-RUN. Ejecuta con --apply para escribir.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
