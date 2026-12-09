// PROPÓSITO: retirar el PENN Battle 5000 Kit (talla 5000 no disponible; el ASIN abre la 1000)
// y sustituirlo en el post de la semana 49 por el PENN Surfblaster III 7000 (99,99 €, −38 % real).
// FECHA: 2026-12-09
import { createClient } from '@libsql/client'

const SLUG = 'chollos-pesca-semana-49-2026'
const local = createClient({ url: 'file:data/pescatch.db' })

function rep(text: string, oldStr: string, newStr: string): string {
  const count = text.split(oldStr).length - 1
  if (count !== 1) throw new Error(`Esperaba 1 ocurrencia, hay ${count}: ${oldStr.slice(0, 100)}`)
  return text.split(oldStr).join(newStr)
}

const NEW_CARD = {
  title: 'PENN Surfblaster III 7000',
  rating: 4.5,
  image: 'https://m.media-amazon.com/images/I/718wS6uEdQS._AC_SL1500_.jpg',
  badge: '−38%',
  badgeColor: '#F59E0B',
  scores: { Lance: 95, Sal: 92, Precio: 90, Durabilidad: 88 },
  stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B08MPM7SC9?th=1&psc=1&tag=pescatch-21', price: '99,99€' }],
  slug: 'penn-surfblaster-iii-carrete-de-pesca-de-lanzamiento-largo-para-surf-playa-y-pes',
}

const NEW_SECTION = `### 8. PENN Surfblaster III 7000

<!--PRODUCT_IMG:8-->

PENN Surfblaster III 7000

**Pros:** 99,99€ frente a 159,99€ (−38%) por el Surfblaster III 7000, un carrete de surfcasting con bobina grande para lanzar lejos desde playa o roca. Es el regalo serio para quien pesca en mar y quiere un carrete que dure: 4,5★ con 253 valoraciones y 60€ de descuento real. **Contras:** Es pesado para spinning ligero y pide una caña de surf a juego. Si el pescador no hace surfcasting, no es su carrete.`

async function main() {
  const row = (await local.execute({
    sql: 'SELECT content, excerpt, metaDescription, relatedAsins FROM posts WHERE slug = ?',
    args: [SLUG],
  })).rows[0]
  if (!row) throw new Error('Post no encontrado')

  let content = String(row.content)

  // 1. Intro: el Battle ya no forma parte de los cinco descuentos
  content = rep(
    content,
    'Cinco llevan descuento real hoy, 3 de diciembre; los otros tres van a precio de ficha porque no hay tachado y no vamos a inventarlo. Todo verificado contra la página de Amazon.',
    'Cinco llevan descuento real; los otros tres van a precio de ficha porque no hay tachado y no vamos a inventarlo. Todo verificado contra la página de Amazon.'
  )

  // 2. Tabla resumen
  content = rep(
    content,
    '| 8 | PENN Battle 5000 Kit — carrete + bobina + funda | 105,99€ | −24% | Amazon |',
    '| 8 | PENN Surfblaster III 7000 — carrete de surfcasting | 99,99€ | −38% | Amazon |'
  )

  // 3. Sección 8 completa (H3, card marker, pros/contras)
  const start = content.indexOf('### 8. PENN Battle 5000 Kit')
  const end = content.indexOf('\n## Regalos por presupuesto', start)
  if (start < 0 || end < 0) throw new Error('No encuentro la sección 8')
  content = content.slice(0, start) + NEW_SECTION + content.slice(end)

  // 4. Bloque de presupuesto
  content = rep(
    content,
    '**Más de 100€:** el PENN Battle 5000 Kit (105,99€), el regalo de los que duran años.',
    '**Cerca de 100€:** el PENN Surfblaster III 7000 (99,99€), el regalo de los que duran años.'
  )

  // 5. FAQ: descuentos reales
  content = rep(
    content,
    'Sí. Cinco de los ocho llevan tachado real hoy, 3 de diciembre de 2026: Realure (16,99€ a 11,99€, −29%), Original Floating (18,03€ a 15,25€, −15%), MX1 (29,99€ a 24,49€, −18%), MATEIN (45,99€ a 41,39€, −10%) y PENN Battle (139,99€ a 105,99€, −24%). Los otros tres no tienen tachado y se publican a precio de ficha, sin porcentaje inventado.',
    'Sí. Cinco de los ocho llevan tachado real en la última verificación: Realure (16,99€ a 11,99€, −29%), Original Floating (18,03€ a 15,25€, −15%), MX1 (29,99€ a 24,49€, −18%), MATEIN (45,99€ a 41,39€, −10%) y PENN Surfblaster III (159,99€ a 99,99€, −38%). Los otros tres no tienen tachado y se publican a precio de ficha, sin porcentaje inventado.'
  )

  // 6. FAQ: regalo más serio
  content = rep(
    content,
    'El PENN Battle 5000 Kit (105,99€) es el carrete de mar con bobina de repuesto y funda. Si el presupuesto es menor, el combo Tanager (41,35€) es el regalo completo para alguien que empieza o que quiere un kit de viaje.',
    'El PENN Surfblaster III 7000 (99,99€) es el carrete de surfcasting para playa y roca, con un −38% real. Si el presupuesto es menor, el combo Tanager (41,35€) es el regalo completo para alguien que empieza o que quiere un kit de viaje.'
  )

  // 7. FAQ: fecha de verificación
  content = rep(
    content,
    'Sí. Están verificados el 3 de diciembre de 2026 contra la página de cada producto. Si algo se mueve, la ficha de PesCatch y el enlace de Amazon muestran el precio actualizado.',
    'Sí. Están verificados el 3 de diciembre de 2026 contra la página de cada producto, y el Surfblaster III se comprobó el 9 de diciembre. Si algo se mueve, la ficha de PesCatch y el enlace de Amazon muestran el precio actualizado.'
  )

  // 8. Nota visible de actualización
  content = rep(
    content,
    '\n\n## Tabla resumen',
    '\n\n**Actualizado el 9 de diciembre:** el PENN Battle 5000 Kit ya no está disponible en la talla 5000. Lo hemos sustituido por el PENN Surfblaster III 7000, verificado hoy a 99,99€ (−38%).\n\n## Tabla resumen'
  )

  // 9. PRODUCTS_DATA: sustituir la card
  const marker = content.match(/<!-- PRODUCTS_DATA: ([\s\S]*?) -->/)
  if (!marker) throw new Error('No encuentro PRODUCTS_DATA')
  const products = JSON.parse(marker[1])
  const cardIdx = products.findIndex((p: { title: string }) => p.title === 'PENN Battle 5000 Kit')
  if (cardIdx < 0) throw new Error('No encuentro la card del Battle')
  products[cardIdx] = NEW_CARD
  content = content.replace(marker[0], `<!-- PRODUCTS_DATA: ${JSON.stringify(products)} -->`)

  // 10. relatedAsins
  const related = JSON.parse(String(row.relatedAsins || '[]')).map((asin: string) => asin === 'B0D19MW8K8' ? 'B08MPM7SC9' : asin)

  // Comprobaciones
  if (content.includes('105,99') || content.includes('139,99') || content.includes('B0D19MW8K8')) {
    throw new Error('Quedan restos del Battle')
  }
  if ((content.match(/Battle/g) || []).length !== 1) throw new Error('Battle debería aparecer solo en la nota de actualización')
  if ((content.match(/PRODUCT_IMG:/g) || []).length !== 8) throw new Error('Esperaba 8 marcadores PRODUCT_IMG')
  if ((content.match(/PENN Surfblaster III/g) || []).length < 5) throw new Error('Faltan menciones al Surfblaster')

  const excerpt = 'Ocho regalos de pesca verificados el 3 de diciembre (actualizado el 9): cinco con descuento real (hasta −38%) y tres a precio de ficha. Desde 11,99€ para acertar estas Navidades.'
  const metaDescription = 'Ocho regalos de pesca verificados: cinco con descuento real (hasta −38%) y tres a precio de ficha. Desde 11,99€. Sin porcentajes inventados.'

  await local.execute({
    sql: "UPDATE posts SET content = ?, excerpt = ?, metaDescription = ?, relatedAsins = ?, updatedAt = datetime('now') WHERE slug = ?",
    args: [content, excerpt, metaDescription, JSON.stringify(related), SLUG],
  })

  const deal = await local.execute({
    sql: "UPDATE deals SET status = 'draft', stockStatus = 'out_of_stock', featured = 0, updatedAt = datetime('now') WHERE asin = 'B08BQSBYLH'",
  })

  console.log('✅ Post y deal actualizados en local')
  console.log('   content:', content.length, 'chars | Surfblaster:', (content.match(/PENN Surfblaster III/g) || []).length, '| Battle (solo nota):', (content.match(/Battle/g) || []).length)
  console.log('   products:', products.length, '| relatedAsins:', related.join(','))
  console.log('   deal rows afectadas:', deal.rowsAffected)
  local.close()
}

main().catch((err) => {
  console.error('Error fatal:', err)
  process.exit(1)
})
