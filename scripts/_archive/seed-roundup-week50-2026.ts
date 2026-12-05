// PROPÓSITO: crear el roundup de la semana 50 (regalos, 8 fichas verificadas) en borrador para publicar el 10-dic.
// FECHA: 2026-12-05
// Uso: npx tsx scripts/_archive/seed-roundup-week50-2026.ts
import 'dotenv/config'
import { createPost, getPostBySlug } from '../../src/data/blog-queries'

const SLUG = 'chollos-pesca-semana-50-2026'

const AMZ = (asin: string) => `https://www.amazon.es/dp/${asin}?th=1&psc=1&tag=pescatch-21`

const products = [
  {
    title: 'Savage Gear Sandeel V2',
    rating: 4.3,
    image: 'https://m.media-amazon.com/images/I/71BZtca6txL._AC_UL320_.jpg',
    badge: 'Luciero',
    badgeColor: '#3B82F6',
    scores: { Realismo: 90, Acción: 88, Precio: 96, Resistencia: 74 },
    stores: [{ name: 'Amazon', url: AMZ('B097LN6TZQ'), price: '9,56€' }],
    slug: 'savage-gear-sandeel-v2---imitacin-sper-realista-de-lanzn-con-accin-de-patada-viv',
  },
  {
    title: 'Rapala Jointed 9 cm',
    rating: 4.6,
    image: 'https://m.media-amazon.com/images/I/6113Wp9xqAL._AC_UL320_.jpg',
    badge: 'Clásico',
    badgeColor: '#22C55E',
    scores: { Natación: 92, Frío: 90, Versatilidad: 86, Precio: 88 },
    stores: [{ name: 'Amazon', url: AMZ('B001NXD07I'), price: '15,38€' }],
    slug: 'rapala---seuelo-de-pesca-artificial-spinning-jointed-seuelo-de-simulacin-para-ag',
  },
  {
    title: 'Rapala X-Rap Saltwater 10 cm',
    rating: 4.4,
    image: 'https://m.media-amazon.com/images/I/515UTRi1iwL._AC_UL320_.jpg',
    badge: '−18%',
    badgeColor: '#F59E0B',
    scores: { Lance: 92, Acabado: 90, Sal: 88, Precio: 84 },
    stores: [{ name: 'Amazon', url: AMZ('B01JK7PS6E'), price: '18,75€' }],
    slug: 'rapala-x-rap-saltwater---seuelo-unisex-adulto',
  },
  {
    title: 'Rapala Kit Countdown CD05',
    rating: 4.4,
    image: 'https://m.media-amazon.com/images/I/71BECftUCZL._AC_UL320_.jpg',
    badge: '−28%',
    badgeColor: '#F59E0B',
    scores: { Hundimiento: 90, Precio: 96, Versatilidad: 80, Tamaño: 72 },
    stores: [{ name: 'Amazon', url: AMZ('B085635MN1'), price: '19,92€' }],
    slug: 'rapala-kit-countdown-cd05-artistic-seuelo-de-pesca-5cm5g',
  },
  {
    title: 'Rapala Kit Trucha 3,5 cm',
    rating: 4.5,
    image: 'https://m.media-amazon.com/images/I/61h8UUQuTkL._AC_UL320_.jpg',
    badge: '−21%',
    badgeColor: '#F59E0B',
    scores: { Trucha: 94, Acabado: 88, Precio: 90, Tamaño: 70 },
    stores: [{ name: 'Amazon', url: AMZ('B004VML156'), price: '24,24€' }],
    slug: 'rapala-kit-trucha-35-cm',
  },
  {
    title: 'Abu Garcia Tormentor2 Travel',
    rating: 4.2,
    image: 'https://m.media-amazon.com/images/I/61plDSzq6HL._AC_UL320_.jpg',
    badge: 'Viaje',
    badgeColor: '#8B5CF6',
    scores: { Transporte: 96, Sensibilidad: 82, Versatilidad: 84, Precio: 86 },
    stores: [{ name: 'Amazon', url: AMZ('B0DLG58LBY'), price: '44,99€' }],
    slug: 'abu-garcia-tormentor2-travel-girar',
  },
  {
    title: 'Penn Wrath II caña de barco',
    rating: 4.5,
    image: 'https://m.media-amazon.com/images/I/51QLnFtUZrL._AC_UL320_.jpg',
    badge: 'Barco',
    badgeColor: '#3B82F6',
    scores: { Potencia: 90, Sensibilidad: 84, Mar: 92, Precio: 86 },
    stores: [{ name: 'Amazon', url: AMZ('B0CDLWP36J'), price: '49,99€' }],
    slug: 'penn-wrath-ii---caa-de-pescar-para-barco-gran-relacin-calidad-precio-que-cubre-t',
  },
  {
    title: 'PENN Squall II Level Wind 50',
    rating: 4.4,
    image: 'https://m.media-amazon.com/images/I/71BphtSoEeL._AC_UL320_.jpg',
    badge: 'Capricho',
    badgeColor: '#EF4444',
    scores: { Arrastre: 94, Robustez: 92, Mar: 94, Precio: 70 },
    stores: [{ name: 'Amazon', url: AMZ('B096G8S1ZD'), price: '189,99€' }],
    slug: 'penn-squall-ii-level-wind-carrete-de-pesca-convencional',
  },
]

const content = `# Chollos de pesca para regalar: semana 50 (8-14 dic 2026)

> Quedan dos semanas para Nochebuena y esta semana toca cerrar los regalos. Hemos verificado ocho fichas de pesca que se usan de verdad, ordenadas de menos a más presupuesto: cuatro por debajo de 20€, tres entre 20 y 50€ y un carrete de embarcación para quien quiera un regalo serio. Tres llevan descuento real hoy, 5 de diciembre; las otras cinco van a precio de ficha porque no hay tachado y no vamos a inventarlo. Todo comprobado contra la página de Amazon.

## Tabla resumen

| # | Producto | Precio | Descuento | Tienda |
|---|----------|--------|-----------|--------|
| 1 | Savage Gear Sandeel V2 — imitación de lanzón | 9,56€ | — | Amazon |
| 2 | Rapala Jointed 9 cm — articulado de balsa | 15,38€ | — | Amazon |
| 3 | Rapala X-Rap Saltwater 10 cm — slashbait suspending | 18,75€ | −18% | Amazon |
| 4 | Rapala Kit Countdown CD05 5 cm — sinking | 19,92€ | −28% | Amazon |
| 5 | Rapala Kit Trucha 3,5 cm | 24,24€ | −21% | Amazon |
| 6 | Abu Garcia Tormentor2 Travel — caña de viaje | 44,99€ | — | Amazon |
| 7 | Penn Wrath II — caña de barco | 49,99€ | — | Amazon |
| 8 | PENN Squall II Level Wind 50 — carrete convencional | 189,99€ | — | Amazon |

<!-- PRODUCTS_DATA: ${JSON.stringify(products)} -->

## Los 8, uno a uno

### 1. Savage Gear Sandeel V2

<!--PRODUCT_IMG:1-->

Savage Gear Sandeel V2

**Pros:** 9,56€ a precio de ficha por una imitación de lanzón de 20 g con cabeza plomada y acción de patada en la caída y en la recogida. Vale para lubina, lucio y lucioperca, en mar y en agua dulce, y es de los señuelos que siguen funcionando cuando el pez está bajo y el agua fría. 4,3★ con 208 valoraciones. A menos de 10€ es el relleno perfecto para una caja de regalo. **Contras:** Es una unidad, no un pack. El vinilo se rasga con los dientes del lucio y hay que cambiarlo cada temporada. Sin tachado: el precio es el de la ficha.

### 2. Rapala Jointed 9 cm

<!--PRODUCT_IMG:2-->

Rapala Jointed 9 cm

**Pros:** 15,38€ por el Jointed J09S, el clásico articulado de balsa de 9 cm y 7 g que flota y nada entre 0,9 y 1,2 m. La articulación le da una acción de arriba abajo que los depredadores leen como un pez herido, y la balsa trabaja especialmente bien en agua fría. 4,6★ con 307 valoraciones: es el regalo que cualquier pescador reconoce. **Contras:** 9 cm se queda corto para lucios grandes; para eso mejor el X-Rap o un señuelo de 12-13 cm. La balsa se marca con los golpes y no perdona el maltrato.

### 3. Rapala X-Rap Saltwater 10 cm

<!--PRODUCT_IMG:3-->

Rapala X-Rap Saltwater 10 cm

**Pros:** 18,75€ frente a 22,87€ (−18%) por el X-Rap Saltwater de 10 cm y 13 g, un slashbait suspending con anzuelos VMC Perma Steel, ojos holográficos 3D y mecanismo interno de lanzamiento largo. Es el señuelo para lubina, palometón y barracuda cuando hay viento y el pez está receloso. 4,4★ con 169 valoraciones. **Contras:** Es el Rapala más caro de la lista incluso con descuento. Si pescas en roca, los triples se cambian por unos más fuertes.

### 4. Rapala Kit Countdown CD05

<!--PRODUCT_IMG:4-->

Rapala Kit Countdown CD05

**Pros:** 19,92€ frente a 27,75€ (−28%) por el Countdown CD05, un sinking de 5 cm y 5 g que hunde a ritmo controlado y permite contar la caída para pescar a la profundidad que quieras. Balsa, acabado artístico y anzuelos VMC. Para trucha, perca y lubina en agua clara. 4,4★ con 285 valoraciones. **Contras:** 5 cm es pequeño: no es un señuelo para lucios grandes. Al hundir se engancha más en roca y vegetación que un flotante.

### 5. Rapala Kit Trucha 3,5 cm

<!--PRODUCT_IMG:5-->

Rapala Kit Trucha 3,5 cm

**Pros:** 24,24€ frente a 30,55€ (−21%) por un kit de señuelos de 3,5 cm afinados a mano y probados en tanque, con patrones naturales pensados para trucha. Para río, embalse y arroyo, con caña ligera. 4,5★ con 165 valoraciones. **Contras:** Los anzuelos son pequeños y delicados; no es un kit para lucio ni para pelear en mar. Si el regalo es para alguien que solo pesca a mosca, no es su señuelo.

### 6. Abu Garcia Tormentor2 Travel

<!--PRODUCT_IMG:6-->

Abu Garcia Tormentor2 Travel

**Pros:** 44,99€ por una caña de viaje de 3-4 tramos en carbono 24T que se recoge en 68,5 cm, con punta sensible y acciones versátiles para spinning. Es la caña que se mete en la maleta sin pagar sobrepeso y sirve para río, embalse y costa ligera. 4,2★ con 184 valoraciones. **Contras:** Una caña de tramos no tiene la sensibilidad de una de dos piezas, y las uniones piden cuidado. Sin tachado: el precio es el de la ficha.

### 7. Penn Wrath II caña de barco

<!--PRODUCT_IMG:7-->

Penn Wrath II caña de barco

**Pros:** 49,99€ por una caña de barco con blank potente y punta sensible, pensada para pescar desde embarcación y cubrir desde lubina hasta fletán. Detecta picadas finas y aguanta peces duros. 4,5★ con 61 valoraciones. **Contras:** Es solo la caña, sin carrete. Antes de comprarla, comprueba la talla y la acción con el carrete que vaya a montar. Quedaban 3 unidades al verificar.

### 8. PENN Squall II Level Wind 50

<!--PRODUCT_IMG:8-->

PENN Squall II Level Wind 50

**Pros:** 189,99€ por un carrete convencional de talla 50 con guía de línea level wind, engranaje principal de bronce marino, piñón de acero inoxidable, 3+1 rodamientos blindados y arandelas de arrastre HT-100 de fibra de carbono. Es el carrete de embarcación para curricán y fondo, y el regalo que dura años si el pescador es de barco. 4,4★ con 346 valoraciones. **Contras:** Es un carrete convencional, no vale para spinning. La talla 50 es grande y pide caña y línea a juego. Sin tachado, y es el más caro de la lista.

## Regalos por presupuesto

**Menos de 20€:** el Sandeel V2 (9,56€) si pesca lubina o lucio; el Jointed (15,38€) es el clásico que no falla; el X-Rap Saltwater (18,75€) si es de mar; y el Countdown CD05 (19,92€) si pesca trucha.

**Entre 20 y 50€:** el Kit Trucha (24,24€) para río y embalse; la Tormentor2 Travel (44,99€) para quien viaja; y la Wrath II (49,99€) para pescar desde barco.

**Más de 100€:** el Squall II Level Wind 50 (189,99€), el regalo de los que duran años.

**Si solo compras uno:** el Jointed (15,38€) es el más seguro. Si quieres que el regalo se sienta completo y el presupuesto llega, el Squall II (189,99€) es el que no se olvida.

## FAQ

### ¿Los descuentos son reales?

Sí. Tres de los ocho llevan tachado real hoy, 5 de diciembre de 2026: Countdown (27,75€ a 19,92€, −28%), Kit Trucha (30,55€ a 24,24€, −21%) y X-Rap Saltwater (22,87€ a 18,75€, −18%). Los otros cinco se publican a precio de ficha, sin porcentaje inventado.

### ¿Cuál es el mejor regalo por menos de 20€?

El Rapala Jointed (15,38€) es el clásico que reconoce cualquier pescador y sirve en agua dulce y salada. Si el regalo es para un luciero, el Sandeel V2 (9,56€) es el más barato y el X-Rap (18,75€) el más técnico. Para trucha, el Countdown CD05 (19,92€).

### ¿Qué regalar a un pescador de lucio?

El Sandeel V2 (9,56€) y el Jointed (15,38€) cubren agua fría y pez bajo. Si quiere algo más técnico, el X-Rap Saltwater (18,75€). Para barco, la Wrath II (49,99€) con el Squall II (189,99€) es el equipo completo.

### ¿Y si quiero un regalo más serio?

El PENN Squall II Level Wind 50 (189,99€) es el carrete de embarcación con engranaje de bronce y arrastre HT-100. Si el presupuesto es menor, la Tormentor2 Travel (44,99€) o la Wrath II (49,99€) son dos cañas que se usan todo el año.

### ¿Los precios pueden cambiar?

Sí. Están verificados el 5 de diciembre de 2026 contra la página de cada producto. Si algo se mueve, la ficha de PesCatch y el enlace de Amazon muestran el precio actualizado.

### ¿Por qué hay fichas sin descuento?

Porque Amazon no muestra un precio anterior en esas fichas. Inventar un porcentaje sería engañar al lector: el enlace y la ficha de PesCatch llevan siempre al precio vigente.`

async function main() {
  const existing = await getPostBySlug(SLUG, true)
  if (existing) {
    console.log(`Ya existe: ${existing.id} | ${existing.status} | hidden=${existing.hidden}`)
    return
  }

  const post = await createPost({
    title: 'Chollos de pesca para regalar: semana 50 (8-14 dic 2026)',
    slug: SLUG,
    excerpt: 'Ocho regalos de pesca verificados el 5 de diciembre: tres con descuento real (hasta −28%) y cinco a precio de ficha. Desde 9,56€ y un capricho de 189,99€.',
    content,
    featuredImage: products[0].image,
    author: 'PesCatch',
    category: 'Guias',
    tags: ['chollos', 'ofertas', 'navidad', 'regalos', 'semana', 'señuelos', 'cañas', 'carretes', 'rapala', 'savage-gear', 'abu-garcia', 'penn'],
    relatedAsins: ['B097LN6TZQ', 'B001NXD07I', 'B01JK7PS6E', 'B085635MN1', 'B004VML156', 'B0DLG58LBY', 'B0CDLWP36J', 'B096G8S1ZD'],
    publishedAt: '2026-12-10T09:00:00.000Z',
    status: 'draft',
    metaTitle: 'Regalos de pesca: 8 chollos desde 9,56€ (semana 50)',
    metaDescription: 'Ocho regalos de pesca verificados: tres con descuento real (hasta −28%) y cinco a precio de ficha. Desde 9,56€ y un capricho de 189,99€.',
    focusKeyword: 'chollos de pesca',
  })

  console.log(`Creado: ${post.id} | ${post.status} | hidden=${post.hidden} | ${post.content.length} chars`)
}

main().catch((e) => { console.error(e); process.exit(1) })
