// PROPÓSITO: actualizar el PENN Battle al ASIN barato (B08BQSBYLH, 69,99 €), corregir el precio
// del JEERKOOL en el Sheet y dejar como pending las fichas verificadas para el post de invierno.
// FECHA: 2026-12-08
import 'dotenv/config'
import { createClient } from '@libsql/client'
import { config } from 'dotenv'
import { readAllRows, updateCell } from '../../src/lib/sync/google-sheets-client'

const APPLY = process.argv.includes('--apply')

const prodEnv = config({ path: '.env.vercel' }).parsed || {}
for (const [k, v] of Object.entries(prodEnv)) {
  if (v !== '' && process.env[k] === undefined) process.env[k] = v
}

const local = createClient({ url: 'file:data/pescatch.db' })
const prod = createClient({ url: process.env.TURSO_DATABASE_URL!, authToken: process.env.TURSO_AUTH_TOKEN })

const candidates = [
  {
    asin: 'B0DVZDMBCJ',
    title: 'Abu Garcia Vadeador de Neopreno con Botas — Vadeador de Pecho Impermeable para Agua Fría',
    price: 94.99,
    rating: 4.2,
    reviews: 110,
    url: 'https://www.amazon.es/dp/B0DVZDMBCJ',
    keyword: 'vadeador pesca invierno',
    category: 'ropa',
    imageUrl: 'https://m.media-amazon.com/images/I/61TQfx5BF5L._AC_SX679_.jpg',
    brand: 'Abu Garcia',
  },
  {
    asin: 'B093YC62T5',
    title: 'DAM Break-Point — Vadeador de Neopreno 4 mm con Tacos',
    price: 78.23,
    rating: 0,
    reviews: 0,
    url: 'https://www.amazon.es/dp/B093YC62T5',
    keyword: 'vadeador pesca invierno',
    category: 'ropa',
    imageUrl: 'https://m.media-amazon.com/images/I/41oIkQyNmLL._AC_SX679_.jpg',
    brand: 'DAM',
  },
  {
    asin: 'B0DKFLXF2Y',
    title: 'Raprance Vadeador de Pesca Transpirable con Botas',
    price: 89.99,
    rating: 4.3,
    reviews: 34,
    url: 'https://www.amazon.es/dp/B0DKFLXF2Y',
    keyword: 'vadeador pesca invierno',
    category: 'ropa',
    imageUrl: 'https://m.media-amazon.com/images/I/51+mi09E-XL._AC_SX679_.jpg',
    brand: 'Raprance',
  },
  {
    asin: 'B08NPCB5JV',
    title: 'Bassdash Vadeador de Pesca 3D con Botas — Nylon Resistente',
    price: 119.98,
    rating: 4.2,
    reviews: 1280,
    url: 'https://www.amazon.es/dp/B08NPCB5JV',
    keyword: 'vadeador pesca invierno',
    category: 'ropa',
    imageUrl: 'https://m.media-amazon.com/images/I/61x8cyyoITL._AC_SX679_.jpg',
    brand: 'Bassdash',
  },
  {
    asin: 'B0BBPNCMD9',
    title: 'Okuma Ceymar HD — Carrete Giratorio 8BB Anticorrosión',
    price: 123.9,
    rating: 4.6,
    reviews: 139,
    url: 'https://www.amazon.es/dp/B0BBPNCMD9',
    keyword: 'carrete spinning',
    category: 'carretes',
    imageUrl: 'https://m.media-amazon.com/images/I/714UisYWVgL._AC_SX679_.jpg',
    brand: 'Okuma',
  },
  {
    asin: 'B07VGM99YN',
    title: 'Shimano SLX DC — Carrete Baitcasting con Freno Digital',
    price: 203.46,
    rating: 4.6,
    reviews: 169,
    url: 'https://www.amazon.es/dp/B07VGM99YN',
    keyword: 'carrete baitcasting',
    category: 'carretes',
    imageUrl: 'https://m.media-amazon.com/images/I/6180tquv9CL._AC_SX569_.jpg',
    brand: 'Shimano',
  },
]

async function main() {
  console.log(`=== Fichas y precios (${APPLY ? 'APPLY' : 'DRY-RUN'}) ===`)

  // 1) PENN Battle: el ASIN B08BQSBYLH es el mismo kit a 69,99 € (4,7★/613).
  const penn = (await local.execute("SELECT id, slug, asin, salePrice, originalPrice FROM deals WHERE asin = 'B0D19MW8K8'")).rows[0]
  if (!penn) {
    console.log('⚠️ No encuentro el deal PENN Battle por ASIN B0D19MW8K8')
  } else {
    console.log(`PENN Battle: ${penn.slug} | ${penn.salePrice} € (ASIN ${penn.asin}) → 69,99 € / B08BQSBYLH`)
    if (APPLY) {
      const sql = "UPDATE deals SET asin = 'B08BQSBYLH', affiliateUrl = 'https://www.amazon.es/dp/B08BQSBYLH?th=1&psc=1&tag=pescatch-21', salePrice = 69.99, originalPrice = 69.99, discountPercent = 0, rating = 4.7, reviewCount = 613 WHERE asin = 'B0D19MW8K8'"
      const l = await local.execute(sql)
      const p = await prod.execute(sql)
      console.log(`  local: ${l.rowsAffected} | turso: ${p.rowsAffected}`)
    }
  }

  // 2) Sheet: corregir la fila del PENN Battle y el precio del JEERKOOL.
  const sheet = await readAllRows()
  const col = (h: string) => sheet.headers.indexOf(h)
  const iUrl = col('amazonUrl')
  const iPrice = col('amazonPrice')
  const iOrig = col('amazonOriginalPrice')
  const iAeUrl = col('aliexpressUrl')
  const iAePrice = col('aliexpressPrice')
  const iAeOrig = col('aliexpressOriginalPrice')
  const iName = col('name')

  let pennRow = -1
  let jeerRow = -1
  for (let i = 0; i < sheet.rows.length; i++) {
    if (iUrl >= 0 && (sheet.rows[i][iUrl] || '').includes('B0D19MW8K8')) pennRow = i
    if (iAeUrl >= 0 && (sheet.rows[i][iAeUrl] || '').includes('32890416145')) jeerRow = i
  }
  if (jeerRow === -1 && iName >= 0) {
    for (let i = 0; i < sheet.rows.length; i++) {
      if ((sheet.rows[i][iName] || '').toLowerCase().includes('jeerkool')) jeerRow = i
    }
  }

  console.log(`Sheet: fila PENN Battle ${pennRow >= 0 ? `#${pennRow + 2}` : 'NO ENCONTRADA'} | fila JEERKOOL ${jeerRow >= 0 ? `#${jeerRow + 2}` : 'NO ENCONTRADA'}`)

  if (APPLY && pennRow >= 0) {
    await updateCell(pennRow + 1, iUrl, 'https://www.amazon.es/dp/B08BQSBYLH')
    await updateCell(pennRow + 1, iPrice, 69.99)
    await updateCell(pennRow + 1, iOrig, '')
    console.log('  Sheet PENN actualizado.')
  }
  if (APPLY && jeerRow >= 0 && iAePrice >= 0) {
    await updateCell(jeerRow + 1, iAePrice, 78.69)
    if (iAeOrig >= 0) await updateCell(jeerRow + 1, iAeOrig, '')
    console.log('  Sheet JEERKOOL actualizado.')
  }

  // 3) Candidatos pending para el post de invierno y el roundup 51.
  const ids: number[] = []
  for (const c of candidates) {
    const existing = (await local.execute({ sql: 'SELECT id, status FROM pending_candidates WHERE asin = ? OR url = ?', args: [c.asin, c.url] })).rows[0]
    if (existing) {
      console.log(`Candidato existente ${c.asin}: id ${existing.id} (${existing.status}) → pending`)
      if (APPLY) {
        await local.execute({
          sql: `UPDATE pending_candidates SET title=?, price=?, originalPrice=NULL, rating=?, reviews=?, url=?, keyword=?, category=?, imageUrl=?, brand=?, score=80, source='Revisión manual 2026-12-08', status='pending', updated_at=datetime('now') WHERE id=?`,
          args: [c.title, c.price, c.rating, c.reviews, c.url, c.keyword, c.category, c.imageUrl, c.brand, existing.id],
        })
      }
      ids.push(Number(existing.id))
    } else {
      console.log(`Candidato nuevo ${c.asin}: ${c.title}`)
      if (APPLY) {
        const r = await local.execute({
          sql: `INSERT INTO pending_candidates (asin, title, price, originalPrice, rating, reviews, url, keyword, category, imageUrl, brand, ean, score, source, status, created_at, updated_at)
                VALUES (?, ?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, NULL, 80, 'Revisión manual 2026-12-08', 'pending', datetime('now'), datetime('now'))`,
          args: [c.asin, c.title, c.price, c.rating, c.reviews, c.url, c.keyword, c.category, c.imageUrl, c.brand],
        })
        ids.push(Number(r.lastInsertRowid))
      }
    }
  }

  console.log('\nIDs para auto-approve:', ids.join(','))
  console.log('Siguiente: npx tsx scripts/auto-approve-curated.ts --ids=' + ids.join(',') + ' --apply')

  local.close()
  prod.close()
}

main().catch((e) => { console.error(e); process.exit(1) })
