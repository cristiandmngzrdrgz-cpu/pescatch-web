// PROPÓSITO: corregir precios de fichas verificadas a mano el 3-dic-2026 antes del post
//            de la semana 49. Shadow Rap, Alicates y Tanager ya no tienen tachado real
//            (0%); Okuma Magda Pro subió a 79,59€ y el refresh lo dejó en cuarentena.
// FECHA: 2026-12-03
// USO: npx tsx scripts/fix-week49-verified-prices.ts [--apply]
import 'dotenv/config'
import { createClient } from '@libsql/client'

const APPLY = process.argv.includes('--apply')
const dbPath = 'file:data/pescatch.db'
const db = createClient({ url: dbPath })

const fixes = [
  {
    slug: 'rapala-shadow-rap-deep-11-cm-seuelo-suspending-para-lucio-y-lubina',
    price: 15.98,
    original: 15.98,
    note: 'sin tachado hoy',
  },
  {
    slug: 'rapala---alicates-de-pesca-fishermans-pliers---material-de-pesca-de-acero-al-car',
    price: 15.98,
    original: 15.98,
    note: 'sin tachado hoy',
  },
  {
    slug: 'mitchell-tanager-camuflaje-combo-caa-carrete-para-trucha-y-perca',
    price: 41.35,
    original: 41.35,
    note: 'sin tachado hoy',
  },
  {
    slug: 'okuma-magda-pro-line-counter-levelwind---carrete-de-arrastre',
    price: 79.59,
    original: 79.59,
    note: 'precio actual; pendiente confirmado 2 veces',
  },
]

const today = new Date().toISOString().split('T')[0]

async function main() {
  for (const f of fixes) {
    const res = await db.execute({
      sql: 'SELECT id, title, salePrice, originalPrice, discountPercent FROM deals WHERE slug = ?',
      args: [f.slug],
    })
    const row = res.rows[0]
    if (!row) {
      console.log(`❌ No existe: ${f.slug}`)
      continue
    }
    const pct = Math.round(((f.original - f.price) / f.original) * 100)
    console.log(
      `- ${String(row.title).slice(0, 55)}: ${row.salePrice}/${row.originalPrice} (${row.discountPercent}%) -> ${f.price}/${f.original} (${pct}%) · ${f.note}`,
    )
    if (!APPLY) continue

    await db.execute({
      sql: `UPDATE deals SET salePrice = ?, originalPrice = ?, discountPercent = ?,
              pendingPrice = NULL, pendingPriceCount = 0, updatedAt = ?
            WHERE id = ?`,
      args: [f.price, f.original, pct, new Date().toISOString(), String(row.id)],
    })

    const ph = await db.execute({
      sql: 'SELECT COUNT(*) as c FROM price_history WHERE dealId = ? AND date = ?',
      args: [String(row.id), today],
    })
    if (Number((ph.rows[0] as any)?.c ?? 0) === 0) {
      await db.execute({
        sql: 'INSERT INTO price_history (dealId, date, price) VALUES (?, ?, ?)',
        args: [String(row.id), today, f.price],
      })
    }
  }
  console.log(APPLY ? '\n✅ Aplicado en local.' : '\nDry-run. Usa --apply para escribir en local.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
