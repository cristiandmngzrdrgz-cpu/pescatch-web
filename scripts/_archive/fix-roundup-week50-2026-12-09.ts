// PROPÓSITO: aplicar el refresh del 9-dic al roundup de la semana 50: Sandeel 9,38 €,
// X-Rap 19,10 € con el tachado real de 22,87 € (−16 %) y fechas del 8 al 10 de diciembre.
// FECHA: 2026-12-09
import { createClient } from '@libsql/client'

const SLUG = 'chollos-pesca-semana-50-2026'
const local = createClient({ url: 'file:data/pescatch.db' })

function rep(text: string, oldStr: string, newStr: string): string {
  const count = text.split(oldStr).length - 1
  if (count === 0) throw new Error(`No encontrado: ${oldStr.slice(0, 90)}`)
  return text.split(oldStr).join(newStr)
}

async function main() {
  const row = (await local.execute({
    sql: 'SELECT content, excerpt, metaTitle, metaDescription FROM posts WHERE slug = ?',
    args: [SLUG],
  })).rows[0]
  if (!row) throw new Error('Post no encontrado')

  let content = String(row.content)

  // Intro: el X-Rap sí lleva descuento real
  content = rep(
    content,
    'Ninguna lleva tachado real hoy, 8 de diciembre: las siete van a precio de ficha porque no vamos a inventar un descuento.',
    'Solo el X-Rap Saltwater lleva un descuento real hoy, 10 de diciembre (−16 %); las otras seis van a precio de ficha porque no vamos a inventar un descuento.'
  )

  // Tabla resumen
  content = rep(
    content,
    '| 3 | Rapala X-Rap Saltwater 10 cm — slashbait suspending | 18,75€ | — | Amazon |',
    '| 3 | Rapala X-Rap Saltwater 10 cm — slashbait suspending | 19,10€ | −16 % | Amazon |'
  )

  // Prosa del X-Rap
  content = rep(
    content,
    'Si pescas en roca, los triples se cambian por unos más fuertes. Sin tachado: el precio es el de la ficha.',
    'Si pescas en roca, los triples se cambian por unos más fuertes. El tachado es real: 22,87€ de precio recomendado.'
  )

  // Stock de la Wrath II
  content = rep(
    content,
    'Quedaban 3 unidades al verificar el 8 de diciembre.',
    'Quedaban 3 unidades al verificar el 10 de diciembre.'
  )

  // FAQ: descuentos reales
  content = rep(
    content,
    'Hoy, 8 de diciembre de 2026, ninguno de los siete lleva tachado real en Amazon: los siete se publican a precio de ficha, sin porcentaje inventado. Si en tu visita aparece un descuento, es que el precio ha cambiado después de nuestra verificación.',
    'Hoy, 10 de diciembre de 2026, seis de los siete van a precio de ficha y solo el Rapala X-Rap Saltwater lleva un descuento real: 19,10€ frente a 22,87€ de precio recomendado (−16 %). Si en tu visita aparece otro descuento, es que el precio ha cambiado después de nuestra verificación.'
  )

  // FAQ: fecha de la verificación de precios
  content = rep(
    content,
    'Están verificados el 8 de diciembre de 2026 contra la página de cada producto.',
    'Están verificados el 10 de diciembre de 2026 contra la página de cada producto.'
  )

  // Resto de menciones de precio (presupuesto, FAQ, cards)
  content = rep(content, '9,56€', '9,38€')
  content = rep(content, '18,75€', '19,10€')

  if (content.includes('9,56') || content.includes('18,75')) throw new Error('Quedan precios viejos')
  if (content.includes('8 de diciembre')) throw new Error('Queda la fecha vieja')

  const excerpt = String(row.excerpt)
    .replace('verificados el 8 de diciembre: de 9,56€ a 189,99€. Todos a precio de ficha, sin descuentos inventados.', 'verificados el 10 de diciembre: de 9,38€ a 189,99€. Seis a precio de ficha y el X-Rap con un −16 % real.')
  if (excerpt.includes('9,56')) throw new Error('Excerpt sin actualizar')
  const metaTitle = String(row.metaTitle).replace('desde 9,56€', 'desde 9,38€')
  if (metaTitle.includes('9,56')) throw new Error('metaTitle sin actualizar')
  const metaDescription = String(row.metaDescription)
    .replace('verificados el 8 de diciembre: señuelos Rapala desde 9,56€', 'verificados el 10 de diciembre: señuelos Rapala desde 9,38€')
  if (metaDescription.includes('9,56') || metaDescription.includes('8 de diciembre')) throw new Error('metaDescription sin actualizar')

  await local.execute({
    sql: 'UPDATE posts SET content = ?, excerpt = ?, metaTitle = ?, metaDescription = ?, updatedAt = datetime(\'now\') WHERE slug = ?',
    args: [content, excerpt, metaTitle, metaDescription, SLUG],
  })

  console.log('✅ Post actualizado en local')
  console.log('   content:', content.length, 'chars | 9,38€:', content.split('9,38€').length - 1, '| 19,10€:', content.split('19,10€').length - 1)
  console.log('   excerpt:', excerpt)
  console.log('   metaTitle:', metaTitle)
  console.log('   metaDescription:', metaDescription)
  local.close()
}

main().catch((err) => {
  console.error('Error fatal:', err)
  process.exit(1)
})
