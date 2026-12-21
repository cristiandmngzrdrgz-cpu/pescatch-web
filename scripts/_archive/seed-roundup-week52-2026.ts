// PROPÓSITO: crear el roundup de la semana 52 (chollos de pesca para Nochebuena y fin de año,
// 7 fichas con descuento real verificadas el 20-dic) en borrador, para publicar el 23-dic.
// FECHA: 2026-12-20
// Uso: npx tsx scripts/_archive/seed-roundup-week52-2026.ts
import 'dotenv/config'
import { createClient } from '@libsql/client'
import { createPost, getPostBySlug } from '../../src/data/blog-queries'

const SLUG = 'chollos-pesca-semana-52-2026'

const picks = [
  {
    slug: 'rapala-original-floating-minnow-9cm---seuelo-de-pesca',
    title: 'Rapala Original Floating Minnow 9 cm',
    rating: 4.7,
    badge: 'Clásico',
    badgeColor: '#06B6D4',
    scores: { Natación: 92, Versatilidad: 94, Precio: 90, Durabilidad: 88 },
    price: '14,85€',
    store: 'Amazon',
  },
  {
    slug: 'caa-sougayilang-carbono-18-21-m_aliexpress',
    title: 'Caña Sougayilang carbono 1,8-2,1 m',
    rating: 4.6,
    badge: 'Económica',
    badgeColor: '#F59E0B',
    scores: { Precio: 96, Ligereza: 86, Inicio: 90, Sensibilidad: 72 },
    price: '15,36€',
    store: 'AliExpress',
  },
  {
    slug: 'carrete-shakespeare-salt-para-pesca-en-mar-con-lnea-monofilamento-preenrollada-c',
    title: 'Carrete Shakespeare Salt',
    rating: 4.5,
    badge: 'Mayor descuento',
    badgeColor: '#EF4444',
    scores: { Descuento: 98, Mar: 90, Precio: 94, Versatilidad: 84 },
    price: '24,83€',
    store: 'Amazon',
  },
  {
    slug: 'combo-goture-tenkara-36-m_aliexpress',
    title: 'Combo Goture Tenkara 3,6 m',
    rating: 4.6,
    badge: 'Tenkara',
    badgeColor: '#8B5CF6',
    scores: { Completitud: 92, Ligereza: 88, Precio: 90, Versatilidad: 68 },
    price: '28,14€',
    store: 'AliExpress',
  },
  {
    slug: 'carrete-okuma-121bb-15-kg_aliexpress',
    title: 'Carrete Okuma 12+1BB 15 kg',
    rating: 4.7,
    badge: 'Polivalente',
    badgeColor: '#22C55E',
    scores: { Rodamientos: 90, Freno: 92, Precio: 94, Durabilidad: 82 },
    price: '32,59€',
    store: 'AliExpress',
  },
  {
    slug: 'mitchell-tanager-camuflaje-combo-caa-carrete-para-trucha-y-perca',
    title: 'Mitchell Tanager Camuflaje — combo caña + carrete',
    rating: 4.2,
    badge: 'Combo trucha',
    badgeColor: '#0EA5E9',
    scores: { Equilibrio: 86, Inicio: 90, Precio: 88, Marca: 82 },
    price: '37,49€',
    store: 'Amazon',
  },
  {
    slug: 'mitchell-mx-surf---carrete-giratorio-de-agua-salada-ligero-y-fuerte-con-rotacin-',
    title: 'Mitchell MX Surf — carrete de agua salada',
    rating: 4.4,
    badge: 'Surfcasting',
    badgeColor: '#3B82F6',
    scores: { Lance: 90, Mar: 92, Suavidad: 86, Precio: 84 },
    price: '67,39€',
    store: 'Amazon',
  },
]

async function main() {
  const existing = await getPostBySlug(SLUG, true)
  if (existing) {
    console.log(`Ya existe: ${existing.id} | ${existing.status} | hidden=${existing.hidden}`)
    return
  }

  const db = createClient({ url: 'file:data/pescatch.db' })
  const rows = []
  for (const p of picks) {
    const d = (await db.execute({
      sql: 'SELECT slug, title, affiliateUrl, imageUrl, salePrice, originalPrice, discountPercent, rating, reviewCount, stockStatus, status FROM deals WHERE slug = ?',
      args: [p.slug],
    })).rows[0]
    if (!d) throw new Error('deal no encontrado: ' + p.slug)
    if (d.status !== 'published' || d.stockStatus !== 'in_stock') throw new Error('deal no vivo: ' + p.slug)
    const expected = parseFloat(p.price.replace(',', '.'))
    if (Math.abs(Number(d.salePrice) - expected) > 0.001) throw new Error(`precio cambiado en ${p.slug}: ${d.salePrice} (esperado ${expected})`)
    if (Math.abs(Number(d.rating) - p.rating) > 0.05) throw new Error(`rating cambiado en ${p.slug}: ${d.rating}`)
    rows.push(d)
  }
  db.close()

  const products = picks.map((p, i) => ({
    title: p.title,
    rating: p.rating,
    image: String(rows[i].imageUrl),
    badge: p.badge,
    badgeColor: p.badgeColor,
    scores: p.scores,
    stores: [{ name: p.store, url: String(rows[i].affiliateUrl), price: p.price }],
    slug: p.slug,
  }))

  const d = rows
  const content = `# Chollos de pesca para Nochebuena y fin de año: semana 52 (22-28 dic 2026)

> Cerramos el año con siete chollos de pesca verificados hoy, 20 de diciembre de 2026, ordenados de menos a más precio. En esta lista todos llevan descuento real con tachado en la tienda: del −10 % del combo Mitchell Tanager al −38 % del carrete Shakespeare Salt. Hay marcas clásicas en Amazon y opciones de AliExpress con valoraciones contrastadas. Todo comprobado contra la ficha: stock, precio, descuento y valoraciones.

## Tabla resumen

| # | Producto | Precio | Descuento | Tienda |
|---|----------|--------|-----------|--------|
| 1 | Rapala Original Floating Minnow 9 cm — señuelo flotante | 14,85€ | −18 % | Amazon |
| 2 | Caña Sougayilang carbono 1,8-2,1 m — spinning ligera | 15,36€ | −12 % | AliExpress |
| 3 | Carrete Shakespeare Salt — carrete de mar con línea preenrollada | 24,83€ | −38 % | Amazon |
| 4 | Combo Goture Tenkara 3,6 m — caña + línea y accesorios | 28,14€ | −15 % | AliExpress |
| 5 | Carrete Okuma 12+1BB 15 kg — spinning de agua dulce y salada | 32,59€ | −13 % | AliExpress |
| 6 | Mitchell Tanager Camuflaje — combo caña + carrete | 37,49€ | −10 % | Amazon |
| 7 | Mitchell MX Surf — carrete de agua salada | 67,39€ | −25 % | Amazon |

<!-- PRODUCTS_DATA: ${JSON.stringify(products)} -->

## Los 7, uno a uno

### 1. Rapala Original Floating Minnow 9 cm

<!--PRODUCT_IMG:1-->

Rapala Original Floating Minnow 9 cm

**Pros:** 14,85€ frente a 18,03€ (−18 %) por el minnow flotante más conocido de Rapala. Cuerpo de madera de balsa de unos 10 g, flotante, con acción oscilante y anzuelos triples VMC incluidos; se usa en spinning de agua dulce y salada para lucio, bass, trucha y lubina. Con 4,7★ y 2.735 valoraciones en Amazon es el producto con más opiniones de la lista. **Contras:** Es un señuelo de 9 cm y ~10 g: con equipos muy potentes se queda corto de lance, y los triples piden cuidado al desanzuelar. El tachado es real: precio anterior 18,03€.

### 2. Caña Sougayilang carbono 1,8-2,1 m

<!--PRODUCT_IMG:2-->

Caña Sougayilang carbono 1,8-2,1 m

**Pros:** 15,36€ frente a 17,42€ (−12 %) por una caña de fibra de carbono con mango EVA, disponible en 1,8 y 2,1 m. La ficha enlazada es la versión spinning de 1,8 m e incluye un señuelo. Es una opción ligera para trucha, perca o lubina en ríos y embalses, con 4,6★ y 241 valoraciones en AliExpress. **Contras:** Los acabados y las anillas son básicos, propios de su precio, y el señuelo incluido es de regalo: no esperes calidad premium. El tachado es real: precio anterior 17,42€.

### 3. Carrete Shakespeare Salt

<!--PRODUCT_IMG:3-->

Carrete Shakespeare Salt

**Pros:** 24,83€ frente a 39,99€ (−38 %) por un carrete de mar con línea de monofilamento preenrollada, cuerpo anticorrosión y rodamientos de acero inoxidable. La marca lo orienta a lubina, caballa y bacalao. Con 4,5★ y 232 valoraciones en Amazon, es el mayor descuento de la semana y una compra redonda para pescar en mar sin montar línea desde cero. **Contras:** La línea preenrollada es cómoda para empezar, pero si pescas a menudo acabarás cambiándola por un trenzado o mono de tu gusto. La ficha no detalla la talla en el título: confírmala antes de comprar. El tachado es real: precio anterior 39,99€.

### 4. Combo Goture Tenkara 3,6 m

<!--PRODUCT_IMG:4-->

Combo Goture Tenkara 3,6 m

**Pros:** 28,14€ frente a 33,28€ (−15 %) por un combo completo de tenkara: caña de fibra de carbono de 3,6 m con mango de corcho, línea y accesorios básicos para pescar a mosca sin carrete. Es la puerta de entrada más barata a la pesca a mosca en arroyos de trucha, y llega con 4,6★ y 121 valoraciones en AliExpress. **Contras:** El tenkara no está pensado para lances largos y los accesorios son básicos. Si ya pescas a mosca con carrete, este combo se queda corto. El tachado es real: precio anterior 33,28€.

### 5. Carrete Okuma 12+1BB 15 kg

<!--PRODUCT_IMG:5-->

Carrete Okuma 12+1BB 15 kg

**Pros:** 32,59€ frente a 37,60€ (−13 %) por un carrete giratorio de cuerpo metálico con 12+1 rodamientos y 15 kg de freno, disponible en tallas de 1000 a 5000 (la ficha enlazada es la 2500). Sirve para agua dulce y salada y tiene 4,7★ con 231 valoraciones en AliExpress. **Contras:** No es gama alta: el ajuste fino no llega al de un Shimano o Daiwa. El precio es de la talla 2500 y otras tallas pueden variar. El tachado es real: precio anterior 37,60€.

### 6. Mitchell Tanager Camuflaje — combo caña + carrete

<!--PRODUCT_IMG:6-->

Mitchell Tanager Camuflaje — combo caña + carrete

**Pros:** 37,49€ frente a 41,43€ (−10 %) por un combo de caña y carrete de la gama Tanager Camuflaje de Mitchell, orientado a trucha y perca. Es un equipo completo para empezar en agua dulce sin comprar pieza a pieza, con 4,2★ y 418 valoraciones en Amazon. **Contras:** Es un combo de gama de entrada: el carrete y la caña cumplen para empezar, pero no tienen la finura de un equipo montado a piezas. Comprueba en la ficha la longitud y la acción antes de comprar. El tachado es real: precio anterior 41,43€.

### 7. Mitchell MX Surf — carrete de agua salada

<!--PRODUCT_IMG:7-->

Mitchell MX Surf — carrete de agua salada

**Pros:** 67,39€ frente a 89,99€ (−25 %) por un carrete giratorio de agua salada ligero, con rotación suave y 10 rodamientos, pensado para surf, playa, barco, orilla y jigging. Con 4,4★ y 136 valoraciones en Amazon es la opción más polivalente de la lista para quien pesca en mar. **Contras:** No es un carrete de gama alta para lances extremos ni peces muy grandes; mira la talla según la caña y el plomo que uses. El tachado es real: precio anterior 89,99€.

## Por presupuesto

**Menos de 20€:** el Rapala Original Floating Minnow 9 cm (14,85€, −18 %) para agua dulce y salada, y la caña Sougayilang (15,36€, −12 %) si buscas una caña ligera de repuesto o para empezar.

**Entre 20 y 40€:** el carrete Shakespeare Salt (24,83€, −38 %, el mayor descuento de la semana), el combo Goture Tenkara (28,14€, −15 %) para probar la mosca sin carrete, el Okuma 12+1BB (32,59€, −13 %) y el combo Mitchell Tanager Camuflaje (37,49€, −10 %) para trucha y perca.

**Por encima de 60€:** el Mitchell MX Surf (67,39€, −25 %) si pescas en mar y quieres un carrete específico de agua salada.

**Si solo compras uno:** el Shakespeare Salt (24,83€, −38 %) es el que más ahorra; si buscas un carrete polivalente, el Okuma (32,59€) o el MX Surf (67,39€).

## FAQ

### ¿Los descuentos son reales?

Sí. Los siete van con tachado real de la tienda a fecha de verificación, 20 de diciembre de 2026: Rapala (14,85€ frente a 18,03€, −18 %), Sougayilang (15,36€ frente a 17,42€, −12 %), Shakespeare Salt (24,83€ frente a 39,99€, −38 %), Goture Tenkara (28,14€ frente a 33,28€, −15 %), Okuma (32,59€ frente a 37,60€, −13 %), Mitchell Tanager (37,49€ frente a 41,43€, −10 %) y Mitchell MX Surf (67,39€ frente a 89,99€, −25 %). Si en tu visita aparece otro precio, ha cambiado después de la verificación.

### ¿Qué regalo barato de última hora para Nochebuena?

Por menos de 20€: el Rapala Original Floating Minnow (14,85€) para un pescador de spinning, o la caña Sougayilang (15,36€) para alguien que empieza. Por 24,83€ el carrete Shakespeare Salt es un regalo útil si pesca en mar.

### ¿Cuál es el mejor carrete para empezar?

El Okuma 12+1BB 15 kg (32,59€, −13 %) es el más polivalente: cuerpo metálico, 12+1 rodamientos, 15 kg de freno y tallas de 1000 a 5000. Si pescas en mar, el Mitchell MX Surf (67,39€, −25 %) añade 10 rodamientos y construcción específica de agua salada.

### ¿Los productos de AliExpress son fiables?

Los tres de AliExpress de esta lista tienen valoraciones: Sougayilang (4,6★ en 241), Goture Tenkara (4,6★ en 121) y Okuma (4,7★ en 231). Todos los precios están verificados en PesCatch; revisa la ficha del vendedor y los plazos de envío antes de comprar.

### ¿Los precios pueden cambiar?

Sí. Están verificados el 20 de diciembre de 2026 contra la ficha de cada producto. Si algo se mueve, la ficha de PesCatch y el enlace de la tienda muestran el precio actualizado.`

  const post = await createPost({
    title: 'Chollos de pesca para Nochebuena y fin de año: semana 52 (22-28 dic 2026)',
    slug: SLUG,
    excerpt: 'Siete chollos de pesca verificados el 20 de diciembre, todos con descuento real (del −10 % al −38 %) y desde 14,85€: Rapala, Shakespeare, Mitchell, Okuma y más.',
    content,
    featuredImage: products[0].image,
    author: 'PesCatch',
    category: 'Guias',
    tags: ['chollos', 'ofertas', 'navidad', 'fin-de-ano', 'semana', 'señuelos', 'cañas', 'carretes', 'rapala', 'shakespeare', 'mitchell', 'okuma', 'sougayilang'],
    relatedAsins: ['B001NXCBVY', 'B09G31YDRC', 'B092W4R9TN', 'B0CDLY3G4B'],
    publishedAt: '2026-12-23T09:00:00.000Z',
    status: 'draft',
    metaTitle: 'Chollos de pesca: 7 ofertas hasta −38 % (semana 52)',
    metaDescription: 'Siete chollos de pesca verificados el 20 de diciembre, todos con descuento real: Shakespeare −38 %, Mitchell MX Surf −25 % y Rapala desde 14,85 €.',
    focusKeyword: 'chollos de pesca',
  })

  console.log(`Creado: ${post.id} | ${post.status} | hidden=${post.hidden} | ${post.content.length} chars`)
}

main().catch((e) => { console.error(e); process.exit(1) })
