// PROPÓSITO: actualizar rating, nº de valoraciones, stock e imagen de los 6 carretes de arrastre
// verificados contra la ficha de Amazon el 21-dic-2026 (guía de arrastre/curricán), en local y Turso.
// FECHA: 2026-12-21
// Uso: npx tsx scripts/_archive/update-arrastre-deals-2026-12-21.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'
import path from 'path'

const prodEnv = config({ path: '.env.vercel' }).parsed || {}
for (const [k, v] of Object.entries(prodEnv)) {
  if (v !== '' && process.env[k] === undefined) process.env[k] = v
}

const updates = [
  {
    asin: 'B00EOTBNUY',
    slug: 'penn-squall-sql50vsw-carrete-de-arrastre-de-palanca-para-embarcacin',
    rating: 4.6,
    reviewCount: 366,
    stockStatus: 'in_stock',
    imageUrl: 'https://m.media-amazon.com/images/I/718dF+07AKL._AC_SL1500_.jpg',
  },
  {
    asin: 'B00U7W9K02',
    slug: 'shimano-torium-sw-saltwater-stardrag---carrete-mulitplier-para-zurdos-y-diestros',
    rating: 4.6,
    reviewCount: 55,
    stockStatus: 'in_stock',
    imageUrl: 'https://m.media-amazon.com/images/I/61DXfMqj9xL._AC_SL1500_.jpg',
  },
  {
    asin: 'B07WP6GMGQ',
    slug: 'penn-fathom-ii-star-drag-carrete-de-arrastre-para-embarcacin',
    rating: 4.5,
    reviewCount: 71,
    stockStatus: 'in_stock',
    imageUrl: 'https://m.media-amazon.com/images/I/71aIazyQJjL._AC_SL1500_.jpg',
  },
  {
    asin: 'B00470KBS0',
    slug: 'penn-carrete-especial-senador',
    rating: 4.6,
    reviewCount: 360,
    stockStatus: 'in_stock',
    imageUrl: 'https://m.media-amazon.com/images/I/51gc-XSV2lL._AC_SL1000_.jpg',
  },
  {
    asin: 'B096G8S1ZD',
    slug: 'penn-squall-ii-level-wind-carrete-de-pesca-convencional',
    rating: 4.4,
    reviewCount: 343,
    stockStatus: 'in_stock',
    imageUrl: 'https://m.media-amazon.com/images/I/71BphtSoEeL._AC_SL1500_.jpg',
  },
  {
    asin: 'B000CC96VK',
    slug: 'okuma-magda-pro-line-counter-levelwind---carrete-de-arrastre',
    rating: 4.2,
    reviewCount: 389,
    stockStatus: 'in_stock',
    imageUrl: 'https://m.media-amazon.com/images/I/71MbaGagrFL._AC_SL1500_.jpg',
  },
]

async function main() {
  const apply = process.argv.includes('--apply')
  const localUrl = 'file:///' + path.resolve('data', 'pescatch.db').replace(/\\/g, '/')
  const local = createClient({ url: localUrl })
  const prod = createClient({ url: process.env.TURSO_DATABASE_URL!, authToken: process.env.TURSO_AUTH_TOKEN })

  for (const [label, db] of [['LOCAL', local], ['TURSO', prod]] as const) {
    for (const u of updates) {
      const before = (await db.execute({
        sql: 'SELECT id, slug, salePrice, originalPrice, rating, reviewCount, stockStatus, imageUrl FROM deals WHERE asin = ? AND slug = ?',
        args: [u.asin, u.slug],
      })).rows[0] as Record<string, unknown> | undefined
      if (!before) {
        console.log(`[${label}] NO ENCONTRADO ${u.asin} ${u.slug}`)
        continue
      }
      console.log(`[${label}] ${u.asin} | ${before.rating}★/${before.reviewCount} -> ${u.rating}★/${u.reviewCount} | ${before.salePrice}€ | ${before.stockStatus} -> ${u.stockStatus}`)
      if (apply) {
        const res = await db.execute({
          sql: 'UPDATE deals SET rating = ?, reviewCount = ?, stockStatus = ?, imageUrl = ?, updatedAt = ? WHERE asin = ? AND slug = ?',
          args: [u.rating, u.reviewCount, u.stockStatus, u.imageUrl, new Date().toISOString(), u.asin, u.slug],
        })
        if (res.rowsAffected !== 1) throw new Error(`Filas actualizadas ${res.rowsAffected} en ${label}: ${u.slug}`)
      }
    }
  }
  local.close()
  prod.close()
  console.log(apply ? '✅ Aplicado' : '[DRY-RUN] Añade --apply para actualizar')
}

main().catch((e) => { console.error(e); process.exit(1) })
