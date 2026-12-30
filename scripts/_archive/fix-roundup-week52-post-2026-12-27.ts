// PROPÓSITO: reescribir el roundup semana 52 con los precios verificados el
//            27-dic-2026. El texto del 20-dic afirmaba que los siete llevaban
//            descuento real; hoy solo el Shakespeare Salt conserva tachado claro
//            (−38 %). Se actualizan intro, tabla, sección MX Surf, presupuestos,
//            FAQ, PRODUCTS_DATA, excerpt/meta y publishedAt (27-dic).
// FECHA: 2026-12-27
// USO: npx tsx scripts/_archive/fix-roundup-week52-post-2026-12-27.ts [--apply]
import 'dotenv/config'
import { createClient } from '@libsql/client'
import path from 'path'

const SLUG = 'chollos-pesca-semana-52-2026'

const REPLACEMENTS: Array<[string, string]> = [
  [
    '> Cerramos el año con siete chollos de pesca verificados hoy, 20 de diciembre de 2026, ordenados de menos a más precio. En esta lista todos llevan descuento real con tachado en la tienda: del −10 % del combo Mitchell Tanager al −38 % del carrete Shakespeare Salt. Hay marcas clásicas en Amazon y opciones de AliExpress con valoraciones contrastadas. Todo comprobado contra la ficha: stock, precio, descuento y valoraciones.',
    '> Cerramos el año con siete chollos de pesca verificados hoy, 27 de diciembre de 2026, ordenados de menos a más precio. Ojo al dato: esta semana solo el carrete Shakespeare Salt conserva un descuento claro (−38 %); el Mitchell Tanager, la caña Sougayilang y el Goture Tenkara llevan tachados pequeños (−4 % a −6 %) y el resto va a precio de ficha, sin inventar porcentajes. Hay marcas clásicas en Amazon y opciones de AliExpress con valoraciones contrastadas. Todo comprobado contra la ficha: stock, precio, descuento y valoraciones.',
  ],
  ['14,85€ | −18 %', '14,85€ | —'],
  ['15,36€ | −12 %', '15,79€ | −4 %'],
  ['28,14€ | −15 %', '30,00€ | −6 %'],
  ['32,59€ | −13 %', '37,99€ | —'],
  ['37,49€ | −10 %', '39,79€ | −4 %'],
  ['67,39€ | −25 %', '89,99€ | —'],
  [
    '**Pros:** 14,85€ frente a 18,03€ (−18 %) por el minnow flotante más conocido de Rapala. Cuerpo de madera de balsa de unos 10 g, flotante, con acción oscilante y anzuelos triples VMC incluidos; se usa en spinning de agua dulce y salada para lucio, bass, trucha y lubina. Con 4,7★ y 2.735 valoraciones en Amazon es el producto con más opiniones de la lista. **Contras:** Es un señuelo de 9 cm y ~10 g: con equipos muy potentes se queda corto de lance, y los triples piden cuidado al desanzuelar. El tachado es real: precio anterior 18,03€.',
    '**Pros:** 14,85€ a precio de ficha por el minnow flotante más conocido de Rapala. Cuerpo de madera de balsa de unos 10 g, flotante, con acción oscilante y anzuelos triples VMC incluidos; se usa en spinning de agua dulce y salada para lucio, bass, trucha y lubina. Con 4,7★ y 2.735 valoraciones en Amazon es el producto con más opiniones de la lista. **Contras:** Es un señuelo de 9 cm y ~10 g: con equipos muy potentes se queda corto de lance, y los triples piden cuidado al desanzuelar. Hoy la ficha no muestra tachado: pagas los 14,85€ sin descuento.',
  ],
  [
    '**Pros:** 15,36€ frente a 17,42€ (−12 %) por una caña de fibra de carbono con mango EVA, disponible en 1,8 y 2,1 m. La ficha enlazada es la versión spinning de 1,8 m e incluye un señuelo. Es una opción ligera para trucha, perca o lubina en ríos y embalses, con 4,6★ y 241 valoraciones en AliExpress. **Contras:** Los acabados y las anillas son básicos, propios de su precio, y el señuelo incluido es de regalo: no esperes calidad premium. El tachado es real: precio anterior 17,42€.',
    '**Pros:** 15,79€ frente a 16,50€ (−4 %) por una caña de fibra de carbono con mango EVA, disponible en 1,8 y 2,1 m. La ficha enlazada es la versión spinning de 1,8 m e incluye un señuelo. Es una opción ligera para trucha, perca o lubina en ríos y embalses, con 4,6★ y 244 valoraciones en AliExpress. **Contras:** Los acabados y las anillas son básicos, propios de su precio, y el señuelo incluido es de regalo: no esperes calidad premium. El tachado es pequeño: precio anterior 16,50€.',
  ],
  [
    '**Pros:** 28,14€ frente a 33,28€ (−15 %) por un combo completo de tenkara: caña de fibra de carbono de 3,6 m con mango de corcho, línea y accesorios básicos para pescar a mosca sin carrete. Es la puerta de entrada más barata a la pesca a mosca en arroyos de trucha, y llega con 4,6★ y 121 valoraciones en AliExpress. **Contras:** El tenkara no está pensado para lances largos y los accesorios son básicos. Si ya pescas a mosca con carrete, este combo se queda corto. El tachado es real: precio anterior 33,28€.',
    '**Pros:** 30,00€ frente a 31,86€ (−6 %) por un combo completo de tenkara: caña de fibra de carbono de 3,6 m con mango de corcho, línea y accesorios básicos para pescar a mosca sin carrete. Es la puerta de entrada más barata a la pesca a mosca en arroyos de trucha, y llega con 4,5★ y 115 valoraciones en AliExpress. **Contras:** El tenkara no está pensado para lances largos y los accesorios son básicos. Si ya pescas a mosca con carrete, este combo se queda corto. El tachado es pequeño: precio anterior 31,86€.',
  ],
  [
    '**Pros:** 32,59€ frente a 37,60€ (−13 %) por un carrete giratorio de cuerpo metálico con 12+1 rodamientos y 15 kg de freno, disponible en tallas de 1000 a 5000 (la ficha enlazada es la 2500). Sirve para agua dulce y salada y tiene 4,7★ con 231 valoraciones en AliExpress. **Contras:** No es gama alta: el ajuste fino no llega al de un Shimano o Daiwa. El precio es de la talla 2500 y otras tallas pueden variar. El tachado es real: precio anterior 37,60€.',
    '**Pros:** 37,99€ a precio de ficha por un carrete giratorio de cuerpo metálico con 12+1 rodamientos y 15 kg de freno, disponible en tallas de 1000 a 5000 (la ficha enlazada es la 2500). Sirve para agua dulce y salada y tiene 4,7★ con 232 valoraciones en AliExpress. **Contras:** No es gama alta: el ajuste fino no llega al de un Shimano o Daiwa. El precio es de la talla 2500 y otras tallas pueden variar. Hoy la ficha no muestra tachado: pagas los 37,99€ sin descuento.',
  ],
  [
    '**Pros:** 37,49€ frente a 41,43€ (−10 %) por un combo de caña y carrete de la gama Tanager Camuflaje de Mitchell, orientado a trucha y perca. Es un equipo completo para empezar en agua dulce sin comprar pieza a pieza, con 4,2★ y 418 valoraciones en Amazon. **Contras:** Es un combo de gama de entrada: el carrete y la caña cumplen para empezar, pero no tienen la finura de un equipo montado a piezas. Comprueba en la ficha la longitud y la acción antes de comprar. El tachado es real: precio anterior 41,43€.',
    '**Pros:** 39,79€ frente a 41,43€ (−4 %) por un combo de caña y carrete de la gama Tanager Camuflaje de Mitchell, orientado a trucha y perca. Es un equipo completo para empezar en agua dulce sin comprar pieza a pieza, con 4,2★ y 418 valoraciones en Amazon. **Contras:** Es un combo de gama de entrada: el carrete y la caña cumplen para empezar, pero no tienen la finura de un equipo montado a piezas. Comprueba en la ficha la longitud y la acción antes de comprar. El tachado es pequeño: precio anterior 41,43€.',
  ],
  [
    '**Pros:** 67,39€ frente a 89,99€ (−25 %) por un carrete giratorio de agua salada ligero, con rotación suave y 10 rodamientos, pensado para surf, playa, barco, orilla y jigging. Con 4,4★ y 136 valoraciones en Amazon es la opción más polivalente de la lista para quien pesca en mar. **Contras:** No es un carrete de gama alta para lances extremos ni peces muy grandes; mira la talla según la caña y el plomo que uses. El tachado es real: precio anterior 89,99€.',
    '**Pros:** un carrete giratorio de agua salada ligero, con rotación suave y 10 rodamientos, pensado para surf, playa, barco, orilla y jigging. Con 4,4★ y 136 valoraciones en Amazon es la opción más polivalente de la lista para quien pesca en mar. **Contras:** hoy no tiene descuento: la ficha marca 89,99€ sin tachado, así que pagas el precio completo. Tampoco es un carrete de gama alta para lances extremos ni peces muy grandes; mira la talla según la caña y el plomo que uses.',
  ],
  ['(14,85€, −18 %)', '(14,85€, a precio de ficha)'],
  ['(15,36€, −12 %)', '(15,79€, −4 %)'],
  ['(28,14€, −15 %)', '(30,00€, −6 %)'],
  ['(32,59€, −13 %)', '(37,99€, a precio de ficha)'],
  ['(37,49€, −10 %)', '(39,79€, −4 %)'],
  ['(67,39€, −25 %)', '(89,99€, a precio de ficha)'],
  ['el Okuma (32,59€) o el MX Surf (67,39€)', 'el Okuma (37,99€) o el MX Surf (89,99€)'],
  [
    'Sí. Los siete van con tachado real de la tienda a fecha de verificación, 20 de diciembre de 2026: Rapala (14,85€ frente a 18,03€, −18 %), Sougayilang (15,36€ frente a 17,42€, −12 %), Shakespeare Salt (24,83€ frente a 39,99€, −38 %), Goture Tenkara (28,14€ frente a 33,28€, −15 %), Okuma (32,59€ frente a 37,60€, −13 %), Mitchell Tanager (37,49€ frente a 41,43€, −10 %) y Mitchell MX Surf (67,39€ frente a 89,99€, −25 %). Si en tu visita aparece otro precio, ha cambiado después de la verificación.',
    'Solo uno de los siete mantiene un descuento claro a fecha de verificación, 27 de diciembre de 2026: el Shakespeare Salt (24,83€ frente a 39,99€, −38 %). La caña Sougayilang (15,79€ frente a 16,50€, −4 %), el Goture Tenkara (30,00€ frente a 31,86€, −6 %) y el Mitchell Tanager (39,79€ frente a 41,43€, −4 %) llevan un tachado pequeño. El Rapala Original (14,85€), el Okuma 12+1BB (37,99€) y el Mitchell MX Surf (89,99€) van a precio de ficha, sin descuento. Si en tu visita aparece otro precio, ha cambiado después de la verificación.',
  ],
  ['¿Qué regalo barato de última hora para Nochebuena?', '¿Qué regalo barato de última hora para Reyes?'],
  ['la caña Sougayilang (15,36€)', 'la caña Sougayilang (15,79€)'],
  ['Sougayilang (4,6★ en 241)', 'Sougayilang (4,6★ en 244)'],
  ['Goture Tenkara (4,6★ en 121)', 'Goture Tenkara (4,5★ en 115)'],
  ['Okuma (4,7★ en 231)', 'Okuma (4,7★ en 232)'],
  ['Están verificados el 20 de diciembre de 2026', 'Están verificados el 27 de diciembre de 2026'],
]

const STALE = ['67,39', '37,49', '32,59', '28,14', '15,36', '20 de diciembre', '−18 %', '−25 %', '−12 %', '−13 %', '−15 %', '−10 %', '18,03', '17,42', '33,28', '37,60', 'para Nochebuena?']

const NEW_EXCERPT =
  'Siete chollos de pesca verificados el 27 de diciembre, desde 14,85 €: el Shakespeare Salt mantiene el descuento real (−38 %); el resto va a precio de ficha o con tachados pequeños.'
const NEW_META =
  'Siete chollos de pesca verificados el 27 de diciembre: Shakespeare Salt −38 % y el resto a precio de ficha o con −4 % a −6 %, desde 14,85 €.'

function updateProductsData(content: string): string {
  const marker = '<!-- PRODUCTS_DATA:'
  const start = content.indexOf(marker)
  const end = content.indexOf('-->', start)
  if (start < 0 || end < 0) throw new Error('PRODUCTS_DATA no encontrado')
  const jsonStr = content.slice(start + marker.length, end).trim()
  const arr = JSON.parse(jsonStr) as Array<Record<string, unknown>>
  const setPrice = (i: number, price: string) => {
    const stores = arr[i].stores as Array<Record<string, unknown>>
    stores[0].price = price
  }
  setPrice(1, '15,79€')
  setPrice(3, '30,00€')
  arr[3].rating = 4.5
  setPrice(4, '37,99€')
  setPrice(5, '39,79€')
  setPrice(6, '89,99€')
  return content.slice(0, start) + marker + ' ' + JSON.stringify(arr) + ' ' + content.slice(end)
}

async function main() {
  const apply = process.argv.includes('--apply')
  if (NEW_META.length > 158) throw new Error(`metaDescription ${NEW_META.length} chars > 158`)
  const db = createClient({ url: 'file:///' + path.resolve('data', 'pescatch.db').replace(/\\/g, '/') })
  const r = await db.execute({ sql: 'SELECT * FROM posts WHERE slug = ?', args: [SLUG] })
  if (r.rows.length === 0) throw new Error(`Post no encontrado: ${SLUG}`)
  const post = r.rows[0] as Record<string, unknown>
  let content = String(post.content)

  for (const [oldStr, newStr] of REPLACEMENTS) {
    if (!content.includes(oldStr)) throw new Error(`No encontrado: ${oldStr.slice(0, 70)}…`)
    content = content.split(oldStr).join(newStr)
  }
  content = updateProductsData(content)

  for (const s of STALE) {
    if (content.includes(s)) throw new Error(`Queda texto obsoleto: ${s}`)
  }

  console.log(`Post: ${post.title}`)
  console.log(`metaDescription (${NEW_META.length} chars): ${NEW_META}`)
  console.log(`excerpt: ${NEW_EXCERPT}`)
  console.log(`publishedAt → 2026-12-27T09:00:00.000Z`)
  if (!apply) {
    console.log('\nDRY-RUN. Ejecuta con --apply para escribir en local.')
    return
  }

  await db.execute({
    sql: `UPDATE posts SET content = ?, excerpt = ?, metaDescription = ?,
            publishedAt = '2026-12-27T09:00:00.000Z', updatedAt = ? WHERE slug = ?`,
    args: [content, NEW_EXCERPT, NEW_META, new Date().toISOString(), SLUG],
  })
  console.log('✅ Post actualizado en local (sigue draft + hidden; Turso al publicar).')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
