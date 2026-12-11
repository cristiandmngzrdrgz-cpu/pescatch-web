// PROPÓSITO: crear el post "Chollos de AliExpress para pescar" (9 fichas verificadas el 11-dic)
// en borrador + hidden, en local y Turso, con tarjetas de producto generadas desde los deals reales.
// FECHA: 2026-12-11
// USO: npx tsx scripts/_archive/seed-aliexpress-post-2026-12-11.ts
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'

config({ path: '.env.vercel' })

const SLUG = 'chollos-aliexpress-pesca-diciembre-2026'
const LOCAL_URL = 'file:./data/pescatch.db'
const PROD_URL = process.env.TURSO_DATABASE_URL
const PROD_TOKEN = process.env.TURSO_AUTH_TOKEN

if (!PROD_URL || !PROD_TOKEN) throw new Error('Faltan TURSO_DATABASE_URL / TURSO_AUTH_TOKEN en .env.vercel')

const local = createClient({ url: LOCAL_URL })
const prod = createClient({ url: PROD_URL, authToken: PROD_TOKEN })

const DEAL_SLUGS = [
  'bolsa-molle-de-pesca_aliexpress',
  'caja-jsfun-de-aparejos-para-carpfishing_aliexpress',
  'pack-6-poteras-para-calamar-70-mm_aliexpress',
  'caa-sougayilang-carbono-18-21-m_aliexpress',
  'combo-goture-tenkara-36-m_aliexpress',
  'carrete-okuma-121bb-15-kg_aliexpress',
  'carrete-daiwa-rs-500-ultraligero_aliexpress',
  'carrete-huidiao-8000-surfcasting-25-kg_aliexpress',
  'ravencraft-ballena-jr-swimbait-22-g_aliexpress',
]

const EDITORIAL = [
  { title: 'Bolsa MOLLE de pesca', badge: 'Más barato', badgeColor: '#22C55E', scores: { Utilidad: 88, Precio: 96, Resistencia: 80 } },
  { title: 'Caja JSFUN de aparejos', badge: 'Mejor valorada', badgeColor: '#22C55E', scores: { Utilidad: 92, Precio: 94, Resistencia: 82 } },
  { title: 'Pack 6 poteras para calamar 70 mm', badge: 'Eging barato', badgeColor: '#06B6D4', scores: { Precio: 95, Acabado: 70, Acción: 78 } },
  { title: 'Caña Sougayilang carbono 1,8-2,1 m', badge: 'Caña total', badgeColor: '#F59E0B', scores: { Precio: 93, Ligereza: 85, Acción: 80 } },
  { title: 'Combo Goture Tenkara 3,6 m', badge: '−15 % real', badgeColor: '#F59E0B', scores: { Diversión: 90, Precio: 88, Acabado: 80 } },
  { title: 'Carrete Okuma 12+1BB 15 kg', badge: 'Más vendido', badgeColor: '#3B82F6', scores: { Freno: 85, Suavidad: 82, Precio: 90 } },
  { title: 'Carrete Daiwa RS 500', badge: 'Ultraligero', badgeColor: '#8B5CF6', scores: { Ligereza: 92, Suavidad: 88, Precio: 84 } },
  { title: 'Carrete Huidiao 8000', badge: 'Surfcasting', badgeColor: '#06B6D4', scores: { Freno: 90, Capacidad: 88, Precio: 86 } },
  { title: 'Ravencraft Whale Spine JR', badge: 'Lubina', badgeColor: '#EF4444', scores: { Realismo: 95, Acción: 92, Precio: 70 } },
]

const eur = (n: number) => `${n.toFixed(2).replace('.', ',')}€`

function buildContent(products: unknown[]): string {
  return `# Chollos de AliExpress para pescar: 9 fichas verificadas desde 7,39 € (diciembre 2026)

> AliExpress tiene fama de barato y de descuentos que no existen. Las dos cosas son verdad a la vez: hay material que merece la pena y fichas que anuncian un −60 % que se queda en nada al abrir la página. Estas nueve las hemos abierto una a una el 11 de diciembre de 2026 y hemos apuntado el precio que se paga, no el que promete la API. La horquilla va de 7,39 € a 37,59 €. Cuatro llevan descuento real (Okuma −13 %, Sougayilang −12 %, Huidiao −6 % y Goture −15 %); las otras cinco van a precio de ficha y así lo contamos.

## Tabla resumen

| # | Producto | Precio | Descuento real | Valoración | Para qué |
|---|----------|--------|----------------|------------|----------|
| 1 | Bolsa MOLLE de pesca | 7,39 € | 0 % | 4,8★ (90) | Señuelos y alicates al cinturón |
| 2 | Caja JSFUN de aparejos | 11,99 € | 0 % | 4,9★ (133) | Rigs de carpa montados |
| 3 | Pack de 6 poteras 70 mm | 13,59 € | 0 % | 4,7★ (19) | Empezar en eging |
| 4 | Caña Sougayilang 1,8-2,1 m | 15,36 € | −12 % | 4,6★ (241) | Spinning ligero de viaje |
| 5 | Combo Goture Tenkara 3,6 m | 28,14 € | −15 % | 4,6★ (121) | Mosca sin carrete |
| 6 | Carrete Okuma 12+1BB | 32,59 € | −13 % | 4,7★ (231) | Primer carrete de mar |
| 7 | Carrete Daiwa RS 500 | 33,99 € | 0 % | 4,4★ (39) | Ultraligero de trucha |
| 8 | Carrete Huidiao 8000 | 36,29 € | −6 % | 4,9★ (19) | Surfcasting desde orilla |
| 9 | Ravencraft Whale Spine JR | 37,59 € | 0 % | 4,9★ (49) | Lubina con swimbait |

<!-- PRODUCTS_DATA: ${JSON.stringify(products)} -->

## Los 9, uno a uno

### 1. Bolsa MOLLE de pesca — 7,39 €

<!--PRODUCT_IMG:1-->

**Pros:** Se engancha al cinturón o a la mochila con el sistema MOLLE y lleva a mano lo que de verdad se usa en una salida corta: unos señuelos, el alicate y la línea. Por 7,39 € se amortiza el primer día que no tienes que rebuscar en la mochila entera. 4,8★ con 90 valoraciones.

**Contras:** Es pequeña y no cabe el equipo de una jornada completa. No incluye alicates ni señuelos: pagas solo la bolsa.

### 2. Caja JSFUN de aparejos — 11,99 €

<!--PRODUCT_IMG:2-->

**Pros:** La caja para llevar los rigs de carpa montados y separados: hair rig, Ronnie rig, Zig rig y sitio para anzuelos y esmerillones. 4,9★ con 133 valoraciones, que para una caja de plástico es una barbaridad de buenas críticas. Por 11,99 €, cumple.

**Contras:** Es solo el almacenamiento: no trae aparejos montados. El plástico es básico y no esperes bisagras de maletín caro.

### 3. Pack de 6 poteras para calamar — 13,59 €

<!--PRODUCT_IMG:3-->

**Pros:** Seis poteras de 70 mm y 4,8 g por 13,59 €, o sea 2,27 € la unidad. Cuerpo luminoso y colores surtidos: vale para probar el eging de noche o desde embarcación sin comprar una potera de marca a precio de potera de marca. 4,7★ con 19 valoraciones.

**Contras:** El acabado es básico y los anzuelos conviene revisarlos antes de usarlos. Son 19 valoraciones, pocas para fiarse al 100 %.

### 4. Caña Sougayilang de carbono 1,8-2,1 m — 15,36 €

<!--PRODUCT_IMG:4-->

**Pros:** Caña de spinning en fibra de carbono, dos tramos, mango EVA y 1,8 o 2,1 m a elegir. Por 15,36 € con un −12 % real es la típica caña para llevar en el coche o en la mochila de viaje y no llorar si se golpea. 4,6★ con 241 valoraciones: no es una desconocida.

**Contras:** Es una caña de gama de entrada. La acción y los componentes no tienen nada que ver con una Daiwa o una Shimano del mismo precio en tienda, y para peces de porte se queda corta.

### 5. Combo Goture Tenkara 3,6 m — 28,14 €

<!--PRODUCT_IMG:5-->

**Pros:** Caña de tenkara de 3,6 m en carbono con mango de corcho, línea y accesorios básicos. El tenkara es la forma más simple de pescar a mosca: caña, línea y mosca, sin carrete. Por 28,14 € y con un −15 % real sobre los últimos 30 días, es la puerta de entrada más barata que vas a encontrar para probarlo en un arroyo de trucha. 4,6★ con 121 valoraciones.

**Contras:** No sirve para lances largos ni para pescar a distancia. Los accesorios que trae son básicos y la línea se cambia pronto si le das uso.

### 6. Carrete Okuma 12+1BB 15 kg — 32,59 €

<!--PRODUCT_IMG:6-->

**Pros:** Cuerpo metálico, 12+1 rodamientos y 15 kg de freno en tallas 1000 a 5000. Por 32,59 € con un −13 % real es un primer carrete de agua salada que no da miedo mojar y aclarar. 4,7★ con 231 valoraciones.

**Contras:** El cuerpo metálico pesa. No es un carrete para estar lanzando ocho horas, y los acabados están un escalón por debajo de un Shimano de gama media.

### 7. Carrete Daiwa RS 500 — 33,99 €

<!--PRODUCT_IMG:7-->

**Pros:** Un Daiwa por 33,99 €, en talla 500 y con 5 kg de freno. Es un carrete pensado para cañas ultraligeras de 1,80-2,10 m, hilo fino y señuelos pequeños: trucha en río y perca. 4,4★ con 39 valoraciones.

**Contras:** En esta ficha solo queda disponible la talla 500. No vale para lubina ni para mar: se queda sin bobina. Las 39 valoraciones y el 4,4★ lo dejan como una apuesta correcta, no como un seguro.

### 8. Carrete Huidiao 8000 — 36,29 €

<!--PRODUCT_IMG:8-->

**Pros:** Bobina grande para surfcasting, 25 kg de freno, relación 4,8:1 y rodamientos de acero inoxidable. Por 36,29 € con un −6 % real es un carrete de orilla para empezar o para tener de repuesto. 4,9★ con 19 valoraciones.

**Contras:** Marca sin red de servicio en España y muy pocas valoraciones todavía. Después de cada salida en agua salada toca aclararlo y engrasar: ahí se muere la mayoría de los carretes baratos.

### 9. Ravencraft Whale Spine JR — 37,59 €

<!--PRODUCT_IMG:9-->

**Pros:** Swimbait de la marca japonesa Ravencraft, 22 g y 109-150 mm, con hundimiento lento y cola de acción viva. Es un señuelo para lubina, lucio y lucioperca que se recoge despacio sobre estructuras. 4,9★ con 49 valoraciones.

**Contras:** 37,59 € no es barato para AliExpress y no lleva descuento. La ficha ofrece una sola variante de color, así que no eliges.

## Cómo hemos filtrado (y qué hemos descartado)

La API de AliExpress da un precio de app y un descuento sobre un precio recomendado que casi nunca coincide con la ficha. Por eso este post no sale de la API: cada precio está comprobado abriendo la página del producto el 11 de diciembre de 2026.

Los filtros: valoración mínima de 4,4★, al menos 30 pedidos, precio entre 5 y 600 € y que el producto sea de pesca de verdad. Del barrido de 2.100 productos salieron 143 válidos y de ahí elegimos estos nueve. Se quedaron fuera un matamoscas, jaulas de peces de acuario y unas gafas Okuma de 4,1★.

Los descuentos que verás son los reales: entre el 0 % y el 15 %. Nada de −50 %: eso es lo que marca la API y lo que no se paga en la ficha.

## Para quién es cada uno

- **Menos de 20 €:** la bolsa MOLLE (7,39 €), la caja JSFUN (11,99 €), las poteras (13,59 €) y la caña Sougayilang (15,36 €). Para completar el equipo sin gastar.
- **Entre 20 y 40 €:** el combo Tenkara (28,14 €) si quieres probar la mosca, el Okuma (32,59 €) si buscas tu primer carrete de mar, el Daiwa RS 500 (33,99 €) si pescas trucha y perca, el Huidiao (36,29 €) si haces surfcasting y el Ravencraft (37,59 €) si ya tienes equipo y quieres un señuelo bueno.
- **Avisos:** el Daiwa solo está en talla 500; el Huidiao es una marca sin servicio en España; y en AliExpress los plazos de envío y las aduanas dependen del vendedor, no de la ficha.

## Preguntas frecuentes

### ¿Los precios son los de hoy?
Sí. Están comprobados en la ficha de AliExpress el 11 de diciembre de 2026. Pueden cambiar mañana: si el precio ha subido, el enlace te lo mostrará.

### ¿Por qué casi ningún chollo tiene descuento?
Porque el descuento que anuncia la API de AliExpress no es el de la ficha. Preferimos publicar un 0 % real que un −50 % inventado.

### ¿Merece la pena comprar un carrete en AliExpress?
En gamas de entrada sí, siempre que sepas lo que compras: el Okuma y el Huidiao son carretes correctos por su precio, pero no esperes el servicio técnico de una marca con red en España. Aclara y engrasa después de cada salida en el mar.

### ¿Cuánto tarda en llegar?
Depende del vendedor y del almacén. No lo prometemos: mira el plazo en la ficha antes de comprar, sobre todo si lo necesitas para una fecha.

### ¿El Daiwa RS 500 sirve para lubina?
No. La talla 500 es para cañas ultraligeras, hilo fino y peces pequeños. Para lubina necesitas una talla 2500-4000, y en esta ficha no está disponible.

## Conclusión

Si empiezas, la compra más rentable son la caja JSFUN y la bolsa MOLLE: por menos de 20 € tienes el equipo ordenado. Si quieres una caña para llevar de viaje, la Sougayilang por 15,36 € cumple. Y si buscas un carrete, el Okuma es el más polivalente; el Daiwa solo tiene sentido si pescas ultraligero, y el Huidiao si tu terreno es la orilla.
`
}

const FIELDS = [
  'id', 'title', 'slug', 'excerpt', 'content', 'featuredImage', 'author', 'category', 'tags', 'relatedAsins',
  'hidden', 'status', 'metaTitle', 'metaDescription', 'canonicalUrl', 'focusKeyword',
  'publishedAt', 'createdAt', 'updatedAt',
] as const

async function upsertPost(db: ReturnType<typeof createClient>, values: Record<string, string | number>, now: string) {
  const existing = await db.execute({ sql: 'select id, createdAt from posts where slug = ?', args: [SLUG] })
  const row = existing.rows[0]
  const record: Record<string, string | number> = {
    ...values,
    createdAt: row ? String(row.createdAt) : now,
    updatedAt: now,
  }
  if (row) {
    record.id = String(row.id)
    const sets = FIELDS.filter((f) => f !== 'id' && f !== 'createdAt').map((f) => `${f} = ?`).join(', ')
    await db.execute({
      sql: `UPDATE posts SET ${sets} WHERE id = ?`,
      args: [...FIELDS.filter((f) => f !== 'id' && f !== 'createdAt').map((f) => record[f]), record.id],
    })
    return { id: record.id, created: false }
  }
  const id = `post_${Date.now()}_ae`
  record.id = id
  await db.execute({
    sql: `INSERT INTO posts (${FIELDS.join(', ')}) VALUES (${FIELDS.map(() => '?').join(', ')})`,
    args: FIELDS.map((f) => record[f]),
  })
  return { id, created: true }
}

async function main() {
  const deals = await local.execute({
    sql: `SELECT slug, title, salePrice, originalPrice, rating, reviewCount, imageUrl, affiliateUrl, status
          FROM deals WHERE slug IN (${DEAL_SLUGS.map(() => '?').join(',')})`,
    args: DEAL_SLUGS,
  })
  if (deals.rows.length !== DEAL_SLUGS.length) {
    throw new Error(`Faltan deals: esperaba ${DEAL_SLUGS.length}, hay ${deals.rows.length}`)
  }
  const bySlug = new Map(deals.rows.map((d) => [String(d.slug), d]))

  const products = DEAL_SLUGS.map((slug, i) => {
    const d = bySlug.get(slug)
    if (!d) throw new Error(`Deal no encontrado: ${slug}`)
    if (String(d.status) !== 'published') throw new Error(`Deal no publicado: ${slug}`)
    const ed = EDITORIAL[i]
    return {
      title: ed.title,
      rating: Number(d.rating),
      image: String(d.imageUrl),
      badge: ed.badge,
      badgeColor: ed.badgeColor,
      scores: ed.scores,
      stores: [{ name: 'AliExpress', url: String(d.affiliateUrl), price: eur(Number(d.salePrice)) }],
      slug,
    }
  })

  const content = buildContent(products)
  const now = new Date().toISOString()
  const values: Record<string, string | number> = {
    title: 'Chollos de AliExpress para pescar: 9 fichas verificadas desde 7,39 € (diciembre 2026)',
    slug: SLUG,
    excerpt: 'Nueve fichas de AliExpress comprobadas una a una: de la bolsa MOLLE de 7,39 € al swimbait Ravencraft de 37,59 €. Cuatro descuentos reales y cinco a precio de ficha.',
    content,
    featuredImage: 'https://ae-pic-a1.aliexpress-media.com/kf/Sc64ee11688a348d08a6c07f8d82c8263U.jpg',
    author: 'PesCatch',
    category: 'Guias',
    tags: JSON.stringify(['aliexpress', 'chollos', 'accesorios', 'carretes', 'señuelos', 'cañas', 'pesca', 'diciembre']),
    relatedAsins: '[]',
    hidden: 1,
    status: 'draft',
    metaTitle: 'Chollos de AliExpress para pescar: 9 fichas desde 7,39 €',
    metaDescription: 'Nueve chollos de pesca de AliExpress verificados en ficha el 11 de diciembre: de 7,39 a 37,59 €, con valoraciones y descuentos reales comprobados.',
    canonicalUrl: `https://www.pescatch.es/blog/${SLUG}`,
    focusKeyword: 'chollos AliExpress pesca',
    publishedAt: '2026-12-12T09:00:00.000Z',
  }

  for (const [label, db] of [['LOCAL', local], ['TURSO', prod]] as const) {
    const r = await upsertPost(db, values, now)
    const check = await db.execute({ sql: 'select id, status, hidden, publishedAt, length(content) len from posts where slug = ?', args: [SLUG] })
    const post = check.rows[0]
    console.log(label, r.created ? 'CREADO' : 'ACTUALIZADO', r.id, '| chars:', post.len, '| status:', post.status, '| hidden:', post.hidden)
    const missing = await db.execute({
      sql: `select slug from deals where slug in (${DEAL_SLUGS.map(() => '?').join(',')}) and status = 'published'`,
      args: DEAL_SLUGS,
    })
    console.log('  deals publicados:', missing.rows.length, '/', DEAL_SLUGS.length)
  }
  console.log('PRODUCTS_DATA:', products.length, 'tarjetas |', 'content chars:', content.length)
}

main().catch((e) => { console.error(e); process.exit(1) })
