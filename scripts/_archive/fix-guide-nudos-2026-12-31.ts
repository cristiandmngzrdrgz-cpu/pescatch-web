// PROPÓSITO: dejar lista la guía de nudos (draft 14-ene-2027) con fichas reales y verificadas el 31-dic-2026:
//   - Fuera el Berkley Sick Fluorocarbon Leader (B09TLHQ9Y1): no existe como deal ni en Sheet; en Amazon el
//     precio depende de la talla (10,99 € otras / desde 17,44 € la 0,30 mm) y la guía lo daba a 9,29 €.
//   - Entra el Daiwa J-Braid Grand X8E 300 m 0,22 mm (35,00 €, 4,6★ 39, verificado el 30-dic) como trenzado.
//   - Se quedan anzuelos 49pcs (13,47 €, 4,4★ 709) y nylon 0,5 mm 200 m (5,59 €, 4,4★ 143).
//   - Parchea rating/reviewCount de los 3 deals (Amazon) en local + Turso.
// FECHA: 2026-12-31
// Uso: npx tsx scripts/_archive/fix-guide-nudos-2026-12-31.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient, type Client } from '@libsql/client'
import path from 'path'

const SLUG = 'nudos-de-pesca-esenciales'
const APPLY = process.argv.includes('--apply')

const RATINGS = [
  { asin: 'B094N7S1DL', rating: 4.4, reviews: 709, label: '49pcs anzuelos' },
  { asin: 'B0DZ2JSW85', rating: 4.4, reviews: 143, label: 'Nylon 0,5 mm 200 m' },
  { asin: 'B07N6LLHRV', rating: 4.4, reviews: 428, label: 'Shimano Kairiki 8 300 m' },
  { asin: 'B09TLHQ9Y1', rating: 4.3, reviews: 718, label: 'Berkley Sick Fluorocarbon (sin deal)' },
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

async function patchRatings(db: Client, label: string) {
  for (const r of RATINGS) {
    const cur = (await db.execute({ sql: 'SELECT id, slug, rating, reviewCount FROM deals WHERE asin=?', args: [r.asin] })).rows[0]
    if (!cur) { console.log(`  — [${label}] ${r.asin} (${r.label}): sin deal`); continue }
    if (Number(cur.rating) === r.rating && Number(cur.reviewCount) === r.reviews) { console.log(`  ✓ [${label}] ${r.asin}: ya al día`); continue }
    console.log(`  ${APPLY ? '✎' : '·'} [${label}] ${r.asin} ${r.label}: ${cur.rating}★/${cur.reviewCount} → ${r.rating}★/${r.reviews}`)
    if (APPLY) {
      await db.execute({
        sql: 'UPDATE deals SET rating=?, reviewCount=?, updatedAt=? WHERE id=?',
        args: [r.rating, r.reviews, new Date().toISOString(), String(cur.id)],
      })
      const pid = (await db.execute({ sql: 'SELECT productId FROM deals WHERE id=?', args: [String(cur.id)] })).rows[0]?.productId
      if (pid) await db.execute({ sql: 'UPDATE products SET rating=?, reviewCount=? WHERE id=?', args: [r.rating, r.reviews, String(pid)] })
    }
  }
}

const products = [
  {
    title: 'Daiwa J-Braid Grand X8E 300 m 0,22 mm',
    rating: 4.6,
    image: 'https://m.media-amazon.com/images/I/71eLTkPalqS._AC_UL320_.jpg',
    badge: 'Trenzado 8 hebras',
    badgeColor: '#22C55E',
    scores: { 'Resistencia nudo': 92, Suavidad: 90, Visibilidad: 88, Precio: 84 },
    stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B097H2RCD2?th=1&psc=1&tag=pescatch-21', price: '35,00€' }],
    slug: 'daiwa-j-braid-grand-x8e-300-m-022-mm-trenzado-multicolor',
  },
  {
    title: '49pcs Anzuelos cabeza plomada',
    rating: 4.4,
    image: 'https://m.media-amazon.com/images/I/71i-qtNVDTS._AC_UL320_.jpg',
    badge: 'Anzuelos',
    badgeColor: '#F59E0B',
    scores: { Afilado: 88, Variedad: 92, Precio: 95, Dureza: 84 },
    stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B094N7S1DL?th=1&psc=1&tag=pescatch-21', price: '13,47€' }],
    slug: '49pcs-anzuelos-de-pesca-mar-cabeza-plomada-anzuelo-de-plomo-afilados-anzuelos-de',
  },
  {
    title: 'Nylon 0,5 mm 200 m',
    rating: 4.4,
    image: 'https://m.media-amazon.com/images/I/71YMy2qFEsL._AC_UL320_.jpg',
    badge: 'Para practicar',
    badgeColor: '#8B5CF6',
    scores: { 'Resistencia nudo': 82, Memoria: 75, Precio: 96, Versatilidad: 85 },
    stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B0DZ2JSW85?th=1&psc=1&tag=pescatch-21', price: '5,59€' }],
    slug: '05mm200m-hilo-de-pesca-transparente-monofilamento-de-nylon-lneas-de-pesca-hilo-d',
  },
]

async function patchGuide(db: Client) {
  const row = (await db.execute({ sql: 'SELECT id, content, status, hidden FROM posts WHERE slug=?', args: [SLUG] })).rows[0]
  if (!row) { console.log('No existe la guía', SLUG); return }
  let c = String(row.content)

  // 1. Bloque PRODUCTS_DATA
  c = c.replace(/<!-- PRODUCTS_DATA: [\s\S]*? -->/, `<!-- PRODUCTS_DATA: ${JSON.stringify(products)} -->`)

  // 2. Tabla del kit (3 fichas)
  const oldTable = `| Producto | Para qué | Precio |
|----------|----------|--------|
| [Shimano Kairiki 8 300 m](/deals/shimano-kairiki-8-300-metros-multicolor-hilo-de-pesca-trenzado-59wpla68r2) | Trenzado para el Palomar y el Albright | 22,99 € |
| Berkley Sick Fluorocarbon Leader ([análisis](/blog/mejor-fluorocarbono-2026)) | Bajo para el Albright | 9,29 € |
| [49pcs Anzuelos cabeza plomada](/deals/49pcs-anzuelos-de-pesca-mar-cabeza-plomada-anzuelo-de-plomo-afilados-anzuelos-de) | Anzuelos con ojal para practicar | 13,47 € |
| [Nylon 0,5 mm 200 m](/deals/05mm200m-hilo-de-pesca-transparente-monofilamento-de-nylon-lneas-de-pesca-hilo-d) | La línea más barata para hacer vueltas | 5,59 € |`
  const newTable = `| Producto | Para qué | Precio |
|----------|----------|--------|
| [Daiwa J-Braid Grand X8E 300 m 0,22 mm](/deals/daiwa-j-braid-grand-x8e-300-m-022-mm-trenzado-multicolor) | Trenzado de 8 hebras para el Palomar y el Albright | 35,00 € |
| [49pcs Anzuelos cabeza plomada](/deals/49pcs-anzuelos-de-pesca-mar-cabeza-plomada-anzuelo-de-plomo-afilados-anzuelos-de) | Anzuelos con ojal para practicar | 13,47 € |
| [Nylon 0,5 mm 200 m](/deals/05mm200m-hilo-de-pesca-transparente-monofilamento-de-nylon-lneas-de-pesca-hilo-d) | Monofilamento barato para hacer vueltas | 5,59 € |`
  if (!c.includes(oldTable)) throw new Error('No se encontró la tabla del kit con el texto esperado')
  c = c.replace(oldTable, newTable)

  // 3. Marcadores de tarjeta: Palomar→anzuelos(2), Albright→Daiwa(1), quitar el de la tabla de líneas, kit→nylon(3)
  const mPalomar = '<!--PRODUCT_IMG:3-->'
  const mAlbright = '<!--PRODUCT_IMG:2-->'
  const mLines = '<!--PRODUCT_IMG:1-->'
  const mKit = '<!--PRODUCT_IMG:4-->'
  for (const m of [mPalomar, mAlbright, mLines, mKit]) if (!c.includes(m)) throw new Error('No se encontró el marcador ' + m)
  c = c.replace(mPalomar, '@@M_HOOKS@@')
  c = c.replace(mAlbright, '@@M_BRAID@@')
  c = c.replace(mLines, '@@M_DROP@@')
  c = c.replace(mKit, '@@M_NYLON@@')
  // quitar el marcador de la tabla de líneas junto con su salto de línea
  c = c.replace(/\n*@@M_DROP@@\n*/g, '\n\n')
  c = c.replace('@@M_HOOKS@@', '<!--PRODUCT_IMG:2-->')
  c = c.replace('@@M_BRAID@@', '<!--PRODUCT_IMG:1-->')
  c = c.replace('@@M_NYLON@@', '<!--PRODUCT_IMG:3-->')

  const checks = ['Berkley', 'Sick Fluorocarbon', 'Kairiki', '9,29', '22,99', '@@M_']
  const leftover = checks.filter(x => c.includes(x))
  if (leftover.length) throw new Error('Quedan restos en la guía: ' + leftover.join(', '))
  const markers = [...c.matchAll(/<!--PRODUCT_IMG:(\d)-->/g)].map(m => Number(m[1]))
  console.log('  marcadores:', JSON.stringify(markers), '| PRODUCTS_DATA:', (JSON.parse(c.match(/<!-- PRODUCTS_DATA: ([\s\S]*?) -->/)![1]) as unknown[]).length)
  if (JSON.stringify(markers) !== JSON.stringify([2, 1, 3])) throw new Error('Marcadores inesperados: ' + JSON.stringify(markers))

  if (c === String(row.content)) { console.log('  Guía ya actualizada'); return }
  console.log(`  ${APPLY ? '✎' : '·'} guía ${SLUG}: ${String(row.content).length} → ${c.length} chars`)
  if (APPLY) {
    await db.execute({ sql: 'UPDATE posts SET content=?, updatedAt=? WHERE id=?', args: [c, new Date().toISOString(), String(row.id)] })
  }
}

async function main() {
  console.log(`[${APPLY ? 'APPLY' : 'DRY-RUN'}]`)
  const ldb = localDb()
  await patchRatings(ldb, 'local')
  await patchGuide(ldb)
  const pdb = prodDb()
  if (pdb) await patchRatings(pdb, 'turso')
  else console.log('Sin TURSO_DATABASE_URL — no se toca Turso')
  if (!APPLY) console.log('\n[DRY-RUN] usa --apply para escribir')
}

main().catch(e => { console.error(e); process.exit(1) })
