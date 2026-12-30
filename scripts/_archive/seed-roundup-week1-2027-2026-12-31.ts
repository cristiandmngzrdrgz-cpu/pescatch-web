// PROPÓSITO: crear el roundup de la semana 1 de 2027 (8 fichas Amazon verificadas el 30-31 dic 2026,
// todas a precio de ficha / 0 % real) en borrador, para publicar el 7-ene-2027 tras re-verificar precios.
// FECHA: 2026-12-31
// Uso: npx tsx scripts/_archive/seed-roundup-week1-2027-2026-12-31.ts
import 'dotenv/config'
import { createClient } from '@libsql/client'
import { createPost, getPostBySlug } from '../../src/data/blog-queries'

const SLUG = 'chollos-pesca-semana-1-2027'

const picks = [
  {
    slug: 'rapala-husky-jerk-12-cm-gmn-jerkbait-suspending',
    title: 'Rapala Husky Jerk 12 cm GMN',
    rating: 4.6,
    badge: 'Clásico',
    badgeColor: '#06B6D4',
    scores: { Natación: 92, Versatilidad: 94, Precio: 90, Durabilidad: 86 },
    price: '14,90€',
    store: 'Amazon',
  },
  {
    slug: 'savage-gear-cannibal-shad-kit-6-shads-jig-heads',
    title: 'Savage Gear Cannibal Shad Kit',
    rating: 4.6,
    badge: 'Kit completo',
    badgeColor: '#F59E0B',
    scores: { Completitud: 92, Colores: 88, Precio: 90, Versatilidad: 84 },
    price: '24,99€',
    store: 'Amazon',
  },
  {
    slug: 'daiwa-j-braid-grand-x8e-300-m-022-mm-trenzado-multicolor',
    title: 'Daiwa J-Braid Grand X8E 300 m 0,22 mm',
    rating: 4.6,
    badge: 'Trenzado 8 hebras',
    badgeColor: '#22C55E',
    scores: { Resistencia: 92, Suavidad: 90, Visibilidad: 88, Precio: 86 },
    price: '35,00€',
    store: 'Amazon',
  },
  {
    slug: 'mitchell-gt-pro-bolsa-portacaas-170-cm',
    title: 'Mitchell GT Pro — bolsa portacañas 170 cm',
    rating: 4.3,
    badge: 'Para llevar',
    badgeColor: '#3B82F6',
    scores: { Capacidad: 94, Resistencia: 86, Transporte: 88, Precio: 90 },
    price: '35,47€',
    store: 'Amazon',
  },
  {
    slug: 'abu-garcia-cardinal-trolling-line-counter-20-lc-carrete-de-curricn',
    title: 'Abu Garcia Cardinal Trolling Line Counter 20 LC',
    rating: 4.5,
    badge: 'Curricán',
    badgeColor: '#8B5CF6',
    scores: { Profundidad: 96, Arrastre: 88, Robustez: 86, Precio: 82 },
    price: '64,99€',
    store: 'Amazon',
  },
  {
    slug: 'okuma-avenger-abf-4000-carrete-spinning-baitfeeder',
    title: 'Okuma Avenger ABF-4000 — baitfeeder',
    rating: 4.6,
    badge: 'Baitfeeder',
    badgeColor: '#0EA5E9',
    scores: { Arrastre: 90, Suavidad: 88, Robustez: 86, Precio: 86 },
    price: '70,54€',
    store: 'Amazon',
  },
  {
    slug: 'shakespeare-oracle-2-caa-de-mosca-7-ft-4',
    title: 'Shakespeare Oracle 2 — caña de mosca 7 ft #4',
    rating: 4.6,
    badge: 'Caña de mosca',
    badgeColor: '#EF4444',
    scores: { Ligereza: 90, Precisión: 88, Transporte: 90, Precio: 84 },
    price: '88,19€',
    store: 'Amazon',
  },
  {
    slug: 'abu-garcia-max3-silver-max-carrete-de-baitcasting-perfil-bajo',
    title: 'Abu Garcia Max3 Silver MAX — baitcasting perfil bajo',
    rating: 4.6,
    badge: 'Baitcasting',
    badgeColor: '#F97316',
    scores: { Frenado: 90, Recuperación: 88, Peso: 86, Precio: 80 },
    price: '110,04€',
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
      sql: 'SELECT slug, title, affiliateUrl, imageUrl, salePrice, originalPrice, discountPercent, rating, reviewCount, stockStatus, status, asin FROM deals WHERE slug = ?',
      args: [p.slug],
    })).rows[0]
    if (!d) throw new Error('deal no encontrado: ' + p.slug)
    if (d.status !== 'published' || d.stockStatus !== 'in_stock') throw new Error('deal no vivo: ' + p.slug)
    const expected = parseFloat(p.price.replace(/\./g, '').replace(',', '.'))
    if (Math.abs(Number(d.salePrice) - expected) > 0.001) throw new Error(`precio cambiado en ${p.slug}: ${d.salePrice} (esperado ${expected})`)
    if (Math.abs(Number(d.rating) - p.rating) > 0.05) throw new Error(`rating cambiado en ${p.slug}: ${d.rating}`)
    if (Number(d.originalPrice) !== Number(d.salePrice) || Number(d.discountPercent) !== 0) throw new Error(`no está a 0 %: ${p.slug} (${d.salePrice}/${d.originalPrice}, -${d.discountPercent}%)`)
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

  const content = `# 8 chollos de pesca para empezar 2027: semana 1 (4-10 ene 2027)

> Abrimos 2027 con ocho fichas de pesca verificadas una a una el 31 de diciembre de 2026 contra su ficha de Amazon. Esta semana **ninguna lleva tachado real**: las ocho están a precio de ficha, así que hablamos de precio contrastado, no de descuentos inflados. Hay de todo y ordenado de menos a más precio: un jerkbait de Rapala, un kit de shads de Savage Gear, un trenzado Daiwa, una bolsa portacañas Mitchell, un carrete de curricán Abu Garcia, un baitfeeder Okuma, una caña de mosca Shakespeare y un baitcasting Abu Garcia. Stock, precio y valoraciones comprobados; donde quedan pocas unidades, lo avisamos.

## Tabla resumen

| # | Producto | Precio | Descuento | Tienda |
|---|----------|--------|-----------|--------|
| 1 | Rapala Husky Jerk 12 cm GMN — jerkbait suspending | 14,90€ | Precio de ficha | Amazon |
| 2 | Savage Gear Cannibal Shad Kit — 6 shads con jig heads | 24,99€ | Precio de ficha | Amazon |
| 3 | Daiwa J-Braid Grand X8E 300 m 0,22 mm — trenzado multicolor | 35,00€ | Precio de ficha | Amazon |
| 4 | Mitchell GT Pro — bolsa portacañas 170 cm | 35,47€ | Precio de ficha | Amazon |
| 5 | Abu Garcia Cardinal Trolling Line Counter 20 LC — curricán | 64,99€ | Precio de ficha | Amazon |
| 6 | Okuma Avenger ABF-4000 — baitfeeder | 70,54€ | Precio de ficha | Amazon |
| 7 | Shakespeare Oracle 2 — caña de mosca 7 ft #4 | 88,19€ | Precio de ficha | Amazon |
| 8 | Abu Garcia Max3 Silver MAX — baitcasting perfil bajo | 110,04€ | Precio de ficha | Amazon |

<!-- PRODUCTS_DATA: ${JSON.stringify(products)} -->

## Los 8, uno a uno

### 1. Rapala Husky Jerk 12 cm GMN

<!--PRODUCT_IMG:1-->

Rapala Husky Jerk 12 cm GMN

**Pros:** 14,90 € por el Husky Jerk de 12 cm (modelo HJ12GMN), un jerkbait suspending con acción de contracción y pausa: se lanza, se recoge a tirones y se deja quieto en la pausa, que es cuando ataca el pez. Es un clásico de Rapala para lucio, lucioperca y perca, con 4,6★ y 313 valoraciones en Amazon. **Contras:** Es un señuelo de 12 cm con anzuelos triples: con equipos muy ligeros cuesta lanzarlo y pide cuidado al desanzuelar. La ficha no muestra tachado: 14,90 € es el precio de ficha.

### 2. Savage Gear Cannibal Shad Kit

<!--PRODUCT_IMG:2-->

Savage Gear Cannibal Shad Kit

**Pros:** 24,99 € por un kit de 6 shads con sus jig heads a juego, en colores pensados para perca, lucio y lucioperca en agua dulce y salada (Lemon Cracker, Hot Olive, Motor Oil, Holo Baitfish y Chartreuse Pumpkin). Es una forma sencilla de probar el montaje de shad con jig head sin ir comprando piezas sueltas, con 4,6★ y 51 valoraciones en Amazon. **Contras:** El kit viene cerrado, sin elegir color y talla uno a uno: si ya tienes un cajón lleno de vinilos aporta poca novedad. Precio de ficha, sin tachado.

### 3. Daiwa J-Braid Grand X8E 300 m 0,22 mm

<!--PRODUCT_IMG:3-->

Daiwa J-Braid Grand X8E 300 m 0,22 mm

**Pros:** 35,00 € por un trenzado de 8 hebras en bobina de 300 m, diámetro 0,22 mm y 19,5 kg de carga máxima (referencia 12795-122). El formato de 300 m da para guarnecer un par de carretes de spinning o de surfcasting ligero, y el trenzado multicolor ayuda a ver la línea sobre el agua. Tiene 4,6★ y 39 valoraciones en Amazon. **Contras:** Con 39 valoraciones no tiene el histórico de otras líneas más vendidas, y 0,22 mm es un diámetro medio: si pescas fino o a mucha distancia quizá quieras una bobina de menor diámetro. Precio de ficha, sin tachado.

### 4. Mitchell GT Pro — bolsa portacañas 170 cm

<!--PRODUCT_IMG:4-->

Mitchell GT Pro — bolsa portacañas 170 cm

**Pros:** 35,47 € por una bolsa de nailon resistente al agua con tres compartimentos principales con cremallera y dos bolsillos exteriores de velcro para cajas, aparejos o la red. Lleva correa de hombro ajustable y se puede plegar cuando no se usa; la talla enlazada es la de 170 cm, válida para cañas de spinning de dos piezas. Tiene 4,3★ y 423 valoraciones en Amazon, el producto más valorado de la lista. **Contras:** No es rígida: si buscas protección de carbono duro para viajes, encaja mejor una funda rígida. Comprueba la longitud desmontada de tu caña antes de elegir talla. Precio de ficha, sin tachado.

### 5. Abu Garcia Cardinal Trolling Line Counter 20 LC

<!--PRODUCT_IMG:5-->

Abu Garcia Cardinal Trolling Line Counter 20 LC

**Pros:** 64,99 € por un carrete de curricán con contador de línea mecánico integrado que marca la línea en pies, para controlar la profundidad exacta cuando peces peces suspendidos. Monta arrastre Carbon Matrix de Abu Garcia, cuerpo y placas de grafito resistentes a la corrosión y manivela de potencia; encaja en curricán de agua dulce y salada ligera (salmón, lucio, trucha de lago). Tiene 4,5★ y 27 valoraciones. **Contras:** El contador mecánico hay que leerlo y acostumbrarse a él, y no es un carrete de spinning polivalente. Es la variante de mano derecha y 27 valoraciones es un historial corto. Precio de ficha, sin tachado.

### 6. Okuma Avenger ABF-4000 — baitfeeder

<!--PRODUCT_IMG:6-->

Okuma Avenger ABF-4000 — baitfeeder

**Pros:** 70,54 € por un carrete de spinning con sistema baitfeeder: el disparo automático del mango libera el arrastre secundario y permite dejar salir cebo o línea sin abrir el pick-up. Cuerpo de grafito anticorrosión, bobina de aluminio mecanizado y arrastre multidisco de fieltro aceitado japonés; la talla enlazada es la 4000 (230 yds y 4,5 kg de freno). Ideal para carpas, peces de fondo y costa ligera con cebo, con 4,6★ y 154 valoraciones. **Contras:** Solo quedaban 5 unidades al verificar (Amazon avisa de más en camino), así que el stock puede variar. No es un carrete para lances ultra ligeros. Precio de ficha, sin tachado.

### 7. Shakespeare Oracle 2 — caña de mosca 7 ft #4

<!--PRODUCT_IMG:7-->

Shakespeare Oracle 2 — caña de mosca 7 ft #4

**Pros:** 88,19 € por una caña de mosca en carbono de 4 piezas, talla 7 ft y 4 wt, acción media-rápida, guías stripper forradas, asiento de carrete con espaciador de madera y tubo rígido seccionado incluido. Es una puerta de entrada seria a la pesca a mosca en río para trucha y peces de tamaño medio, con 4,6★ y 50 valoraciones. **Contras:** 7 ft y línea del 4 son un equipo ligero para ríos y viento flojo; en embalses grandes o con viento fuerte se queda corta. Comprueba el número de línea (4 wt) antes de montar carrete y sedal. Precio de ficha, sin tachado.

### 8. Abu Garcia Max3 Silver MAX — baitcasting perfil bajo

<!--PRODUCT_IMG:8-->

Abu Garcia Max3 Silver MAX — baitcasting perfil bajo

**Pros:** 110,04 € por un carrete de baitcasting de perfil bajo con relación 6,4:1 (64 cm por giro), marco y placas de grafito, bobina de aluminio mecanizado, freno MagTrax y 6,8 kg de arrastre Power Disk; 5+1 rodamientos y 7,4 oz de peso. Tiene 4,6★ y 186 valoraciones en Amazon. **Contras:** Es la ficha más cara de la semana y la versión enlazada es Left-Handed (mango a la izquierda): comprueba que sea tu mano antes de comprarla. El baitcasting pide práctica si nunca has usado uno. Precio de ficha, sin tachado.

## Por presupuesto

**Menos de 25€:** el Rapala Husky Jerk 12 cm GMN (14,90€) para spinning de lucio, lucioperca o perca, y el Savage Gear Cannibal Shad Kit (24,99€) si quieres probar montajes de shad con jig head.

**Entre 25 y 50€:** el trenzado Daiwa J-Braid Grand X8E (35,00€) para renovar la línea del carrete, y la bolsa Mitchell GT Pro de 170 cm (35,47€) para llevar las cañas de dos piezas.

**Entre 50 y 100€:** el Abu Garcia Cardinal Trolling Line Counter 20 LC (64,99€) si haces curricán, el Okuma Avenger ABF-4000 (70,54€) para cebo y fondo con baitfeeder y la caña de mosca Shakespeare Oracle 2 7 ft #4 (88,19€) para río.

**Por encima de 100€:** el Abu Garcia Max3 Silver MAX (110,04€), un baitcasting de perfil bajo para quien ya se maneja con este tipo de carrete.

**Si solo compras uno:** el Rapala Husky Jerk (14,90€) es el más barato y el que más uso da en spinning; si buscas algo distinto para probar esta temporada, el Okuma Avenger ABF-4000 (70,54€) es la opción más peculiar de la lista.

## FAQ

### ¿Hay descuentos reales esta semana?

No. Las ocho fichas se verificaron el 31 de diciembre de 2026 contra Amazon y ninguna mostraba tachado: todas estaban a precio de ficha. Preferimos decirlo claro antes que inventar un porcentaje; si en tu visita aparece un tachado, será un cambio posterior a la verificación.

### ¿Qué es un carrete baitfeeder?

Es un carrete de spinning con un segundo arrastre que se libera con el disparo del mango (el disparador de giro). Sirve para dejar salir cebo o línea sin abrir el pick-up, por ejemplo al pescar carpas o peces de fondo con cebo. El Okuma Avenger ABF-4000 (70,54€) monta este sistema.

### ¿Qué trenzado elijo para un carrete de spinning?

El Daiwa J-Braid Grand X8E de 0,22 mm y 300 m (35,00€) es un trenzado de 8 hebras con 19,5 kg de carga máxima y color multicolor para ver la línea en el agua. Es un diámetro medio versátil para spinning y surfcasting ligero.

### ¿Merece la pena una caña de mosca de 7 ft #4 para empezar?

Sí, si pescas en ríos de trucha y con viento flojo: la Shakespeare Oracle 2 7 ft #4 (88,19€) es de 4 piezas, acción media-rápida y va con tubo rígido. Para embalses grandes o viento fuerte, mejor una caña más larga y de número mayor, como la 10 ft 5 wt que ofrece la misma ficha.

### ¿Los precios pueden cambiar?

Sí. Los precios están verificados el 31 de diciembre de 2026 contra la ficha de cada producto. Si algo se mueve, la ficha de PesCatch y el enlace de Amazon muestran el precio actualizado.

## Cómo hemos verificado esta lista

Cada ficha de esta lista se comprobó el 31 de diciembre de 2026 en Amazon.es con la variante seleccionada: precio actual, ausencia de tachado real, disponibilidad y valoraciones. No se ha incluido ningún producto que no estuviera en stock ni se ha fabricado ningún porcentaje de descuento. El stock cambia rápido: si una ficha se agota, el siguiente paso será retirarla o sustituirla.`

  const metaTitle = 'Chollos de pesca: 8 fichas verificadas (semana 1)'
  const metaDescription = 'Ocho chollos de pesca verificados el 31 de diciembre: Rapala, Daiwa, Mitchell, Okuma, Shakespeare y Abu Garcia desde 14,90 €, todos a precio de ficha.'
  if (metaDescription.length > 158) throw new Error('metaDescription demasiado larga: ' + metaDescription.length)

  const post = await createPost({
    title: '8 chollos de pesca para empezar 2027: semana 1 (4-10 ene 2027)',
    slug: SLUG,
    excerpt: 'Ocho chollos de pesca verificados el 31 de diciembre, todos a precio de ficha: Rapala, Daiwa, Mitchell, Okuma, Shakespeare y Abu Garcia desde 14,90 €.',
    content,
    featuredImage: products[0].image,
    author: 'PesCatch',
    category: 'Guias',
    tags: ['chollos', 'ofertas', 'semana', 'enero', '2027', 'señuelos', 'cañas', 'carretes', 'accesorios', 'rapala', 'daiwa', 'mitchell', 'okuma', 'shakespeare', 'abu-garcia', 'savage-gear'],
    relatedAsins: ['B001NXCY6Q', 'B097H2RCD2', 'B0BDRYQKQV', 'B09H38HFDF'],
    publishedAt: '2027-01-07T09:00:00.000Z',
    status: 'draft',
    metaTitle,
    metaDescription,
    focusKeyword: 'chollos de pesca',
  })

  console.log(`Creado: ${post.id} | ${post.status} | hidden=${post.hidden} | ${post.content.length} chars`)
  console.log(`metaTitle ${metaTitle.length} | metaDescription ${metaDescription.length} | excerpt ${(post.excerpt || '').length}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
