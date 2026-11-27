// PROPÓSITO: corregir precios/tachados verificados contra ficha el 27-nov (Black Friday) y el stock del Ultegra.
//            Escribe en DB local, Google Sheet y Turso. Dry-run por defecto.
// FECHA: 2026-11-27
// USO: npx tsx scripts/fix-bf-prices-2026-11-27.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'
import { readAllRows, updateCell } from '../src/lib/sync/google-sheets-client'

const APPLY = process.argv.includes('--apply')
const SHEET_DELAY_MS = 1100
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

type Correction = {
  asin: string
  salePrice: number
  originalPrice: number
  stockStatus?: 'in_stock' | 'limited' | 'out_of_stock'
  note: string
}

// Verificado contra ficha el 27-nov-2026 con el parser del proyecto + Playwright.
const CORRECTIONS: Correction[] = [
  {
    asin: 'B00B5VQUCA',
    salePrice: 17.82,
    originalPrice: 17.82,
    note: 'botas Dee Calf: ficha 17,82 € sin tachado (los 9,82 € eran otra talla/oferta puntual)',
  },
  {
    asin: 'B01MT09FSJ',
    salePrice: 20.6,
    originalPrice: 21.75,
    note: 'Cressi Rio: ficha 20,60 € con tachado 21,75 €',
  },
  {
    asin: 'B0CJR762ZX',
    salePrice: 11.99,
    originalPrice: 11.99,
    note: 'Realure 3 señuelos: ficha 11,99 € sin tachado (el 16,99 € no está en la ficha)',
  },
  {
    asin: 'B09Z11GYT7',
    salePrice: 152.99,
    originalPrice: 152.99,
    stockStatus: 'out_of_stock',
    note: 'Ultegra 14000 XSE: 152,99 € pero "Envío en 3 a 7 meses" → sin stock',
  },
]

function loadProdEnv() {
  config({ path: '.env.vercel', override: true })
}

async function main() {
  const local = createClient({ url: 'file:data/pescatch.db' })

  console.log(APPLY ? 'Modo APPLY\n' : 'Modo DRY-RUN (usa --apply para escribir)\n')

  // ── Local ──────────────────────────────────────────────────────────────────
  const rows: Array<{ id: string; slug: string; asin: string }> = []
  for (const c of CORRECTIONS) {
    const r = (await local.execute({ sql: 'SELECT id, slug, asin FROM deals WHERE asin = ?', args: [c.asin] })).rows[0]
    if (!r) {
      console.log(`⚠️  ${c.asin}: no está en la BD local`)
      continue
    }
    rows.push({ id: String(r.id), slug: String(r.slug), asin: String(r.asin) })
    const before = (await local.execute({
      sql: 'SELECT salePrice, originalPrice, discountPercent, stockStatus FROM deals WHERE id = ?',
      args: [r.id],
    })).rows[0]
    const discount = Math.round(((c.originalPrice - c.salePrice) / (c.originalPrice || 1)) * 100)
    console.log(
      `LOCAL ${c.asin} ${String(r.slug).slice(0, 42)}\n  ${before.salePrice}/${before.originalPrice} (${before.discountPercent}%, ${before.stockStatus})` +
      ` → ${c.salePrice}/${c.originalPrice} (${discount}%, ${c.stockStatus ?? before.stockStatus})\n  ${c.note}`,
    )
    if (!APPLY) continue

    const args: Array<string | number> = [c.salePrice, c.originalPrice, discount]
    const sets = ['salePrice = ?', 'originalPrice = ?', 'discountPercent = ?', "updatedAt = datetime('now')"]
    if (c.stockStatus) {
      sets.push('stockStatus = ?')
      args.push(c.stockStatus)
    }
    args.push(String(r.id))
    await local.execute({ sql: `UPDATE deals SET ${sets.join(', ')} WHERE id = ?`, args })

    const last = (await local.execute({
      sql: 'SELECT price FROM price_history WHERE dealId = ? ORDER BY date DESC, id DESC LIMIT 1',
      args: [r.id],
    })).rows[0]
    if (!last || Number(last.price) !== c.salePrice) {
      await local.execute({
        sql: "INSERT INTO price_history (dealId, date, price) VALUES (?, date('now','localtime'), ?)",
        args: [r.id, c.salePrice],
      })
    }
  }

  // ── Google Sheet ───────────────────────────────────────────────────────────
  const { headers, rows: sheetRows } = await readAllRows()
  const col = (name: string) => headers.indexOf(name)
  const iPrice = col('amazonPrice')
  const iOriginal = col('amazonOriginalPrice')
  const iStock = col('amazonStock')
  const iUrl = col('amazonUrl')
  const iVariant = col('amazonVariantAsin')

  if (iPrice === -1 || iOriginal === -1) {
    console.log('Sheet: faltan columnas amazonPrice/amazonOriginalPrice, se omite.')
  } else {
    for (const c of CORRECTIONS) {
      let rowIndex = -1
      for (let i = 0; i < sheetRows.length; i++) {
        const variant = iVariant >= 0 ? (sheetRows[i][iVariant] || '').trim() : ''
        const url = iUrl >= 0 ? (sheetRows[i][iUrl] || '') : ''
        if (variant === c.asin || url.includes(c.asin)) {
          rowIndex = i
          break
        }
      }
      if (rowIndex === -1) {
        console.log(`⚠️  Sheet: ${c.asin} sin fila`)
        continue
      }
      const current = sheetRows[rowIndex]
      console.log(
        `SHEET fila ${rowIndex + 1} ${c.asin}: ${current[iPrice] || '-'}/${current[iOriginal] || '-'}` +
        ` → ${c.salePrice}/${c.originalPrice}${c.stockStatus ? ` (${c.stockStatus})` : ''}`,
      )
      if (!APPLY) continue
      await updateCell(rowIndex + 1, iPrice, c.salePrice)
      await sleep(SHEET_DELAY_MS)
      await updateCell(rowIndex + 1, iOriginal, c.originalPrice)
      await sleep(SHEET_DELAY_MS)
      if (c.stockStatus && iStock >= 0) {
        await updateCell(rowIndex + 1, iStock, c.stockStatus)
        await sleep(SHEET_DELAY_MS)
      }
    }
  }

  // ── Turso ──────────────────────────────────────────────────────────────────
  loadProdEnv()
  if (!process.env.TURSO_DATABASE_URL) {
    console.log('Turso: TURSO_DATABASE_URL no definido, se omite.')
    return
  }
  const prod = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN })

  for (const row of rows) {
    const c = CORRECTIONS.find(x => x.asin === row.asin)!
    const prodRow = (await prod.execute({ sql: 'SELECT id, salePrice, originalPrice, discountPercent, stockStatus FROM deals WHERE slug = ?', args: [row.slug] })).rows[0]
    if (!prodRow) {
      console.log(`⚠️  Turso: ${row.slug} no encontrado`)
      continue
    }
    const discount = Math.round(((c.originalPrice - c.salePrice) / (c.originalPrice || 1)) * 100)
    console.log(
      `TURSO ${row.asin}: ${prodRow.salePrice}/${prodRow.originalPrice} (${prodRow.discountPercent}%, ${prodRow.stockStatus})` +
      ` → ${c.salePrice}/${c.originalPrice} (${discount}%, ${c.stockStatus ?? prodRow.stockStatus})`,
    )
    if (!APPLY) continue

    const args: Array<string | number> = [c.salePrice, c.originalPrice, discount]
    const sets = ['salePrice = ?', 'originalPrice = ?', 'discountPercent = ?', "updatedAt = datetime('now')"]
    if (c.stockStatus) {
      sets.push('stockStatus = ?')
      args.push(c.stockStatus)
    }
    args.push(String(prodRow.id))
    await prod.execute({ sql: `UPDATE deals SET ${sets.join(', ')} WHERE id = ?`, args })

    const last = (await prod.execute({
      sql: 'SELECT price FROM price_history WHERE dealId = ? ORDER BY date DESC, id DESC LIMIT 1',
      args: [prodRow.id],
    })).rows[0]
    if (!last || Number(last.price) !== c.salePrice) {
      await prod.execute({
        sql: "INSERT INTO price_history (dealId, date, price) VALUES (?, date('now','localtime'), ?)",
        args: [prodRow.id, c.salePrice],
      })
    }
  }

  console.log(APPLY ? '\n✅ Correcciones aplicadas.' : '\nDry-run terminado.')
}

main().catch(e => {
  console.error(e)
  process.exit(1)
})
