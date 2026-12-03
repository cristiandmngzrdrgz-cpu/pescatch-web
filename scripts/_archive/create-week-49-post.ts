// PROPÓSITO: crear el roundup de la semana 49 (1-7 dic 2026) con ángulo de regalos.
//            8 fichas verificadas el 3-dic contra la ficha de Amazon (5 con tachado real,
//            3 a precio de ficha). Se crea en draft.
// FECHA: 2026-12-03
// USO: npx tsx scripts/create-week-49-post.ts [--apply]
import 'dotenv/config'
import { createPost, getPostBySlug } from '../src/data/blog-queries'

const APPLY = process.argv.includes('--apply')
const SLUG = 'chollos-pesca-semana-49-2026'

const AMZ = 'https://www.amazon.es/dp'

const products = [
  {
    title: 'Realure: 3 señuelos multiarticulados para lucio',
    rating: 3.9,
    image: 'https://m.media-amazon.com/images/I/71fS25OXPzL._AC_SL1500_.jpg',
    badge: '−29%',
    badgeColor: '#F59E0B',
    scores: { Realismo: 82, Versatilidad: 86, Precio: 98, Durabilidad: 70 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B0CJR762ZX?th=1&psc=1&tag=pescatch-21`, price: '11,99€' }],
    slug: 'realure-juego-de-3-seuelos-multiarticulados-para-lucio-de-15-cm-23-cm-30-cm-con-',
  },
  {
    title: 'Rapala Original Floating Minnow 9 cm',
    rating: 4.7,
    image: 'https://m.media-amazon.com/images/I/71ihrIlYsML._AC_SX679_.jpg',
    badge: '−15%',
    badgeColor: '#F59E0B',
    scores: { Natación: 94, Acabado: 92, Versatilidad: 90, Precio: 90 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B001NXCBVY?th=1&psc=1&tag=pescatch-21`, price: '15,25€' }],
    slug: 'rapala-original-floating-minnow-9cm---seuelo-de-pesca',
  },
  {
    title: 'Rapala Shadow Rap Deep 11 cm',
    rating: 4.4,
    image: 'https://m.media-amazon.com/images/I/41Y6nOgvTrL._AC_UL320_.jpg',
    badge: 'Luciero',
    badgeColor: '#3B82F6',
    scores: { Profundidad: 88, Acción: 92, Acabado: 90, Precio: 82 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B00TSSQWIY?th=1&psc=1&tag=pescatch-21`, price: '15,98€' }],
    slug: 'rapala-shadow-rap-deep-11-cm-seuelo-suspending-para-lucio-y-lubina',
  },
  {
    title: "Rapala Alicates Fisherman's Pliers 16 cm",
    rating: 4.6,
    image: 'https://m.media-amazon.com/images/I/51aREyZlt7L._AC_UL320_.jpg',
    badge: 'Útil',
    badgeColor: '#22C55E',
    scores: { Utilidad: 94, Agarre: 90, Robustez: 88, Precio: 88 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B001NXC7LS?th=1&psc=1&tag=pescatch-21`, price: '15,98€' }],
    slug: 'rapala---alicates-de-pesca-fishermans-pliers---material-de-pesca-de-acero-al-car',
  },
  {
    title: 'Mitchell MX1 4000',
    rating: 4.5,
    image: 'https://m.media-amazon.com/images/I/812hiRdK1TL._AC_SX679_.jpg',
    badge: '−18%',
    badgeColor: '#F59E0B',
    scores: { Precio: 96, Suavidad: 82, Versatilidad: 88, Sal: 70 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B09DGRP6VD?th=1&psc=1&tag=pescatch-21`, price: '24,49€' }],
    slug: 'mitchell-mx1---carrete-spinning-4000',
  },
  {
    title: 'Mitchell Tanager Camuflaje: combo caña + carrete',
    rating: 4.2,
    image: 'https://m.media-amazon.com/images/I/61Q24NHdcCL._AC_UL320_.jpg',
    badge: 'Combo viaje',
    badgeColor: '#22C55E',
    scores: { Iniciación: 96, Portabilidad: 92, Precio: 90, Precisión: 74 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B092W4R9TN?th=1&psc=1&tag=pescatch-21`, price: '41,35€' }],
    slug: 'mitchell-tanager-camuflaje-combo-caa-carrete-para-trucha-y-perca',
  },
  {
    title: 'MATEIN Mochila de pesca impermeable',
    rating: 4.7,
    image: 'https://m.media-amazon.com/images/I/818msSOxnBL._AC_UL320_.jpg',
    badge: '−10%',
    badgeColor: '#F59E0B',
    scores: { Organización: 92, Resistencia: 88, Comodidad: 86, Precio: 88 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B0G397T9P2?th=1&psc=1&tag=pescatch-21`, price: '41,39€' }],
    slug: 'matein-mochila-pesca-impermeable-con-soporte-para-caa-mochila-de-pesca-estructur',
  },
  {
    title: 'PENN Battle 5000 Kit',
    rating: 4.7,
    image: 'https://m.media-amazon.com/images/I/71qfny63ZvL._AC_UL320_.jpg',
    badge: '−24%',
    badgeColor: '#F59E0B',
    scores: { Potencia: 92, Sellado: 94, Suavidad: 90, Precio: 82 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B0D19MW8K8?th=1&psc=1&tag=pescatch-21`, price: '105,99€' }],
    slug: 'penn-battle-5000-kit-carrete-con-bobina-de-repuesto-y-funda',
  },
]

const content = `# 8 chollos de pesca para regalar: semana 49 (1-7 dic 2026)

> Quedan tres semanas para Nochebuena y el pescador de tu vida ya tiene excusa para mirar precios. Hemos filtrado ocho regalos que se usan de verdad, ordenados de menos a más presupuesto: cuatro por debajo de 20€, tres entre 20 y 50€ y un capricho de gama alta. Cinco llevan descuento real hoy, 3 de diciembre; los otros tres van a precio de ficha porque no hay tachado y no vamos a inventarlo. Todo verificado contra la página de Amazon.

## Tabla resumen

| # | Producto | Precio | Descuento | Tienda |
|---|----------|--------|-----------|--------|
| 1 | Realure — 3 señuelos multiarticulados para lucio | 11,99€ | −29% | Amazon |
| 2 | Rapala Original Floating Minnow 9 cm — señuelo de balsa | 15,25€ | −15% | Amazon |
| 3 | Rapala Shadow Rap Deep 11 cm — jerkbait suspending | 15,98€ | — | Amazon |
| 4 | Rapala Alicates Fisherman's Pliers 16 cm | 15,98€ | — | Amazon |
| 5 | Mitchell MX1 4000 — carrete polivalente | 24,49€ | −18% | Amazon |
| 6 | Mitchell Tanager Camuflaje — combo caña + carrete | 41,35€ | — | Amazon |
| 7 | MATEIN — mochila de pesca impermeable | 41,39€ | −10% | Amazon |
| 8 | PENN Battle 5000 Kit — carrete + bobina + funda | 105,99€ | −24% | Amazon |

<!-- PRODUCTS_DATA: ${JSON.stringify(products)} -->

## Los 8, uno a uno

### 1. Realure: 3 señuelos multiarticulados para lucio

<!--PRODUCT_IMG:1-->

Realure Juego de 3 señuelos multiarticulados

**Pros:** Tres swimbaits de 15, 23 y 30 cm por 11,99€ frente a 16,99€ en la ficha (−29%). Son de hundimiento lento, con piezas desmontables y protectores de anzuelo, así que se guardan y se transportan sin engancharlo todo. Para un luciero que empieza o para completar la caja de un regalo, sale a menos de 4€ por señuelo. 3,9★ con 74 valoraciones. **Contras:** El acabado es de gama económica y los anzuelos de serie no están pensados para pelear con lucios grandes. Si el regalo es para alguien que pesca mucho, mejor subir al Rapala.

### 2. Rapala Original Floating Minnow 9 cm

<!--PRODUCT_IMG:2-->

Rapala Original Floating Minnow 9 cm

**Pros:** 15,25€ frente a 18,03€ (−15%) por el señuelo que todo pescador reconoce. Construcción de balsa, anzuelos VMC de níquel negro, alambre inoxidable y afinado a mano. Flota y trabaja en la capa superficial, así que vale para lubina, trucha, bass y lucio en cualquier época. 4,7★ con 2.708 valoraciones: es el regalo que no falla. **Contras:** 9 cm se queda corto si el objetivo son lucios grandes; para eso está el Shadow Rap Deep. La balsa se marca con los golpes y no perdona el maltrato.

### 3. Rapala Shadow Rap Deep 11 cm

<!--PRODUCT_IMG:3-->

Rapala Shadow Rap Deep 11 cm

**Pros:** 15,98€ a precio de ficha por un jerkbait suspending de 11 cm pensado para pescar por debajo de la capa superficial. Acción de jerkbait cerrada, flash de cabeza hacia abajo en la pausa y laterales translúcidos con inserciones holográficas. Para lucio y lubina cuando el pez está profundo o frío. 4,4★ con 108 valoraciones. **Contras:** Hoy no tiene tachado: el atractivo es el precio de por sí. Pide recuperación firme y pausas marcadas, no es un señuelo para recoger y ya está. Los anzuelos de serie se cambian si buscas pelear con grandes lucios.

### 4. Rapala Alicates Fisherman's Pliers 16 cm

<!--PRODUCT_IMG:4-->

Rapala Alicates Fisherman's Pliers

**Pros:** 15,98€ a precio de ficha por unos alicates de 16 cm en acero al carbono con acabado niquelado. Muelle de doble hoja, cortador lateral, crimpadora dividida y mangos co-moldeados para no resbalar con las manos mojadas. Es el regalo útil que siempre falta en la mochila. 4,6★ con 537 valoraciones. **Contras:** No sustituyen a unos alicates de puntas largas para anzuelos tragados. Y no traen funda: si los regalas, añade una.

### 5. Mitchell MX1 4000

<!--PRODUCT_IMG:5-->

Mitchell MX1 4000

**Pros:** 24,49€ frente a 29,99€ (−18%) por un carrete con cuerpo de grafito ABS, bobina de aluminio anodizado y sistema de carrete libre de Mitchell. Los 2+1 rodamientos y la relación 5.1:1 lo dejan suave para carpa, lucio con cebo muerto y feeder. 4,5★ con 862 valoraciones: por este precio es el carrete para empezar o para dejar de repuesto. **Contras:** 2+1 rodamientos es básico y no es un carrete para mojar en sal todos los días. El carrete libre no tiene la finura de una gama alta.

### 6. Mitchell Tanager Camuflaje: combo caña + carrete

<!--PRODUCT_IMG:6-->

Mitchell Tanager Camuflaje

**Pros:** 41,35€ a precio de ficha por un kit completo: caña telescópica de 210 cm con peso de lance de 7-20 g, carrete con freno trasero y monofilamento ya montado, 4 señuelos pequeños y 3 anzuelos de fluorocarbono. Es el regalo para iniciarse, para llevar de viaje o para pescar trucha y perca en río y embalse. 4,2★ con 419 valoraciones. **Contras:** Sin tachado, el precio es el de la ficha. Una telescópica no tiene la sensibilidad de una caña de dos tramos, y el carrete es de iniciación: para un pescador con años, se queda corto.

### 7. MATEIN Mochila de pesca impermeable

<!--PRODUCT_IMG:7-->

MATEIN Mochila de pesca

**Pros:** 41,39€ frente a 45,99€ (−10%) por una mochila de nailon 600D repelente al agua, con compartimento térmico para cuatro cajas de 3600 (no incluidas), portacañas, correas acolchadas y bolsillos para herramientas. Para el pescador que se mueve a pie entre rocas o entre puestos, es el regalo que le ordena todo el equipo. 4,7★ con 1.238 valoraciones. **Contras:** Las cajas de pesca no van incluidas. No es una mochila de travesía para caminatas largas: es una mochila de pesca.

### 8. PENN Battle 5000 Kit

<!--PRODUCT_IMG:8-->

PENN Battle 5000 Kit

**Pros:** 105,99€ frente a 139,99€ (−24%) por el Battle IV 5000 en kit con bobina de repuesto y funda. Cuerpo y placa lateral metálicos, sellado Hydro Armor, engranajes CNC, arandelas de arrastre HT-100 y 5+1 rodamientos sellados. Es el regalo serio para mar, embarcación o surf, y la bobina extra permite cambiar de línea sin comprar otro carrete. 4,7★ con 149 valoraciones. **Contras:** Es el más caro de la lista y un 5000 es grande para spinning ligero. Antes de pedirlo, comprueba que la talla encaja con la caña y el tipo de pesca.

## Regalos por presupuesto

**Menos de 20€:** el Rapala Original Floating Minnow (15,25€) es el regalo más seguro; el Realure (11,99€) si es para un luciero; el Shadow Rap Deep (15,98€) si ya tiene de todo; y los alicates (15,98€) si quieres algo útil y sin talla.

**Entre 20 y 50€:** el Mitchell MX1 4000 (24,49€) para quien necesita carrete, el combo Tanager (41,35€) para iniciarse o viajar, y la mochila MATEIN (41,39€) para el que se mueve.

**Más de 100€:** el PENN Battle 5000 Kit (105,99€), el regalo de los que duran años.

**Si solo compras uno:** el Original Floating Minnow (15,25€) no falla. Si quieres que el regalo se sienta completo, el Tanager (41,35€) trae caña, carrete, señuelos y anzuelos.

## FAQ

### ¿Los descuentos son reales?

Sí. Cinco de los ocho llevan tachado real hoy, 3 de diciembre de 2026: Realure (16,99€ a 11,99€, −29%), Original Floating (18,03€ a 15,25€, −15%), MX1 (29,99€ a 24,49€, −18%), MATEIN (45,99€ a 41,39€, −10%) y PENN Battle (139,99€ a 105,99€, −24%). Los otros tres no tienen tachado y se publican a precio de ficha, sin porcentaje inventado.

### ¿Cuál es el mejor regalo por menos de 20€?

El Rapala Original Floating Minnow (15,25€) es el más seguro: lo reconoce cualquier pescador y sirve en agua dulce y salada. Si el regalo es para un luciero, el Realure (11,99€) da tres señuelos por menos de 4€ cada uno. Y si quieres algo útil sin equivocarte de talla, los alicates (15,98€).

### ¿Y si quiero un regalo más serio?

El PENN Battle 5000 Kit (105,99€) es el carrete de mar con bobina de repuesto y funda. Si el presupuesto es menor, el combo Tanager (41,35€) es el regalo completo para alguien que empieza o que quiere un kit de viaje.

### ¿Los precios pueden cambiar?

Sí. Están verificados el 3 de diciembre de 2026 contra la página de cada producto. Si algo se mueve, la ficha de PesCatch y el enlace de Amazon muestran el precio actualizado.

### ¿Por qué hay fichas sin descuento?

Porque Amazon no muestra un precio anterior en esas fichas. Inventar un porcentaje sería engañar al lector: el enlace y la ficha de PesCatch llevan siempre al precio vigente.
`

const post = {
  title: '8 chollos de pesca para regalar: semana 49 (1-7 dic 2026)',
  slug: SLUG,
  excerpt:
    'Ocho regalos de pesca verificados el 3 de diciembre: cinco con descuento real (hasta −29%) y tres a precio de ficha. Desde 11,99€ para acertar estas Navidades.',
  content,
  featuredImage: 'https://m.media-amazon.com/images/I/61Q24NHdcCL._AC_UL320_.jpg',
  author: 'PesCatch',
  category: 'Guias',
  tags: ['chollos', 'ofertas', 'navidad', 'regalos', 'semana', 'carretes', 'señuelos', 'accesorios', 'rapala', 'mitchell', 'penn', 'matein', 'realure'],
  relatedAsins: ['B0CJR762ZX', 'B001NXCBVY', 'B00TSSQWIY', 'B001NXC7LS', 'B09DGRP6VD', 'B092W4R9TN', 'B0G397T9P2', 'B0D19MW8K8'],
  metaTitle: 'Regalos de pesca: 8 chollos desde 11,99€ (semana 49)',
  metaDescription:
    'Ocho regalos de pesca verificados hoy: cinco con descuento real (hasta −29%) y tres a precio de ficha. Desde 11,99€. Sin porcentajes inventados.',
  canonicalUrl: '',
  focusKeyword: 'regalos de pesca',
  status: 'draft',
  publishedAt: '2026-12-03T09:00:00.000Z',
}

async function main() {
  const existing = await getPostBySlug(SLUG, true)
  if (existing) {
    console.log(`Ya existe el post ${SLUG} (id ${existing.id}, status ${existing.status}). No se crea duplicado.`)
    return
  }
  console.log(`Post a crear: ${post.title}`)
  console.log(`Slug: ${SLUG} | ${post.relatedAsins.length} ASINs | ${content.length} chars`)
  if (!APPLY) {
    console.log('Dry-run. Usa --apply para crear en local.')
    return
  }
  const created = await createPost(post)
  console.log(`✅ Creado en local: ${created.id} (${created.status})`)
  console.log('Siguiente: npm run publish:post -- ' + SLUG + ' -- --apply')
}

main().catch(e => {
  console.error(e)
  process.exit(1)
})
