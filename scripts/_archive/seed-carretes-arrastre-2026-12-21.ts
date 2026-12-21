// PROPÓSITO: crear la guía de carretes de arrastre para embarcación y curricán (6 fichas de Amazon
// verificadas el 21-dic-2026) en borrador; se publica después con publish:post.
// FECHA: 2026-12-21
// Uso: npx tsx scripts/_archive/seed-carretes-arrastre-2026-12-21.ts
import 'dotenv/config'
import { createClient } from '@libsql/client'
import { createPost, getPostBySlug } from '../../src/data/blog-queries'

const SLUG = 'mejores-carretes-arrastre-embarcacion-currican-2026'

const picks = [
  {
    slug: 'okuma-magda-pro-line-counter-levelwind---carrete-de-arrastre',
    asin: 'B000CC96VK',
    title: 'Okuma Magda Pro Line Counter',
    rating: 4.2,
    reviews: 389,
    badge: 'Calidad-precio',
    badgeColor: '#22C55E',
    scores: { Precio: 96, Contador: 92, Versatilidad: 74, Potencia: 60 },
    price: '83,32€',
  },
  {
    slug: 'penn-squall-ii-level-wind-carrete-de-pesca-convencional',
    asin: 'B096G8S1ZD',
    title: 'PENN Squall II Level Wind',
    rating: 4.4,
    reviews: 343,
    badge: 'Mejor level wind',
    badgeColor: '#0E7490',
    scores: { 'Level wind': 94, Freno: 88, Capacidad: 86, Precio: 74 },
    price: '189,99€',
  },
  {
    slug: 'penn-carrete-especial-senador',
    asin: 'B00470KBS0',
    title: 'PENN Senator 115L2',
    rating: 4.6,
    reviews: 360,
    badge: 'Clásico 9/0',
    badgeColor: '#B45309',
    scores: { Capacidad: 94, Robustez: 92, Freno: 84, Polivalencia: 68 },
    price: '225,93€',
  },
  {
    slug: 'penn-fathom-ii-star-drag-carrete-de-arrastre-para-embarcacin',
    asin: 'B07WP6GMGQ',
    title: 'PENN Fathom II Star Drag',
    rating: 4.5,
    reviews: 71,
    badge: 'Más equilibrado',
    badgeColor: '#15803D',
    scores: { Equilibrio: 92, Freno: 88, 'Recuperación': 86, Peso: 82 },
    price: '239,99€',
  },
  {
    slug: 'shimano-torium-sw-saltwater-stardrag---carrete-mulitplier-para-zurdos-y-diestros',
    asin: 'B00U7W9K02',
    title: 'Shimano Torium SW 16HGA',
    rating: 4.6,
    reviews: 55,
    badge: 'Curricán rápido',
    badgeColor: '#0EA5E9',
    scores: { Velocidad: 94, Suavidad: 90, Freno: 86, Precio: 68 },
    price: '258,41€',
  },
  {
    slug: 'penn-squall-sql50vsw-carrete-de-arrastre-de-palanca-para-embarcacin',
    asin: 'B00EOTBNUY',
    title: 'PENN Squall SQL50VSW',
    rating: 4.6,
    reviews: 366,
    badge: 'Gama alta',
    badgeColor: '#7C3AED',
    scores: { Potencia: 96, Freno: 95, Palanca: 94, Precio: 55 },
    price: '321,81€',
  },
]

async function main() {
  const existing = await getPostBySlug(SLUG, true)
  if (existing) {
    console.log(`Ya existe: ${existing.id} | ${existing.status} | hidden=${existing.hidden}`)
    return
  }

  const db = createClient({ url: 'file:data/pescatch.db' })
  const products = []
  for (const p of picks) {
    const d = (await db.execute({
      sql: 'SELECT slug, asin, title, affiliateUrl, imageUrl, salePrice, rating, reviewCount, stockStatus, status FROM deals WHERE slug = ? AND asin = ?',
      args: [p.slug, p.asin],
    })).rows[0]
    if (!d) throw new Error('deal no encontrado: ' + p.slug)
    if (d.status !== 'published' || d.stockStatus !== 'in_stock') throw new Error('deal no vivo: ' + p.slug)
    const expected = parseFloat(p.price.replace('€', '').replace(',', '.'))
    if (Math.abs(Number(d.salePrice) - expected) > 0.001) throw new Error(`precio cambiado en ${p.slug}: ${d.salePrice} (esperado ${expected})`)
    if (Math.abs(Number(d.rating) - p.rating) > 0.05) throw new Error(`rating cambiado en ${p.slug}: ${d.rating} (esperado ${p.rating})`)
    if (Number(d.reviewCount) !== p.reviews) throw new Error(`reviews cambiadas en ${p.slug}: ${d.reviewCount} (esperado ${p.reviews})`)
    if (!String(d.affiliateUrl).includes(p.asin) || !String(d.affiliateUrl).includes('tag=pescatch-21')) throw new Error('affiliateUrl rara: ' + p.slug)
    products.push({
      title: p.title,
      rating: p.rating,
      image: String(d.imageUrl),
      badge: p.badge,
      badgeColor: p.badgeColor,
      scores: p.scores,
      stores: [{ name: 'Amazon', url: String(d.affiliateUrl), price: p.price }],
      slug: p.slug,
    })
  }
  db.close()

  const content = `# Mejores carretes de arrastre para embarcación y curricán (2026)

> El arrastre no perdona: la línea sale mientras el barco avanza, el freno aguanta minutos de tirones y el carrete tiene que seguir recuperando cuando aparece el pez grande. Esta lista reúne seis multiplicadores —de estrella, de palanca y con level wind— disponibles en Amazon con el precio de ficha comprobado hoy, 21 de diciembre de 2026. Van de 83,32 € a 321,81 €. Ninguno lleva tachado real en la ficha: los seis salen a precio de ficha, sin descuento anunciado, y así se muestran en la web.

## Tabla resumen

| # | Carrete | Precio | Freno y tipo | Tamaño | Para quién |
|---|---------|--------|--------------|--------|------------|
| 1 | Okuma Magda Pro Line Counter | 83,32€ | Estrella + level wind + contador | MA-15DX | empezar a curricanear |
| 2 | PENN Squall II Level Wind | 189,99€ | Estrella + level wind | 50 | curricán y arrastre con guía-hilos |
| 3 | PENN Senator 115L2 | 225,93€ | Estrella | 9/0 | cebo natural y peces grandes |
| 4 | PENN Fathom II Star Drag | 239,99€ | Estrella | 25N | fondo y curricán con equilibrio |
| 5 | Shimano Torium SW | 258,41€ | Estrella | 16 | curricán rápido y jigging |
| 6 | PENN Squall SQL50VSW | 321,81€ | Palanca, 2 velocidades | 50 | arrastre de fondo y peces que tiran |

<!-- PRODUCTS_DATA: ${JSON.stringify(products)} -->

## Qué mirar antes de comprar un carrete de arrastre

**1. Freno de estrella o de palanca.** El de estrella es una rueda que aprietas a mano: sencillo, fiable y fácil de mantener. El de palanca lleva el freno en una palanca con topes y te deja fijar el arrastre de trabajo antes de que el pez arranque. Para curricán y fondo normal, la estrella va sobrada; si vas a por peces grandes o haces arrastre profundo, la palanca da más control. El Squall SQL50VSW añade dos velocidades para recoger con menos esfuerzo cuando el bicho pesa.

**2. Level wind o sin él.** El guía-hilos reparte la línea en la bobina mientras recuperas. En curricán y trolling es cómodo, sobre todo si pasas mucho rato cambiando de profundidad; en arrastre puro con peces grandes hay quien prefiere carrete abierto, con menos piezas y menos fricción. De esta lista solo el Squall II Level Wind y el Magda Pro llevan guía-hilos.

**3. Contador de línea.** El Magda Pro Line Counter lleva contador integrado: sabes cuántos metros llevas fuera sin contar vueltas de manivela. Es la diferencia entre repetir la profundidad donde pican o ir a ciegas. Solo tiene sentido si haces curricán de fondo o trolling con control de profundidad.

**4. Tamaño y capacidad.** No es lo mismo un 16 ligero para curricán costero y jigging que un 9/0 para cebo natural y peces de porte, ni un 50 con capacidad para trenzado de 65 a 100 lb. Mira la capacidad de línea y el arrastre máximo, no solo el nombre del tamaño. Para curricán de lubina, caballa o bonito con línea fina van bien el MA-15DX o el Torium 16; para atún, pez espada o fondos profundos, sube a los 50 y al 9/0.

**5. Materiales y freno.** Busca discos de arrastre de fibra de carbono (HT-100 en PENN, Cross Carbon en Shimano) y engranajes de bronce o acero inoxidable si pescas en salado todas las semanas. Un cuerpo de grafito es más ligero, pero uno metálico aguanta mejor la flexión cuando el freno trabaja a tope.

## Los 6 carretes de arrastre, uno a uno

### 1. Okuma Magda Pro Line Counter — 83,32€

<!--PRODUCT_IMG:1-->

Okuma Magda Pro Line Counter

**Pros:** Es el más barato de la lista y el único con contador de línea integrado: sabes cuántos metros llevas fuera sin contar vueltas. El modelo de la ficha es el MA-15DX, con relación 5,1:1, guía-hilos, dos rodamientos de acero inoxidable y capacidad para 330 yardas de monofilamento del 10 (290 del 12 y 240 del 14). Pesa 374 g y tiene 4,2★ con 389 valoraciones en Amazon.

**Contras:** El cuerpo y el freno son de gama de entrada: para peces de varios kilos o trenzados gruesos se queda corto. La ficha avisa de que solo quedan 3 unidades en stock (hay más en camino). Y el contador es mecánico, así que conviene revisar que el hilo salga bien guiado.

**Para quién:** Quien empieza con el curricán desde embarcación o quiere un carrete con contador para trolling ligero de lubina, caballa o bonito pequeño. [Ficha del Okuma Magda Pro Line Counter](/deals/okuma-magda-pro-line-counter-levelwind---carrete-de-arrastre).

### 2. PENN Squall II Level Wind — 189,99€

<!--PRODUCT_IMG:2-->

PENN Squall II Level Wind

**Pros:** Level wind con freno de estrella y tamaño 50: el guía-hilos reparte la línea solo y evita enredos cuando llevas muchos metros fuera. Lleva engranaje principal de aleación de bronce de grado marino, piñón de acero inoxidable, 3+1 rodamientos blindados, discos HT-100 de fibra de carbono, chasis y placas de grafito, bobina de aluminio forjada y mecanizada, anillos de capacidad y placa lateral de acceso rápido. Da 33 lb (14,9 kg) de arrastre máximo, relación 4,0:1 y recoge 80 cm por vuelta; pesa 700 g. Capacidad: 435/40, 320/50 y 285/60 en mono; 900/65, 775/80 y 665/100 en trenzado. Tiene 4,4★ con 343 valoraciones.

**Contras:** El chasis de grafito no es el cuerpo metálico completo del Fathom II. Solo quedan 2 unidades en stock (hay más en camino). Si buscas el mínimo gasto, el Magda Pro cuesta menos de la mitad.

**Para quién:** Curricán y arrastre con guía-hilos, con mono o trenzado, y quien quiere un 50 con capacidad para peces de porte sin pasar de 200€. [Ficha del PENN Squall II Level Wind](/deals/penn-squall-ii-level-wind-carrete-de-pesca-convencional).

### 3. PENN Senator 115L2 — 225,93€

<!--PRODUCT_IMG:3-->

PENN Senator 115L2

**Pros:** Es el clásico 9/0 de PENN: bobina de aluminio mecanizada y anodizada, placas laterales de baquelita, engranaje principal de bronce de grado marino, piñón de acero inoxidable, dos rodamientos blindados, freno de estrella HT-100 de hasta 24 lb (10,8 kg), relación 2,5:1, manivela convertible y soporte de acero inoxidable con carraca. Capacidad: 1150/30, 700/50 y 625/60 en mono; 1700/80, 1450/100 y 1200/130 en trenzado. Recoge 71 cm por vuelta y pesa 1,6 kg. Tiene 4,6★ con 360 valoraciones.

**Contras:** Es pesado y lento: no es un carrete para lanzar ni para curricán rápido con señuelos. Solo quedan 4 unidades en stock (hay más en camino). Para peces grandes con un freno más preciso, el Squall de palanca juega en otra liga.

**Para quién:** Pesca de fondo con cebo natural, arrastre lento y peces grandes desde embarcación; quien quiere el clásico de PENN que aguanta años. [Ficha del PENN Senator 115L2](/deals/penn-carrete-especial-senador).

### 4. PENN Fathom II Star Drag — 239,99€

<!--PRODUCT_IMG:4-->

PENN Fathom II Star Drag

**Pros:** Es el más equilibrado de la lista: cuerpo y placas laterales de metal completo, caja de engranajes de acceso rápido, engranaje principal de bronce de grado marino mecanizado, piñón de acero inoxidable endurecido, freno Versa con discos HT-100, eje vivo con bobina flotante libre, anillos de capacidad y sistema de 6+1 rodamientos. La versión de la ficha es la 25N (FTHII25NSD): relación 6,1:1, 30 lb (13,6 kg) de arrastre máximo, 107 cm por vuelta y 550 g. Capacidad: 345/20, 315/25 y 255/30 en mono; 710/30, 495/50 y 410/65 en trenzado. Tiene 4,5★ con 71 valoraciones.

**Contras:** No tiene level wind ni freno de palanca, y las 71 valoraciones son menos que las de los demás. Su 6,1:1 tiene menos par que un carrete lento para arrastrar plomos muy pesados; para curricán normal va perfecto.

**Para quién:** Quien quiere un solo carrete para fondo y curricán de pesca media con cuerpo metálico y buen freno, o quien da el salto desde un carrete de gama de entrada. [Ficha del PENN Fathom II Star Drag](/deals/penn-fathom-ii-star-drag-carrete-de-arrastre-para-embarcacin).

### 5. Shimano Torium SW 16HGA — 258,41€

<!--PRODUCT_IMG:5-->

Shimano Torium SW 16HGA

**Pros:** Es el más rápido de la lista: relación 6,2:1 y 117 cm por vuelta. La ficha de Amazon es la 16HGA de manivela derecha (TOR16HGA), con 535 g, 11 kg (24 lb) de arrastre máximo, discos Cross Carbon, 3+1 rodamientos y capacidad para 450 yardas de monofilamento del 16 (320 del 20 y 260 del 25), o 530/50, 330/65 y 250/80 en trenzado. Tiene 4,6★ con 55 valoraciones.

**Contras:** Solo quedan 5 unidades en stock. No lleva level wind ni contador, y el tamaño 16 se queda pequeño para peces muy grandes. El precio es alto para ser un carrete de estrella de una velocidad.

**Para quién:** Curricán rápido con señuelos, jigging ligero desde barco y salidas donde prima recuperar metros rápido. [Ficha del Shimano Torium SW 16HGA](/deals/shimano-torium-sw-saltwater-stardrag---carrete-mulitplier-para-zurdos-y-diestros).

### 6. PENN Squall SQL50VSW — 321,81€

<!--PRODUCT_IMG:6-->

PENN Squall SQL50VSW

**Pros:** Es el tope de gama de la lista: carrete de palanca de dos velocidades (2,9:1 y 1,5:1), freno Dura-Drag con 30 lb en posición de strike y 40 lb (18,1 kg) a tope, cuatro rodamientos de acero inoxidable, engranaje principal y piñón de acero inoxidable, doble anti-reverso y bobina de aluminio mecanizada con anillos de capacidad. Capacidad: 1550/30, 890/50 y 565/80 en mono; 2485/65, 2145/80 y 1835/100 en trenzado. Pesa 1,58 kg. Tiene 4,6★ con 366 valoraciones y está en stock.

**Contras:** Es el más caro de la lista con diferencia, pesa casi 1,6 kg y no lleva level wind. Para curricán ligero o lubina es demasiado carrete: está pensado para peces que tiran de verdad.

**Para quién:** Arrastre de fondo, peces grandes y quien quiere un carrete de palanca de dos velocidades sin irse a la gama International. [Ficha del PENN Squall SQL50VSW](/deals/penn-squall-sql50vsw-carrete-de-arrastre-de-palanca-para-embarcacin).

## Cuál elegir según tu pesca

**Empezar con curricán ligero:** Okuma Magda Pro Line Counter (83,32€). Es el único con contador y cuesta menos de la mitad que el siguiente.

**Curricán y arrastre con guía-hilos:** PENN Squall II Level Wind (189,99€). Level wind, 14,9 kg de freno y capacidad de sobra para pescar con mono o trenzado.

**Cebo natural y peces grandes sin complicarte:** PENN Senator 115L2 (225,93€). Un 9/0 de toda la vida, pesado y lento, para dejar el cebo en el fondo y esperar.

**Un solo carrete para fondo y curricán:** PENN Fathom II Star Drag 25N (239,99€). Cuerpo metálico, 13,6 kg de freno y 6,1:1: el equilibrio más redondo de la lista.

**Curricán rápido y jigging:** Shimano Torium SW 16HGA (258,41€). 117 cm por vuelta y 535 g para recuperar rápido y pescar cómodo con señuelos.

**Arrastre de fondo y peces que tiran:** PENN Squall SQL50VSW (321,81€). Palanca, dos velocidades y 18,1 kg de freno máximo.

**Si solo compras uno:** el PENN Fathom II Star Drag 25N (239,99€) si quieres el mejor equilibrio; el PENN Squall II Level Wind (189,99€) si el guía-hilos es imprescindible; y el PENN Squall SQL50VSW (321,81€) si tu pesca es de peces grandes.

Si lo que buscas es spinning para costa o surfcasting, no mezcles: mira [los mejores carretes de agua salada de 2026](/blog/mejores-carretes-agua-salada-2026) y [los mejores carretes de surfcasting de 2026](/blog/mejores-carretes-surfcasting-2026).

## Mantenimiento de un carrete de arrastre

- **Agua dulce al volver a puerto**, sin presión y sin sumergirlo. Un chorro suave por la bobina y el cuerpo.
- **Freno suelto para guardar**: las arandelas comprimidas durante semanas se deforman.
- **Secarlo antes de guardarlo**, y nunca dejarlo en el barco con la funda húmeda.
- **Grasa una vez al año** en el eje y el guía-hilos. Si pescas en salado todas las semanas, dos.
- **Revisar la línea y el contador** después de cada salida: el trenzado con sal se corta donde roza y el contador mecánico se desajusta.
- **Si el freno rasca o aparece holgura**, desmonta y cambia los discos HT-100 o Cross Carbon antes de que se marque el engranaje.

## Conclusión

**Menos de 100€:** el **Okuma Magda Pro Line Counter (83,32€)** es la forma más barata de tener level wind y contador para empezar a curricanear.

**Entre 180 y 240€:** el **PENN Squall II Level Wind (189,99€)** si quieres guía-hilos y capacidad; el **PENN Fathom II Star Drag 25N (239,99€)** si buscas el equilibrio y el cuerpo metálico; el **PENN Senator 115L2 (225,93€)** si tu pesca es cebo natural y peces grandes.

**Más de 250€:** el **Shimano Torium SW 16HGA (258,41€)** para curricán rápido y jigging; el **PENN Squall SQL50VSW (321,81€)** para arrastre de fondo y peces que tiran de verdad.

Y una regla que vale para cualquier carrete de arrastre: el que se aclara con agua dulce al volver a puerto dura más que el que se guarda salado hasta la próxima salida.

## FAQ

### ¿Qué diferencia hay entre un carrete de arrastre y uno de spinning?

El de arrastre (multiplicador) lleva la bobina girando en paralelo al carrete: la línea sale con el barco en movimiento o al dejar caer el cebo y se recoge con la manivela. El spinning tiene bobina fija, sirve para lanzar y recuperar señuelos y no está pensado para aguantar arrastre prolongado. Para curricán y fondo desde embarcación, el multiplicador; para lanzar desde costa o barco, el spinning.

### ¿Freno de estrella o de palanca para curricán?

Para curricán normal y pesca de fondo con peces de tamaño medio, el freno de estrella es suficiente y más simple de mantener. Si buscas peces grandes o haces arrastre profundo, el freno de palanca te deja fijar un arrastre de trabajo y trabajar con un tope seguro; el Squall SQL50VSW añade dos velocidades para recoger con más par.

### ¿Qué carrete necesito para empezar a curricanear?

Con el Okuma Magda Pro Line Counter (83,32€) tienes level wind y contador de línea por menos de 100€, que es justo lo que se agradece cuando empiezas a controlar profundidades. Si pescas peces de porte y quieres guía-hilos con más capacidad, el PENN Squall II Level Wind (189,99€) es el siguiente escalón.

### ¿Cuánto arrastre y capacidad necesito?

Depende del pez y de la línea. Para curricán ligero con mono del 10-14, el Magda Pro MA-15DX está pensado para esa línea. Para peces de porte con trenzado del 65-100, el Squall SQL50VSW da 18,1 kg de arrastre máximo y capacidad para 1835 yardas de trenzado del 100. Mira siempre la capacidad de la línea que vas a usar, no solo los kilos de freno.

### ¿Los precios y valoraciones están verificados?

Sí: los seis precios, el stock, las valoraciones y el número de opiniones se comprobaron contra la ficha de Amazon el 21 de diciembre de 2026. Ninguno tenía tachado real ese día, así que se muestran a precio de ficha con un 0% de descuento. Si en tu visita ves otro precio o un tachado, ha cambiado después de la verificación.

### ¿Cuál es el mejor carrete de arrastre calidad-precio de esta lista?

Depende del uso: para empezar, el Okuma Magda Pro (83,32€); como carrete único para fondo y curricán, el PENN Fathom II Star Drag 25N (239,99€); y como level wind con capacidad, el PENN Squall II Level Wind (189,99€). El Squall SQL50VSW es el mejor para peces grandes, pero también el más caro.`

  const post = await createPost({
    title: 'Mejores carretes de arrastre para embarcación y curricán (2026)',
    slug: SLUG,
    excerpt: 'Seis carretes de arrastre para embarcación y curricán con precio verificado el 21 de diciembre de 2026, de 83,32 € a 321,81 €. Freno de estrella, palanca y level wind, uno a uno.',
    content,
    featuredImage: products[5].image,
    author: 'PesCatch',
    category: 'Carretes',
    tags: ['carretes de arrastre', 'arrastre', 'currican', 'embarcacion', 'level wind', 'pesca en barco', 'penn', 'shimano', 'okuma', 'carretes'],
    relatedAsins: picks.map((p) => p.asin),
    publishedAt: '2026-12-21T10:00:00.000Z',
    status: 'draft',
    metaTitle: 'Carretes de arrastre 2026: 6 modelos desde 83,32 €',
    metaDescription: 'Seis carretes de arrastre para embarcación y curricán con precio verificado el 21-dic-2026, de 83,32 € a 321,81 €. Elige el tuyo según tu pesca.',
    focusKeyword: 'carretes de arrastre',
  })

  console.log(`Creado: ${post.id} | ${post.status} | hidden=${post.hidden} | ${post.content.length} chars`)
}

main().catch((e) => { console.error(e); process.exit(1) })
