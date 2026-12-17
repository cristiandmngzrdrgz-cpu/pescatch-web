// PROPÓSITO: crear el roundup de la semana 51 (últimos chollos antes de Navidad, 7 fichas verificadas el 17-dic) en borrador.
// FECHA: 2026-12-17
// Uso: npx tsx scripts/_archive/seed-roundup-week51-2026.ts
import 'dotenv/config'
import { createPost, getPostBySlug } from '../../src/data/blog-queries'

const SLUG = 'chollos-pesca-semana-51-2026'

const AMZ = (asin: string) => `https://www.amazon.es/dp/${asin}?th=1&psc=1&tag=pescatch-21`

const products = [
  {
    title: 'Rapala Down Deep Husky Jerk 10 cm',
    rating: 4.7,
    image: 'https://m.media-amazon.com/images/I/61kU4VNZuXL._AC_UL320_.jpg',
    badge: 'Hundido',
    badgeColor: '#3B82F6',
    scores: { Profundidad: 92, Suspensión: 88, Versatilidad: 84, Precio: 94 },
    stores: [{ name: 'Amazon', url: AMZ('B000677JP6'), price: '12,75€' }],
    slug: 'rapala-down-deep-husky-jerk-10-cm---seuelo-suspending',
  },
  {
    title: 'Rapala Shadow Rap Shad 09 9 cm',
    rating: 4.6,
    image: 'https://m.media-amazon.com/images/I/41xqjN8lhzL._AC_UL320_.jpg',
    badge: 'Jerkbait',
    badgeColor: '#22C55E',
    scores: { Natación: 92, Suspensión: 86, Acabado: 88, Precio: 90 },
    stores: [{ name: 'Amazon', url: AMZ('B01CSFSK9M'), price: '16,90€' }],
    slug: 'rapala-shadow-rap-shad-09-9-cm-12-g-seuelo-suspending',
  },
  {
    title: 'Mitchell Adventure 2 Tele Spinning 2,10 m',
    rating: 4.2,
    image: 'https://m.media-amazon.com/images/I/41W6zLPNYuL._AC_UL320_.jpg',
    badge: 'Telescópica',
    badgeColor: '#8B5CF6',
    scores: { Transporte: 94, Inicio: 88, Precio: 96, Resistencia: 76 },
    stores: [{ name: 'Amazon', url: AMZ('B09TTPL7TT'), price: '18,99€' }],
    slug: 'mitchell-adventure-2-tele-spinning-210-m-caa-telescpica',
  },
  {
    title: 'Rapala Magnum CD 11 cm 24 g',
    rating: 4.5,
    image: 'https://m.media-amazon.com/images/I/41eC-Z4JNbL._AC_UL320_.jpg',
    badge: 'Curricán',
    badgeColor: '#0EA5E9',
    scores: { Profundidad: 90, Mar: 94, Acabado: 88, Precio: 84 },
    stores: [{ name: 'Amazon', url: AMZ('B0000AXMII'), price: '22,89€' }],
    slug: 'rapala-magnum-cd-11-cm-24-g-seuelo-de-curricn',
  },
  {
    title: 'Mitchell MX1 FS Freespool',
    rating: 4.2,
    image: 'https://m.media-amazon.com/images/I/81Spp9t1U2L._AC_UL320_.jpg',
    badge: 'Baitrunner',
    badgeColor: '#F59E0B',
    scores: { Arrastre: 88, Robustez: 86, Versatilidad: 90, Precio: 90 },
    stores: [{ name: 'Amazon', url: AMZ('B09DGQ5G2R'), price: '31,09€' }],
    slug: 'mitchell-mx1-fs-freespool-carrete-baitrunner',
  },
  {
    title: 'Daiwa Crossfire LT',
    rating: 4.4,
    image: 'https://m.media-amazon.com/images/I/81am2jAuNkL._AC_UL320_.jpg',
    badge: 'Spinning',
    badgeColor: '#3B82F6',
    scores: { Suavidad: 88, Peso: 90, Durabilidad: 84, Precio: 86 },
    stores: [{ name: 'Amazon', url: AMZ('B0FNQ1FX1M'), price: '38,80€' }],
    slug: 'daiwa-crossfire-lt---carrete-giratorio-diseo-ligero-airdrive-digigear-resistente',
  },
  {
    title: 'Abu Garcia Cardinal X Spin 2,13 m',
    rating: 3.9,
    image: 'https://m.media-amazon.com/images/I/71NbTJMXqOL._AC_UL320_.jpg',
    badge: 'Combo',
    badgeColor: '#EF4444',
    scores: { Equilibrio: 86, Alcance: 84, Comodidad: 86, Precio: 92 },
    stores: [{ name: 'Amazon', url: AMZ('B09DGR86ZY'), price: '59,75€' }],
    slug: 'abu-garcia-cardinal-x-spin-213-m-10-30-g-combo-caa-y-carrete',
  },
]

const content = `# Chollos de pesca para Navidad: semana 51 (15-21 dic 2026)

> Justo antes de Nochebuena dejamos siete chollos de pesca verificados hoy, 17 de diciembre de 2026, ordenados de menos a más precio. Tres llevan descuento real con tachado en Amazon: la caña Mitchell Adventure 2 (−5 %), el carrete Mitchell MX1 FS Freespool (−22 %, 39,99€ de precio recomendado) y el combo Abu Garcia Cardinal X (−30 %, 84,99€). Los otros cuatro van a precio de ficha porque la página no muestra precio anterior, y no vamos a inventarlo. Todo comprobado contra la página de Amazon: stock, precio y valoraciones.

## Tabla resumen

| # | Producto | Precio | Descuento | Tienda |
|---|----------|--------|-----------|--------|
| 1 | Rapala Down Deep Husky Jerk 10 cm — suspending para profundizar | 12,75€ | — | Amazon |
| 2 | Rapala Shadow Rap Shad 09 9 cm — jerkbait suspending | 16,90€ | — | Amazon |
| 3 | Mitchell Adventure 2 Tele Spinning 2,10 m — caña telescópica | 18,99€ | −5 % | Amazon |
| 4 | Rapala Magnum CD 11 cm 24 g — señuelo de curricán | 22,89€ | — | Amazon |
| 5 | Mitchell MX1 FS Freespool — carrete baitrunner | 31,09€ | −22 % | Amazon |
| 6 | Daiwa Crossfire LT — carrete spinning | 38,80€ | — | Amazon |
| 7 | Abu Garcia Cardinal X Spin 2,13 m 10-30 g — combo caña y carrete | 59,75€ | −30 % | Amazon |

<!-- PRODUCTS_DATA: ${JSON.stringify(products)} -->

## Los 7, uno a uno

### 1. Rapala Down Deep Husky Jerk 10 cm

<!--PRODUCT_IMG:1-->

Rapala Down Deep Husky Jerk 10 cm

**Pros:** 12,75€ a precio de ficha por un jerkbait suspending de Rapala pensado para trabajar cerca del fondo: su babero lo baja hasta la franja de 2,1-4,8 m y se queda suspendido en la pausa, justo cuando el lucio o la lubina lo miran de cerca. Cuerpo resistente, anzuelos VMC y colores probados en agua fría. 4,7★ con 33 valoraciones. Es el señuelo más barato de la lista. **Contras:** Pide tirón y pausa; no es un señuelo para recuperar lineal todo el rato. En roca y hierba engancha más que un flotante. Sin tachado: 12,75€ es el precio de la ficha.

### 2. Rapala Shadow Rap Shad 09 9 cm

<!--PRODUCT_IMG:2-->

Rapala Shadow Rap Shad 09 9 cm

**Pros:** 16,90€ por el Shadow Rap Shad 09, un jerkbait suspending de 9 cm y 12 g con cuerpo de pez pequeño, giros bruscos de un lado a otro y caída lenta en pausa. Es el formato que pide trucha grande, perca y lucio en río y embalse, y con 4,6★ y 199 valoraciones es de los mejor valorados de la lista. Anzuelos VMC de alambre fino. **Contras:** 12 g se maneja con equipos ligeros; con una caña dura se queda corto de lance. Los anzuelos finos piden cambiar el trenzado por fluorocarbono. Sin tachado: el precio es el de la ficha.

### 3. Mitchell Adventure 2 Tele Spinning 2,10 m

<!--PRODUCT_IMG:3-->

Mitchell Adventure 2 Tele Spinning 2,10 m

**Pros:** 18,99€ frente a 19,99€ (−5 %) por una caña telescópica de spinning de 2,10 m en compuesto de fibra de vidrio, con guías de acero inoxidable y solo 160 g. Es la opción más práctica para dejar en el maletero, iniciarse o pescar desde sitios con poco hueco, y a este precio es el regalo perfecto para un junior. 4,2★ con 320 valoraciones. **Contras:** El blank de vidrio es menos sensible que un carbono y la telescópica no transmite igual que una de dos piezas. Es una caña de inicio, no para peleas con peces grandes. El tachado es real: precio recomendado 19,99€.

### 4. Rapala Magnum CD 11 cm 24 g

<!--PRODUCT_IMG:4-->

Rapala Magnum CD 11 cm 24 g

**Pros:** 22,89€ por el Magnum CD de 11 cm y 24 g, el señuelo de curricán de Rapala con cuerpo de madera de abachi y babero grande para bajar a buena profundidad. Pensado para atún, bonito y depredadores de mar desde embarcación, también funciona a lance en agua salada. 4,5★ con 228 valoraciones. **Contras:** 24 g y un babero tan grande piden caña y carrete de acciones medias o altas; no es un señuelo para spinning ligero. Es una unidad; en curricán conviene llevar varios colores. Sin tachado: el precio es el de la ficha.

### 5. Mitchell MX1 FS Freespool

<!--PRODUCT_IMG:5-->

Mitchell MX1 FS Freespool

**Pros:** 31,09€ frente a 39,99€ (−22 %) por un carrete spinning con sistema freespool/baitrunner de Mitchell, relación 5.1:1 y 465 g: el carrete pensado para carpa, pesca de fondo y cebos vivos, con arrastre delantero multidisco y cuerpo de grafito reforzado. Es el regalo útil para quien pesca con cebo y línea madre: la marcha libre te deja cebar sin abrir el pick-up. 4,2★ con 779 valoraciones. **Contras:** 465 g pesa más que un spinning ligero y el freespool añade una palanca que hay que acostumbrarse a cerrar antes de clavar. No es un carrete para lances largos y continuos. El tachado es real: precio recomendado 39,99€.

### 6. Daiwa Crossfire LT

<!--PRODUCT_IMG:6-->

Daiwa Crossfire LT

**Pros:** 38,80€ a precio de ficha por un carrete spinning Daiwa de la gama Crossfire LT, con diseño AIRDRIVE, engranaje Digigear y bobina LC-ABS para lances más suaves y regulares. Cuerpo de metal, manivela de acero inoxidable, 249 g y relación 5.3:1: cubre desde la lubina en costa hasta el black bass en agua dulce. 4,4★ con 336 valoraciones. **Contras:** No incluye tachado hoy, así que el precio es el de la ficha. La gama LT prioriza ligereza; para peces muy grandes tira de una talla superior. Sin tachado: el precio es el de la ficha.

### 7. Abu Garcia Cardinal X Spin 2,13 m 10-30 g

<!--PRODUCT_IMG:7-->

Abu Garcia Cardinal X Spin 2,13 m 10-30 g

**Pros:** 59,75€ frente a 84,99€ (−30 %) por un combo completo de caña y carrete de spinning: caña de 2,13 m en carbono 24T con acción moderada-rápida, mango de EVA y dos tramos, y carrete con cuerpo de grafito, 3+1 rodamientos y bobina de aluminio. Es el equipo listo para empezar con señuelos de 10-30 g en río, embalse y costa ligera sin comprar pieza a pieza. 3,9★ con 216 valoraciones. **Contras:** La valoración es buena pero no excelente; es un equipo de entrada y el carrete no tiene la suavidad de un gama media. Comprueba que 10-30 g encaja con los señuelos que usas: para lubina con señuelos grandes se queda justo. El tachado es real: precio recomendado 84,99€.

## Por presupuesto

**Menos de 20€:** el Husky Jerk Deep (12,75€) para pescar cerca del fondo y en agua fría; el Shadow Rap Shad (16,90€) si busca lucio o trucha; y la Adventure 2 (18,99€) para un junior o como caña de reserva que cabe en cualquier sitio.

**Entre 20 y 40€:** el Magnum CD (22,89€) si pesca desde embarcación; el MX1 FS (31,09€, −22 % real) si pesca con cebo o carpa; y el Crossfire LT (38,80€) para spinning versátil.

**Cerca de 60€:** el combo Cardinal X (59,75€, −30 % real) es el regalo completo: caña y carrete listos para empezar.

**Si solo compras uno:** el MX1 FS (31,09€) es el que más se nota en el ahorro con un descuento real del 22 %; si el regalo es para alguien que empieza, el combo Cardinal X (59,75€) resuelve caña y carrete de una vez.

## FAQ

### ¿Los descuentos son reales?

Sí. Hoy, 17 de diciembre de 2026, tres de los siete llevan tachado real en Amazon: Mitchell Adventure 2 (18,99€ frente a 19,99€, −5 %), Mitchell MX1 FS Freespool (31,09€ frente a 39,99€, −22 %) y Abu Garcia Cardinal X combo (59,75€ frente a 84,99€, −30 %). Los otros cuatro van a precio de ficha. Si en tu visita aparece otro precio, ha cambiado después de la verificación.

### ¿Cuál es el mejor regalo por menos de 20€?

El Rapala Shadow Rap Shad 09 (16,90€) si pesca al lucio o la trucha, el Down Deep Husky Jerk (12,75€) si busca peces cerca del fondo y la Mitchell Adventure 2 (18,99€) para alguien que empieza o necesita una caña de repuesto que quepa en cualquier sitio.

### ¿Qué regalo para alguien que empieza en spinning?

El combo Abu Garcia Cardinal X (59,75€, −30 %) es el más completo: caña de 2,13 m y carrete con 3+1 rodamientos, listo para señuelos de 10-30 g. Si quieres gastar menos, el Daiwa Crossfire LT (38,80€) con la Adventure 2 (18,99€) suma un equipo decente por algo menos de 60€.

### ¿Y si pesca con cebo o desde embarcación?

El Mitchell MX1 FS Freespool (31,09€, −22 %) es el carrete para cebo y carpa, y el Rapala Magnum CD (22,89€) el señuelo de curricán para mar.

### ¿Los precios pueden cambiar?

Sí. Están verificados el 17 de diciembre de 2026 contra la página de cada producto. Si algo se mueve, la ficha de PesCatch y el enlace de Amazon muestran el precio actualizado.

### ¿Por qué hay fichas sin descuento?

Porque Amazon no muestra un precio anterior en esas fichas. Inventar un porcentaje sería engañar al lector: el enlace y la ficha de PesCatch llevan siempre al precio vigente.`

async function main() {
  const existing = await getPostBySlug(SLUG, true)
  if (existing) {
    console.log(`Ya existe: ${existing.id} | ${existing.status} | hidden=${existing.hidden}`)
    return
  }

  const post = await createPost({
    title: 'Chollos de pesca para Navidad: semana 51 (15-21 dic 2026)',
    slug: SLUG,
    excerpt: 'Siete chollos de pesca verificados el 17 de diciembre: tres con descuento real (hasta −30 %) y cuatro a precio de ficha. Desde 12,75€.',
    content,
    featuredImage: products[0].image,
    author: 'PesCatch',
    category: 'Guias',
    tags: ['chollos', 'ofertas', 'navidad', 'semana', 'señuelos', 'cañas', 'carretes', 'rapala', 'mitchell', 'daiwa', 'abu-garcia'],
    relatedAsins: ['B000677JP6', 'B01CSFSK9M', 'B09TTPL7TT', 'B0000AXMII', 'B09DGQ5G2R', 'B0FNQ1FX1M', 'B09DGR86ZY'],
    publishedAt: '2026-12-17T09:00:00.000Z',
    status: 'draft',
    metaTitle: 'Chollos de pesca: 7 ofertas desde 12,75€ (semana 51)',
    metaDescription: 'Siete chollos de pesca verificados el 17 de diciembre: combo Abu Garcia −30 %, carrete Mitchell −22 % y Rapala desde 12,75€ en Amazon.',
    focusKeyword: 'chollos de pesca',
  })

  console.log(`Creado: ${post.id} | ${post.status} | hidden=${post.hidden} | ${post.content.length} chars`)
}

main().catch((e) => { console.error(e); process.exit(1) })
