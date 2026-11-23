// PROPÓSITO: fijar precio, tachado, rating y nº de reviews verificados contra ficha
//            de Amazon para los 9 picks del roundup de Black Friday (23-nov-2026).
//            Corrige el tachado falso del kit Vicloon (14,50 → 12,10, 0%).
// FECHA: 2026-11-23
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'

config({ path: '.env.vercel' })

const LOCAL_URL = 'file:data/pescatch.db'
const PROD_URL = process.env.TURSO_DATABASE_URL
const PROD_TOKEN = process.env.TURSO_AUTH_TOKEN

interface Pick {
  asin: string
  salePrice: number
  originalPrice: number
  rating: number
  reviews: number
  clearMeta?: boolean
}

const PICKS: Pick[] = [
  { asin: 'B0CDLY1JP7', salePrice: 40.99, originalPrice: 69.99, rating: 4.5, reviews: 201 },
  { asin: 'B08MPM7SC9', salePrice: 99.99, originalPrice: 159.99, rating: 4.5, reviews: 251 },
  { asin: 'B0DFRJRN6X', salePrice: 53.09, originalPrice: 79.99, rating: 4.4, reviews: 112 },
  { asin: 'B0789PHHTJ', salePrice: 29.49, originalPrice: 44.99, rating: 4.2, reviews: 534 },
  { asin: 'B0BDS3B7CR', salePrice: 60.59, originalPrice: 89.90, rating: 4.3, reviews: 156 },
  { asin: 'B0CTKCDGJY', salePrice: 95.00, originalPrice: 117.78, rating: 4.7, reviews: 64 },
  { asin: 'B0CDLWBPN4', salePrice: 126.39, originalPrice: 169.99, rating: 4.5, reviews: 295 },
  { asin: 'B00FZ08FUM', salePrice: 65.49, originalPrice: 79.99, rating: 4.3, reviews: 902 },
  { asin: 'B0FVSYNCBT', salePrice: 12.10, originalPrice: 12.10, rating: 4.5, reviews: 110, clearMeta: true },
]

function discount(sale: number, original: number): number {
  if (!original || original <= sale) return 0
  return Math.round(((original - sale) / original) * 100)
}

async function apply(url: string, label: string, token?: string) {
  const db = createClient({ url, authToken: token })
  console.log(`\n=== ${label} ===`)
  for (const p of PICKS) {
    const disc = discount(p.salePrice, p.originalPrice)
    const res = await db.execute({
      sql: `UPDATE deals
               SET salePrice = ?, originalPrice = ?, discountPercent = ?,
                   rating = ?, reviewCount = ?, stockStatus = 'in_stock',
                   metaTitle = CASE WHEN ? = 1 THEN '' ELSE metaTitle END,
                   metaDescription = CASE WHEN ? = 1 THEN '' ELSE metaDescription END,
                   updatedAt = ?
             WHERE asin = ?`,
      args: [
        p.salePrice, p.originalPrice, disc, p.rating, p.reviews,
        p.clearMeta ? 1 : 0, p.clearMeta ? 1 : 0,
        new Date().toISOString(), p.asin,
      ],
    })
    const n = Number(res.rowsAffected)
    console.log(`${n === 1 ? '✅' : '⚠️ '} ${p.asin} · ${p.salePrice.toFixed(2)} / ${p.originalPrice.toFixed(2)} · ${disc}% · ${p.rating}★/${p.reviews}${n === 1 ? '' : ' (no encontrado)'}`)
  }
}

async function main() {
  await apply(LOCAL_URL, 'LOCAL')
  if (!PROD_URL) {
    console.error('TURSO_DATABASE_URL no definido; no se toca producción')
    process.exit(1)
  }
  await apply(PROD_URL, 'TURSO', PROD_TOKEN)
}

main().catch(e => { console.error(e); process.exit(1) })
