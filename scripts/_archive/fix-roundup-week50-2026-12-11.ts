// PROPÓSITO: aplicar la verificación del 11-dic al roundup de la semana 50 y a sus deals.
//            Sandeel 8,39 € (−7 %, 8,99 €), Kit Trucha 32,17 €, Tormentor2 42,19 € (−6 %),
//            Wrath II 46,89 € (−6 %) y Squall II 142,49 € (−25 %). X-Rap y Jointed sin cambios.
// FECHA: 2026-12-11
// USO: npx tsx scripts/_archive/fix-roundup-week50-2026-12-11.ts [--apply]
import 'dotenv/config'
import { createClient } from '@libsql/client'

const APPLY = process.argv.includes('--apply')
const SLUG = 'chollos-pesca-semana-50-2026'
const db = createClient({ url: 'file:data/pescatch.db' })
const today = new Date().toISOString().split('T')[0]

function rep(text: string, oldStr: string, newStr: string): string {
  const count = text.split(oldStr).length - 1
  if (count === 0) throw new Error(`No encontrado: ${oldStr.slice(0, 100)}`)
  return text.split(oldStr).join(newStr)
}

function repAll(text: string, oldStr: string, newStr: string): string {
  return text.split(oldStr).join(newStr)
}

const deals = [
  { asin: 'B097LN6TZQ', title: 'Sandeel V2', price: 8.39, original: 8.99, pct: 7 },
  { asin: 'B004VML156', title: 'Kit Trucha', price: 32.17, original: 32.17, pct: 0 },
  { asin: 'B0DLG58LBY', title: 'Tormentor2 Travel', price: 42.19, original: 44.99, pct: 6 },
  { asin: 'B0CDLWP36J', title: 'Wrath II', price: 46.89, original: 49.99, pct: 6 },
  { asin: 'B096G8S1ZD', title: 'Squall II Level Wind', price: 142.49, original: 189.99, pct: 25 },
]

async function main() {
  const row = (await db.execute({
    sql: 'SELECT content, excerpt, metaTitle, metaDescription FROM posts WHERE slug = ?',
    args: [SLUG],
  })).rows[0]
  if (!row) throw new Error('Post no encontrado')

  let content = String(row.content)

  // Intro: cinco descuentos reales hoy
  content = rep(
    content,
    'Solo el X-Rap Saltwater lleva un descuento real hoy, 10 de diciembre (−16 %); las otras seis van a precio de ficha porque no vamos a inventar un descuento.',
    'Cinco llevan descuento real hoy, 11 de diciembre (Sandeel −7 %, X-Rap −16 %, Tormentor2 −6 %, Wrath II −6 % y Squall II −25 %); las otras dos van a precio de ficha porque no vamos a inventar un descuento.'
  )

  // Precios nuevos en todo el contenido (tabla, cards, prosa y FAQ)
  for (const [oldP, newP] of [['9,38€', '8,39€'], ['31,46€', '32,17€'], ['44,99€', '42,19€'], ['49,99€', '46,89€'], ['189,99€', '142,49€']] as const) {
    if (!content.includes(oldP)) throw new Error(`Precio no encontrado en el post: ${oldP}`)
    content = repAll(content, oldP, newP)
  }

  // Tabla: descuentos reales
  content = rep(
    content,
    '| 1 | Savage Gear Sandeel V2 — imitación de lanzón | 8,39€ | — | Amazon |',
    '| 1 | Savage Gear Sandeel V2 — imitación de lanzón | 8,39€ | −7 % | Amazon |'
  )
  content = rep(
    content,
    '| 5 | Abu Garcia Tormentor2 Travel — caña de viaje | 42,19€ | — | Amazon |',
    '| 5 | Abu Garcia Tormentor2 Travel — caña de viaje | 42,19€ | −6 % | Amazon |'
  )
  content = rep(
    content,
    '| 6 | Penn Wrath II — caña de barco | 46,89€ | — | Amazon |',
    '| 6 | Penn Wrath II — caña de barco | 46,89€ | −6 % | Amazon |'
  )
  content = rep(
    content,
    '| 7 | PENN Squall II Level Wind 50 — carrete convencional | 142,49€ | — | Amazon |',
    '| 7 | PENN Squall II Level Wind 50 — carrete convencional | 142,49€ | −25 % | Amazon |'
  )

  // Prosa: Sandeel
  content = rep(
    content,
    '**Pros:** 8,39€ a precio de ficha por una imitación de lanzón',
    '**Pros:** 8,39€ frente a 8,99€ (−7 %) por una imitación de lanzón'
  )
  content = rep(
    content,
    'hay que cambiarlo cada temporada. Sin tachado: el precio es el de la ficha.',
    'hay que cambiarlo cada temporada. El tachado es real: precio recomendado 8,99€.'
  )

  // Prosa: Tormentor2
  content = rep(
    content,
    '**Pros:** 42,19€ por una caña de viaje',
    '**Pros:** 42,19€ frente a 44,99€ (−6 %) por una caña de viaje'
  )
  content = rep(
    content,
    'las uniones piden cuidado. Sin tachado: el precio es el de la ficha.',
    'las uniones piden cuidado. El tachado es real: precio recomendado 44,99€.'
  )

  // Prosa: Wrath II (hoy en stock, con tachado)
  content = rep(
    content,
    '**Pros:** 46,89€ por una caña de barco',
    '**Pros:** 46,89€ frente a 49,99€ (−6 %) por una caña de barco'
  )
  content = rep(
    content,
    'Quedaban 3 unidades al verificar el 10 de diciembre. Sin tachado: el precio es el de la ficha.',
    'Hoy figura en stock. El tachado es real: precio recomendado 49,99€.'
  )

  // Prosa: Squall II
  content = rep(
    content,
    '**Pros:** 142,49€ por un carrete convencional',
    '**Pros:** 142,49€ frente a 189,99€ (−25 %) por un carrete convencional'
  )
  content = rep(
    content,
    'Sin tachado, y es el más caro de la lista.',
    'El tachado es real (precio recomendado 189,99€) y es el más caro de la lista.'
  )

  // FAQ: descuentos reales
  content = rep(
    content,
    'Hoy, 10 de diciembre de 2026, seis de los siete van a precio de ficha y solo el Rapala X-Rap Saltwater lleva un descuento real: 19,10€ frente a 22,87€ de precio recomendado (−16 %). Si en tu visita aparece otro descuento, es que el precio ha cambiado después de nuestra verificación.',
    'Hoy, 11 de diciembre de 2026, cinco de los siete llevan descuento real con tachado en Amazon: Sandeel V2 (8,39€ frente a 8,99€, −7 %), X-Rap Saltwater (19,10€ frente a 22,87€, −16 %), Tormentor2 (42,19€ frente a 44,99€, −6 %), Wrath II (46,89€ frente a 49,99€, −6 %) y Squall II (142,49€ frente a 189,99€, −25 %). Los otros dos van a precio de ficha. Si en tu visita aparece otro precio, es que ha cambiado después de nuestra verificación.'
  )

  // FAQ: fecha de verificación
  content = rep(
    content,
    'Sí. Están verificados el 10 de diciembre de 2026 contra la página de cada producto.',
    'Sí. Están verificados el 11 de diciembre de 2026 contra la página de cada producto.'
  )

  if (content.includes('9,38€') || content.includes('31,46€') || content.includes('10 de diciembre de 2026')) {
    throw new Error('Quedan precios o fechas viejas en el contenido')
  }

  const excerpt = rep(
    String(row.excerpt),
    'Siete regalos de pesca verificados el 10 de diciembre: de 9,38€ a 189,99€. Seis a precio de ficha y el X-Rap con un −16 % real.',
    'Siete regalos de pesca verificados el 11 de diciembre: de 8,39€ a 142,49€. Cinco con descuento real (hasta −25 %) y dos a precio de ficha.'
  )
  const metaTitle = rep(String(row.metaTitle), 'desde 9,38€', 'desde 8,39€')
  const metaDescription = rep(
    String(row.metaDescription),
    'Siete regalos de pesca verificados el 10 de diciembre: señuelos Rapala desde 9,38€, cañas Abu Garcia y PENN y un carrete de 189,99€.',
    'Siete regalos de pesca verificados el 11 de diciembre: señuelos Rapala desde 8,39€, cañas Abu Garcia y PENN y un carrete de 142,49€.'
  )

  console.log(`=== fix roundup semana 50 (${APPLY ? 'APPLY' : 'DRY-RUN'}) ===`)
  console.log(`Contenido: ${content.length} chars`)
  console.log(`8,39€: ${content.split('8,39€').length - 1} | 19,10€: ${content.split('19,10€').length - 1} | 42,19€: ${content.split('42,19€').length - 1} | 46,89€: ${content.split('46,89€').length - 1} | 142,49€: ${content.split('142,49€').length - 1}`)
  console.log(`Excerpt: ${excerpt}`)
  console.log(`MetaTitle: ${metaTitle}`)
  console.log(`MetaDescription: ${metaDescription}`)

  for (const d of deals) {
    const res = await db.execute({
      sql: 'SELECT id, title, salePrice, originalPrice, discountPercent, stockStatus FROM deals WHERE asin = ?',
      args: [d.asin],
    })
    const deal = res.rows[0]
    if (!deal) throw new Error(`Deal no encontrado: ${d.asin} ${d.title}`)
    console.log(`- ${d.title}: ${deal.salePrice}/${deal.originalPrice} (${deal.discountPercent}%) -> ${d.price}/${d.original} (${d.pct}%) [${deal.stockStatus}]`)
  }

  if (!APPLY) {
    console.log('\nDry-run. Usa --apply para escribir en local.')
    return
  }

  await db.execute({
    sql: "UPDATE posts SET content = ?, excerpt = ?, metaTitle = ?, metaDescription = ?, updatedAt = datetime('now') WHERE slug = ?",
    args: [content, excerpt, metaTitle, metaDescription, SLUG],
  })

  for (const d of deals) {
    const res = await db.execute({
      sql: 'SELECT id FROM deals WHERE asin = ?',
      args: [d.asin],
    })
    const dealId = String(res.rows[0].id)
    await db.execute({
      sql: `UPDATE deals SET salePrice = ?, originalPrice = ?, discountPercent = ?,
              pendingPrice = NULL, pendingPriceCount = 0, stockStatus = 'in_stock', updatedAt = ?
            WHERE id = ?`,
      args: [d.price, d.original, d.pct, new Date().toISOString(), dealId],
    })
    const ph = await db.execute({
      sql: 'SELECT COUNT(*) as c FROM price_history WHERE dealId = ? AND date = ?',
      args: [dealId, today],
    })
    if (Number((ph.rows[0] as any)?.c ?? 0) === 0) {
      await db.execute({
        sql: 'INSERT INTO price_history (dealId, date, price) VALUES (?, ?, ?)',
        args: [dealId, today, d.price],
      })
    }
  }

  console.log('\n✅ Post y deals actualizados en local.')
}

main().catch((err) => {
  console.error('Error fatal:', err)
  process.exit(1)
})
