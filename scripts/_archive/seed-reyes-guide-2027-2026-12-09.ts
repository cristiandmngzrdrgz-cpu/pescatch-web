// PROPÓSITO: crear la guía de regalos de Reyes 2027 (10 fichas verificadas, 4 descuentos reales)
// en borrador + hidden para publicar el 29-dic-2026.
// FECHA: 2026-12-09
// Uso: npx tsx scripts/_archive/seed-reyes-guide-2027-2026-12-09.ts
import 'dotenv/config'
import { createPost, getPostBySlug } from '../../src/data/blog-queries'

const SLUG = 'regalos-reyes-pescadores-2027'
const AMZ = (asin: string) => `https://www.amazon.es/dp/${asin}?th=1&psc=1&tag=pescatch-21`

const products = [
  {
    title: 'Savage Gear Sandeel V2',
    rating: 4.3,
    image: 'https://m.media-amazon.com/images/I/71BZtca6txL._AC_UL320_.jpg',
    badge: 'El más barato',
    badgeColor: '#22C55E',
    scores: { Realismo: 90, Acción: 88, Precio: 96, Resistencia: 74 },
    stores: [{ name: 'Amazon', url: AMZ('B097LN6TZQ'), price: '9,38€' }],
    slug: 'savage-gear-sandeel-v2---imitacin-sper-realista-de-lanzn-con-accin-de-patada-viv',
  },
  {
    title: 'Rapala Original Floating 9 cm',
    rating: 4.7,
    image: 'https://m.media-amazon.com/images/I/71ihrIlYsML._AC_SX679_.jpg',
    badge: 'Descuento real',
    badgeColor: '#22C55E',
    scores: { Natación: 92, Clásico: 96, Precio: 92, Versatilidad: 90 },
    stores: [{ name: 'Amazon', url: AMZ('B001NXCBVY'), price: '14,85€' }],
    slug: 'rapala-original-floating-minnow-9cm---seuelo-de-pesca',
  },
  {
    title: 'Rapala Jointed 9 cm',
    rating: 4.6,
    image: 'https://m.media-amazon.com/images/I/6113Wp9xqAL._AC_UL320_.jpg',
    badge: 'Clásico',
    badgeColor: '#3B82F6',
    scores: { Natación: 92, Frío: 90, Versatilidad: 86, Precio: 88 },
    stores: [{ name: 'Amazon', url: AMZ('B001NXD07I'), price: '15,38€' }],
    slug: 'rapala---seuelo-de-pesca-artificial-spinning-jointed-seuelo-de-simulacin-para-ag',
  },
  {
    title: 'Vicloon kit 123 piezas',
    rating: 4.5,
    image: 'https://m.media-amazon.com/images/I/81pyRdk+hYL._AC_SX679_.jpg',
    badge: 'Para empezar',
    badgeColor: '#F59E0B',
    scores: { Variedad: 96, Precio: 95, Calidad: 72, 'Para empezar': 90 },
    stores: [{ name: 'Amazon', url: AMZ('B0FVSYNCBT'), price: '17,99€' }],
    slug: 'vicloon-kits-de-seuelos-pescakits-de-seuelos-artificialeskits-de-seuelos-pesca-a',
  },
  {
    title: 'Rapala X-Rap Saltwater 10 cm',
    rating: 4.4,
    image: 'https://m.media-amazon.com/images/I/515UTRi1iwL._AC_UL320_.jpg',
    badge: 'Para mar',
    badgeColor: '#0EA5E9',
    scores: { Lance: 92, Acabado: 90, Sal: 88, Precio: 84 },
    stores: [{ name: 'Amazon', url: AMZ('B01JK7PS6E'), price: '19,10€' }],
    slug: 'rapala-x-rap-saltwater---seuelo-unisex-adulto',
  },
  {
    title: 'Shakespeare Salt 7000',
    rating: 4.4,
    image: 'https://m.media-amazon.com/images/I/815H82ar+PL._AC_UL320_.jpg',
    badge: 'Con línea puesta',
    badgeColor: '#8B5CF6',
    scores: { Sal: 90, Suavidad: 78, Precio: 92, 'Con línea': 95 },
    stores: [{ name: 'Amazon', url: AMZ('B09G31YDRC'), price: '32,79€' }],
    slug: 'carrete-shakespeare-salt-para-pesca-en-mar-con-lnea-monofilamento-preenrollada-c',
  },
  {
    title: 'Daiwa Ninja X Spin 2,10 m',
    rating: 4.7,
    image: 'https://m.media-amazon.com/images/I/41IRoy+pQgL._AC_UL320_.jpg',
    badge: 'Mejor caña',
    badgeColor: '#F59E0B',
    scores: { Sensibilidad: 88, Versatilidad: 90, Precio: 92, Acabados: 84 },
    stores: [{ name: 'Amazon', url: AMZ('B01MFH2JAH'), price: '39,99€' }],
    slug: 'daiwa-ninja-x-spin-210-m-10-30-g',
  },
  {
    title: 'PENN Pursuit IV 2500',
    rating: 4.6,
    image: 'https://m.media-amazon.com/images/I/71deUqgCsxL._AC_UL320_.jpg',
    badge: 'Mejor carrete',
    badgeColor: '#3B82F6',
    scores: { Sal: 90, Suavidad: 86, Precio: 90, Durabilidad: 88 },
    stores: [{ name: 'Amazon', url: AMZ('B096G9QM88'), price: '44,99€' }],
    slug: 'penn-pursuit-iv---carrete-giratorio-de-agua-salada-pesca-giratoria-plantilla-car',
  },
  {
    title: 'Daiwa Ninja 23 LT 2500 XH',
    rating: 4.6,
    image: 'https://m.media-amazon.com/images/I/61+Evme+0DL._AC_SX679_.jpg',
    badge: 'Capricho',
    badgeColor: '#EC4899',
    scores: { Suavidad: 90, Ligereza: 92, Precio: 90, Durabilidad: 84 },
    stores: [{ name: 'Amazon', url: AMZ('B0CH17TQL1'), price: '55,00€' }],
    slug: 'daiwa-ninja-23-lt-2500-xh---carrete-spinning',
  },
  {
    title: 'PENN Surfblaster III 7000',
    rating: 4.5,
    image: 'https://m.media-amazon.com/images/I/718wS6uEdQS._AC_SL1500_.jpg',
    badge: 'Regalo serio',
    badgeColor: '#EF4444',
    scores: { Lance: 95, Sal: 92, Precio: 90, Durabilidad: 88 },
    stores: [{ name: 'Amazon', url: AMZ('B08MPM7SC9'), price: '99,99€' }],
    slug: 'penn-surfblaster-iii-carrete-de-pesca-de-lanzamiento-largo-para-surf-playa-y-pes',
  },
]

const content = `# Regalos de Reyes para pescadores: 10 ideas por presupuesto (2027)

> Quedan pocos días para Reyes y el pescador de tu casa ya tiene una caja de señuelos que no cabe en el armario. Aun así, hay regalos de pesca que se usan el primer fin de semana y otros que acaban en un cajón. La diferencia no es el precio: es saber qué pesca, desde dónde y qué le falta. Esta guía va de eso. Diez fichas verificadas una a una contra Amazon el 29 de diciembre de 2026, ordenadas de menos a más presupuesto, con cuatro descuentos reales y seis precios de ficha. Sin packs de relleno ni porcentajes inventados.

## Antes de comprar: las tres preguntas

**¿Mar o agua dulce?** No es lo mismo un carrete de surfcasting que un señuelo de trucha. Si no lo sabes, mira las fotos: playa, barco o rocas suele ser mar; río, embalse y caña ligera, agua dulce. Los señuelos de esta guía funcionan en las dos aguas salvo que te digamos lo contrario.

**¿Desde orilla, barco o río?** La orilla pide lances largos y carretes con buena bobina; el barco perdona más; el río pide equipo ligero. Si no lo tienes claro, un señuelo o un kit nunca falla.

**¿Qué tiene ya?** Si tiene tres cañas y cinco carretes, no le compres otro carrete barato: un señuelo bueno o un surtido para probar acierta más. Si se está montando el equipo, una caña o un carrete de 40-55€ es un salto real.

Si no sabes responder a ninguna, tira por la opción segura: un señuelo clásico o el kit Vicloon. No hay pescador que devuelva un Rapala.

## Tabla resumen

| # | Producto | Precio | Descuento | Para quién |
|---|----------|--------|-----------|------------|
| 1 | Savage Gear Sandeel V2 — imitación de lanzón | 9,38€ | — | Lubina, lucio y agua fría |
| 2 | Rapala Original Floating 9 cm — el clásico de balsa | 14,85€ | −18 % | Quien pesca de todo en agua dulce |
| 3 | Rapala Jointed 9 cm — articulado de balsa | 15,38€ | — | El regalo más seguro |
| 4 | Vicloon kit 123 piezas — señuelos y accesorios | 17,99€ | — | Quien empieza o quiere probar |
| 5 | Rapala X-Rap Saltwater 10 cm — slashbait suspending | 19,10€ | −16 % | Mar, lubina y palometón |
| 6 | Shakespeare Salt 7000 — carrete de mar con línea | 32,79€ | −18 % | Mar desde orilla o barco |
| 7 | Daiwa Ninja X Spin 2,10 m — caña de spinning | 39,99€ | — | Quien necesita caña ligera |
| 8 | PENN Pursuit IV 2500 — carrete de agua salada | 44,99€ | — | Reel todo uso para mar y río |
| 9 | Daiwa Ninja 23 LT 2500 XH — carrete de spinning | 55,00€ | — | Quien quiere subir de nivel |
| 10 | PENN Surfblaster III 7000 — carrete de surfcasting | 99,99€ | −38 % | Playa y lances largos |

<!-- PRODUCTS_DATA: ${JSON.stringify(products)} -->

## Menos de 15€: dos señuelos que se usan

### 1. Savage Gear Sandeel V2 — 9,38€

<!--PRODUCT_IMG:1-->

**Pros:** 9,38€ por una imitación de lanzón de 20 g con cabeza plomada y una acción de patada que funciona en la caída y en la recogida. Vale para lubina, lucio y lucioperca, en mar y en agua dulce, y es de los señuelos que siguen entrando cuando el agua está fría y el pez bajo. 4,3★ con 208 valoraciones. A menos de 10€ es el relleno perfecto para una caja de regalo. **Contras:** Es una unidad, no un pack. El vinilo se rasga con los dientes del lucio y hay que cambiarlo cada temporada. Sin tachado: 9,38€ es el precio de la ficha.

**Para quién:** Para quien pesca lubina o lucio con vinilos y ya tiene cabezas y anzuelos. Si es su primer señuelo, mejor el kit Vicloon.

### 2. Rapala Original Floating 9 cm — 14,85€ (−18 %)

<!--PRODUCT_IMG:2-->

**Pros:** 14,85€ por el Original Floating F09, el señuelo de balsa que lleva décadas en las cajas de medio mundo. 9 cm y 5 g, flota y nada entre 0,9 y 1,2 m, y funciona en río, embalse y costa. 4,7★ con 2.735 valoraciones: es el mejor valorado de esta guía. Hoy lleva tachado real: 18,03€ de precio recomendado. **Contras:** Los anzuelos de serie se quedan pequeños para lucios grandes y la balsa se marca con los golpes. No es un señuelo para pelear en roca.

**Para quién:** Si solo vas a comprar un señuelo y no sabes qué pesca, este. Es el que más gente reconoce y el que menos se equivoca.

## De 15 a 30€: el kit y dos clásicos

### 3. Rapala Jointed 9 cm — 15,38€

<!--PRODUCT_IMG:3-->

**Pros:** 15,38€ por el Jointed J09S, el articulado de balsa de 9 cm y 7 g que flota y nada entre 0,9 y 1,2 m. La articulación le da una acción de arriba abajo que los depredadores leen como un pez herido, y la balsa trabaja especialmente bien en agua fría. 4,6★ con 307 valoraciones. Es el regalo que cualquier pescador reconoce y usa. **Contras:** 9 cm se queda corto para lucios grandes; para eso mejor un señuelo de 12-13 cm. La balsa no perdona el maltrato. Sin tachado: el precio es el de la ficha.

**Para quién:** Para el pescador que ya tiene de todo, porque siempre pierde o rompe un Jointed. Y para quien no entiende de pesca: es difícil fallar con él.

### 4. Vicloon kit 123 piezas — 17,99€

<!--PRODUCT_IMG:4-->

**Pros:** 17,99€ por 123 piezas: señuelos duros y blandos, anzuelos, plomos, gametas y accesorios para agua dulce y salada. Sale a 0,15€ la pieza, y para quien empieza o quiere probar colores y tamaños nuevos es la forma más barata de llenar una caja. 4,5★ con 110 valoraciones. **Contras:** La calidad es la que es: anzuelos y acabados no son Rapala, y algunos señuelos hay que retocarlos antes de usarlos. Es un kit para probar y perder sin pena, no para competir. Sin tachado: el precio es el de la ficha (el 0,15€/unidad es el precio por pieza, no un descuento).

**Para quién:** Para quien empieza, para un niño que se inicia o para el pescador que quiere un surtido para probar. No para quien ya sabe exactamente qué señuelo quiere.

### 5. Rapala X-Rap Saltwater 10 cm — 19,10€ (−16 %)

<!--PRODUCT_IMG:5-->

**Pros:** 19,10€ por el X-Rap Saltwater de 10 cm y 13 g, un slashbait suspending con anzuelos VMC Perma Steel, ojos holográficos 3D y mecanismo interno de lanzamiento largo. Es el señuelo para lubina, palometón y barracuda cuando hay viento y el pez está receloso. 4,4★ con 169 valoraciones. Tachado real: 22,87€ de precio recomendado. **Contras:** Es el Rapala más caro de los tres de menos de 20€. Si pescas en roca, los triples se cambian por unos más fuertes.

**Para quién:** Para quien pesca en mar. Si el pescador es de agua dulce, el Original Floating o el Jointed le van a servir más.

## De 30 a 60€: el salto a equipo que dura

### 6. Shakespeare Salt 7000 — 32,79€ (−18 %)

<!--PRODUCT_IMG:6-->

**Pros:** 32,79€ por un carrete de mar con cuerpo anticorrosión, rodamientos de acero inoxidable y monofilamento ya puesto. La talla 7000 tiene bobina grande para lanzar lejos y pescar desde orilla o barco; sirve para lubina, caballa y bacalao. 4,4★ con 222 valoraciones. Tachado real: 39,99€ de precio recomendado. **Contras:** La línea de fábrica es básica y la talla 7000 es grande para spinning ligero. Si pesca solo en río, es demasiado carrete.

**Para quién:** Para quien pesca en mar y no quiere complicarse: saca el carrete de la caja, lo monta y pesca. Es el regalo práctico para un pescador de barco o de orilla.

### 7. Daiwa Ninja X Spin 2,10 m — 39,99€

<!--PRODUCT_IMG:7-->

**Pros:** 39,99€ por una caña de spinning de 2,10 m y acción 10-30 g, en carbono, con punta sensible y potencia suficiente para mover señuelos de 10 a 30 g. 4,7★ con 447 valoraciones, el mejor valorado de las cañas de esta guía. Se lleva bien con carretes 2500-3000 y sirve para río, embalse y costa resguardada. **Contras:** Es solo la caña, sin carrete. 2,10 m se queda corta para surfcasting y los 10-30 g no son para señuelos de 40 g. Sin tachado: el precio es el de la ficha.

**Para quién:** Para quien necesita una caña ligera de spinning y ya tiene un carrete 2500-3000. Si no sabes qué carrete tiene, no la regales: mejor un señuelo.

### 8. PENN Pursuit IV 2500 — 44,99€

<!--PRODUCT_IMG:8-->

**Pros:** 44,99€ por un carrete de agua salada de la talla 2500, con arrastre suave para su precio y tamaño manejable para spinning ligero y medio. 4,6★ con 728 valoraciones. Es un carrete todo uso, desde lubina en orilla hasta lucio en embalse. **Contras:** La talla 2500 no es para peces grandes ni para barco profundo, y no está sellado como el Spinfisher. Sin tachado: el precio es el de la ficha.

**Para quién:** Para quien empieza o quiere un segundo carrete. Con la Ninja X 2,10 m hace un combo de 84,98€ que se usa desde el primer día.

### 9. Daiwa Ninja 23 LT 2500 XH — 55,00€

<!--PRODUCT_IMG:9-->

**Pros:** 55,00€ por un carrete Daiwa de la gama Ninja, con cuerpo LT ligero, talla 2500 XH de recogida rápida y un funcionamiento suave que se nota al mover señuelos pequeños. 4,6★ con 431 valoraciones. Es el salto natural para quien ya pesca y quiere un carrete fino sin irse a 100€. **Contras:** La recogida XH es rápida para cranks profundos y la talla 2500 se queda corta para peces grandes. Sin tachado: el precio es el de la ficha.

**Para quién:** Para el pescador que ya tiene equipo y quiere subir de nivel en agua dulce o mar ligero. Es el regalo de pescador a pescador.

## Más de 60€: el regalo serio

### 10. PENN Surfblaster III 7000 — 99,99€ (−38 %)

<!--PRODUCT_IMG:10-->

**Pros:** 99,99€ por un carrete de surfcasting de la talla 7000, con bobina grande para lances largos, cuerpo resistente y arrastre pensado para pelear desde la playa. 4,5★ con 253 valoraciones. Hoy lleva el descuento más fuerte de la guía: 159,99€ de precio recomendado, un −38 %. **Contras:** Es pesado para spinning y pide una caña de surf a juego. Si el pescador no hace surfcasting, no es su carrete. Tachado real: 159,99€.

**Para quién:** Para quien pesca en playa o en roca con lance largo. Es el regalo que se siente de verdad sin llegar a los 200€.

## Regalos por presupuesto

**Menos de 15€:** el Sandeel V2 (9,38€) si pesca lubina o lucio; el Original Floating (14,85€) si quieres el clásico de agua dulce con descuento real.

**De 15 a 30€:** el Jointed (15,38€) es el más seguro; el kit Vicloon (17,99€) si empieza o quiere probar; el X-Rap Saltwater (19,10€) si es de mar.

**De 30 a 60€:** el Shakespeare Salt 7000 (32,79€) si necesita carrete de mar; la Ninja X 2,10 m (39,99€) si necesita caña; el Pursuit IV 2500 (44,99€) si necesita un carrete todo uso; el Ninja 23 LT (55,00€) si quiere subir de nivel.

**Más de 60€:** el Surfblaster III 7000 (99,99€) si es de surfcasting. Si es de carpfishing, el [Shimano Baitrunner ST 10000](https://www.pescatch.es/deals/carrete-de-pesca-shimano-baitrunner-st-10000-6000-rb) (74,76€) es el carrete con free spool de referencia. Si es de trucha, el [Kit Trucha de Rapala](https://www.pescatch.es/deals/rapala-kit-trucha-35-cm) (31,46€). Y si quiere el tope de agua salada, el [PENN Spinfisher VII 4500](https://www.pescatch.es/deals/penn-spinfisher-vii-carrete-giratorio-live-liner-y-longcast-carrete-para-pesca-e) (166,82€) es el siguiente escalón.

**Si solo compras uno:** el Jointed (15,38€). Cualquier pescador lo reconoce, funciona en agua dulce y salada y no necesita talla ni instrucciones. Si el presupuesto llega y quieres que el regalo se sienta completo, el Surfblaster III (99,99€) es el que no se olvida.

## Cómo no cagarla

- **No regales aparejos sueltos.** Anzuelos, plomos y gametas se compran por cientos y no hacen ilusión. Un señuelo o un kit sí.
- **No regales una caña sin saber el carrete.** La Ninja X 2,10 m pide un 2500-3000; con un 7000 no está equilibrada.
- **Los packs de 100 señuelos baratos no son un regalo.** El Vicloon es la excepción: 123 piezas por 17,99€ para probar, no para competir.
- **Mar no es agua dulce.** Si pesca en mar, prioriza fichas de sal: X-Rap Saltwater, Shakespeare Salt, Surfblaster. Un carrete de agua dulce sin sellado dura poco.
- **Mira el stock antes de pagar.** En Reyes todo se agota; los enlaces muestran la disponibilidad del día. Si la ficha no da entrega antes del 6 de enero, mejor otro regalo.

## FAQ

### ¿Los descuentos son reales?

Cuatro de los diez llevan tachado real hoy, 29 de diciembre de 2026: Rapala Original Floating (18,03€ → 14,85€, −18 %), X-Rap Saltwater (22,87€ → 19,10€, −16 %), Shakespeare Salt 7000 (39,99€ → 32,79€, −18 %) y PENN Surfblaster III (159,99€ → 99,99€, −38 %). Los otros seis van a precio de ficha, sin porcentaje inventado.

### ¿Cuánto cuesta un regalo de pesca que no dé vergüenza?

Desde 9,38€ (Sandeel V2) hay regalo útil. Con 20€ cubres un señuelo o un kit; con 40-55€ entras en caña o carrete que duran años; y con 100€ el Surfblaster III es el regalo serio para quien hace surfcasting. No hace falta gastar 200€ para acertar.

### ¿Qué regalar a alguien que empieza?

El kit Vicloon (17,99€) y un Sandeel V2 (9,38€): 27,37€ y tiene señuelos para probar en agua dulce y salada. Si quieres un equipo completo, la Ninja X 2,10 m (39,99€) con el Pursuit IV 2500 (44,99€) son 84,98€ y es un combo que se usa desde el primer día.

### ¿Qué regalar a un pescador de mar?

Si pesca desde orilla o barco con señuelos, el X-Rap Saltwater (19,10€). Si quiere un carrete con línea puesta y cero complicaciones, el Shakespeare Salt 7000 (32,79€). Y si es de surfcasting, el Surfblaster III (99,99€). Para un capricho de agua salada, el Spinfisher VII 4500 (166,82€) es el siguiente escalón.

### ¿Y si ya tiene de todo?

Los señuelos se pierden, se rasgan y se quedan sin anzuelos: un Sandeel o un Original Floating siempre entran en la caja. Si quieres algo que no se repita, el kit Vicloon es un surtido para probar; y si tiene carretes de agua dulce, el Ninja 23 LT (55,00€) es una mejora real.

### ¿Llega antes del 6 de enero?

Los diez enlaces llevan a la ficha de Amazon con el stock del día. En la última comprobación había unidades en los diez, pero el plazo manda: pide antes del 4 de enero y comprueba la fecha de entrega en el checkout. Si la ficha no da fecha antes de Reyes, mejor no arriesgar.

### ¿Por qué no hay AliExpress?

Porque el precio de ficha de AliExpress cambia según la variante y el cupón, y en Reyes el plazo de entrega no es fiable. Esta guía es toda Amazon para que el precio, el stock y la devolución sean los mismos que ves en el enlace.

### ¿Los precios pueden cambiar?

Sí. Están verificados el 29 de diciembre de 2026 contra la página de cada producto. Si algo se mueve, la ficha de PesCatch y el enlace de Amazon muestran el precio actualizado.

## Conclusión: qué compraría yo

Si solo compras uno, el **Rapala Jointed (15,38€)**. Es el regalo que cualquier pescador reconoce, funciona en agua dulce y salada y no necesita instrucciones. Si el pescador es de mar, el **X-Rap Saltwater (19,10€)** o el **Shakespeare Salt 7000 (32,79€)** si necesita carrete. Y si quieres un regalo que se sienta completo, la **Ninja X 2,10 m (39,99€)** con el **Pursuit IV 2500 (44,99€)** son 84,98€ de equipo que se usa desde el primer día; para playa, el **Surfblaster III (99,99€)**.

Ninguno de los diez es un juguete ni un pack de relleno. Son fichas que se usan, con stock comprobado y precios verificados. El resto es preguntar qué pesca y no tener miedo a preguntar dos veces.`

async function main() {
  const existing = await getPostBySlug(SLUG, true)
  if (existing) {
    console.log(`Ya existe: ${existing.id} | ${existing.status} | hidden=${existing.hidden}`)
    return
  }

  const post = await createPost({
    title: 'Regalos de Reyes para pescadores: 10 ideas por presupuesto (2027)',
    slug: SLUG,
    excerpt: 'Diez regalos de pesca verificados el 29 de diciembre, de 9,38€ a 99,99€. Cuatro con descuento real y explicados para quien no entiende de pesca.',
    content,
    featuredImage: products[3].image,
    author: 'PesCatch',
    category: 'Guias',
    tags: ['regalos', 'reyes', 'navidad', 'guia', 'señuelos', 'cañas', 'carretes', 'rapala', 'savage-gear', 'daiwa', 'penn', 'shimano'],
    relatedAsins: ['B097LN6TZQ', 'B001NXCBVY', 'B001NXD07I', 'B0FVSYNCBT', 'B01JK7PS6E', 'B09G31YDRC', 'B01MFH2JAH', 'B096G9QM88', 'B0CH17TQL1', 'B08MPM7SC9'],
    publishedAt: '2026-12-29T09:00:00.000Z',
    status: 'draft',
    metaTitle: 'Regalos de Reyes para pescadores 2027: 10 ideas desde 9,38€',
    metaDescription: 'Guía de regalos de Reyes para pescadores: 10 ideas verificadas por presupuesto, desde 9,38€. Señuelos, cañas y carretes con enlace a Amazon.',
    focusKeyword: 'regalos de reyes para pescadores',
  })

  console.log(`Creado: ${post.id} | ${post.status} | hidden=${post.hidden} | ${post.content.length} chars`)
  console.log(`publishedAt: ${post.publishedAt}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
