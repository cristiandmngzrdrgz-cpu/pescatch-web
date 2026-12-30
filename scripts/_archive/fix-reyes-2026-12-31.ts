// PROPÓSITO: poner al día la guía "regalos-reyes-pescadores-2027" (publicada el 17-dic) con la verificación
// real del 31-dic-2026 contra Amazon (precio, tachado, valoraciones, stock y fecha de entrega):
//   - Precios/valoraciones/tachados del post (decía "cinco descuentos reales"; hoy solo Shakespeare Salt −38 %).
//   - Reordena las fichas por precio (Vicloon sube a 18,59 €) y recalcula los tramos.
//   - Añade "¿Qué llega antes del 6 de enero?": solo Sandeel V2, Original Floating y Jointed llegan el 5-ene;
//     el resto llega del 11 al 22 de enero (o el 5-8 ene en el Baitrunner).
//   - Parchea 13 deals en local + Turso (precio, original, dto, rating, reviewCount).
// Después: npx tsx scripts/publish-post.ts regalos-reyes-pescadores-2027 --apply
// FECHA: 2026-12-31
// Uso: npx tsx scripts/_archive/fix-reyes-2026-12-31.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient, type Client } from '@libsql/client'
import path from 'path'

const SLUG = 'regalos-reyes-pescadores-2027'
const APPLY = process.argv.includes('--apply')

type Fix = { asin: string; label: string; price?: number; original?: number; dto?: number; rating: number; reviews: number }

const FIXES: Fix[] = [
  { asin: 'B097LN6TZQ', label: 'Sandeel V2', price: 11.93, original: 11.93, dto: 0, rating: 4.3, reviews: 211 },
  { asin: 'B001NXCBVY', label: 'Original Floating', price: 14.24, original: 14.24, dto: 0, rating: 4.7, reviews: 2726 },
  { asin: 'B001NXD07I', label: 'Jointed', price: 16.79, original: 16.79, dto: 0, rating: 4.6, reviews: 307 },
  { asin: 'B077FJV1L7', label: 'X-Rap Saltwater', price: 17.42, original: 17.42, dto: 0, rating: 4.4, reviews: 96 },
  { asin: 'B0FVSYNCBT', label: 'Vicloon', price: 18.59, original: 18.59, dto: 0, rating: 4.5, reviews: 121 },
  { asin: 'B09G31YDRC', label: 'Shakespeare Salt', price: 24.83, original: 39.99, dto: 38, rating: 4.4, reviews: 236 },
  { asin: 'B01MFH2JAH', label: 'Ninja X Spin', price: 39.99, original: 39.99, dto: 0, rating: 4.7, reviews: 452 },
  { asin: 'B096G9QM88', label: 'Pursuit IV', price: 44.99, original: 44.99, dto: 0, rating: 4.6, reviews: 746 },
  { asin: 'B0CH17TQL1', label: 'Ninja 23 LT', price: 55, original: 55, dto: 0, rating: 4.6, reviews: 548 },
  { asin: 'B08MPM7SC9', label: 'Surfblaster III', price: 99.99, original: 99.99, dto: 0, rating: 4.5, reviews: 259 },
  { asin: 'B00KISCZ3Y', label: 'Baitrunner ST 10000', price: 89.92, original: 89.92, dto: 0, rating: 4.6, reviews: 723 },
  { asin: 'B004VML156', label: 'Kit Trucha', price: 32.17, original: 32.17, dto: 0, rating: 4.5, reviews: 167 },
  { asin: 'B0CDLWBPN4', label: 'Spinfisher VII 4500', price: 169.99, original: 169.99, dto: 0, rating: 4.5, reviews: 319 },
]

function localDb(): Client {
  return createClient({ url: 'file:///' + path.resolve('data', 'pescatch.db').replace(/\\/g, '/') })
}

function prodDb(): Client | null {
  const parsed = config({ path: '.env.vercel' }).parsed || {}
  const url = process.env.TURSO_DATABASE_URL || parsed.TURSO_DATABASE_URL
  const token = process.env.TURSO_AUTH_TOKEN || parsed.TURSO_AUTH_TOKEN
  if (!url) return null
  return createClient({ url, authToken: token })
}

const PRODUCTS = [
  { title: 'Savage Gear Sandeel V2', rating: 4.3, image: 'https://m.media-amazon.com/images/I/71BZtca6txL._AC_UL320_.jpg', badge: 'El más barato', badgeColor: '#22C55E', scores: { Realismo: 90, Acción: 88, Precio: 96, Resistencia: 74 }, stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B097LN6TZQ?th=1&psc=1&tag=pescatch-21', price: '11,93€' }], slug: 'savage-gear-sandeel-v2---imitacin-sper-realista-de-lanzn-con-accin-de-patada-viv' },
  { title: 'Rapala Original Floating 9 cm', rating: 4.7, image: 'https://m.media-amazon.com/images/I/71ihrIlYsML._AC_SX679_.jpg', badge: 'El clásico', badgeColor: '#22C55E', scores: { Natación: 92, Clásico: 96, Precio: 92, Versatilidad: 90 }, stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B001NXCBVY?th=1&psc=1&tag=pescatch-21', price: '14,24€' }], slug: 'rapala-original-floating-minnow-9cm---seuelo-de-pesca' },
  { title: 'Rapala Jointed 9 cm', rating: 4.6, image: 'https://m.media-amazon.com/images/I/6113Wp9xqAL._AC_UL320_.jpg', badge: 'Clásico', badgeColor: '#3B82F6', scores: { Natación: 92, Frío: 90, Versatilidad: 86, Precio: 88 }, stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B001NXD07I?th=1&psc=1&tag=pescatch-21', price: '16,79€' }], slug: 'rapala---seuelo-de-pesca-artificial-spinning-jointed-seuelo-de-simulacin-para-ag' },
  { title: 'Rapala X-Rap Saltwater 10 cm Baitfish', rating: 4.4, image: 'https://m.media-amazon.com/images/I/51cBulZrKoL._AC_SX522_.jpg', badge: 'Para mar', badgeColor: '#0EA5E9', scores: { Lance: 92, Acabado: 90, Sal: 88, Precio: 82 }, stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B077FJV1L7?th=1&psc=1&tag=pescatch-21', price: '17,42€' }], slug: 'rapala-x-rap-saltwater-10-cm-13-g-seuelo-suspending-baitfish' },
  { title: 'Vicloon kit 123 piezas', rating: 4.5, image: 'https://m.media-amazon.com/images/I/81pyRdk+hYL._AC_SX679_.jpg', badge: 'Para empezar', badgeColor: '#F59E0B', scores: { Variedad: 96, Precio: 82, Calidad: 72, 'Para empezar': 90 }, stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B0FVSYNCBT?th=1&psc=1&tag=pescatch-21', price: '18,59€' }], slug: 'vicloon-kits-de-seuelos-pescakits-de-seuelos-artificialeskits-de-seuelos-pesca-a' },
  { title: 'Shakespeare Salt 7000', rating: 4.4, image: 'https://m.media-amazon.com/images/I/815H82ar+PL._AC_UL320_.jpg', badge: 'Con línea puesta', badgeColor: '#8B5CF6', scores: { Sal: 90, Suavidad: 78, Precio: 92, 'Con línea': 95 }, stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B09G31YDRC?th=1&psc=1&tag=pescatch-21', price: '24,83€' }], slug: 'carrete-shakespeare-salt-para-pesca-en-mar-con-lnea-monofilamento-preenrollada-c' },
  { title: 'Daiwa Ninja X Spin 2,10 m', rating: 4.7, image: 'https://m.media-amazon.com/images/I/41IRoy+pQgL._AC_UL320_.jpg', badge: 'Mejor caña', badgeColor: '#F59E0B', scores: { Sensibilidad: 88, Versatilidad: 90, Precio: 92, Acabados: 84 }, stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B01MFH2JAH?th=1&psc=1&tag=pescatch-21', price: '39,99€' }], slug: 'daiwa-ninja-x-spin-210-m-10-30-g' },
  { title: 'PENN Pursuit IV 2500', rating: 4.6, image: 'https://m.media-amazon.com/images/I/71deUqgCsxL._AC_UL320_.jpg', badge: 'Mejor carrete', badgeColor: '#3B82F6', scores: { Sal: 90, Suavidad: 86, Precio: 90, Durabilidad: 88 }, stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B096G9QM88?th=1&psc=1&tag=pescatch-21', price: '44,99€' }], slug: 'penn-pursuit-iv---carrete-giratorio-de-agua-salada-pesca-giratoria-plantilla-car' },
  { title: 'Daiwa Ninja 23 LT 2500 XH', rating: 4.6, image: 'https://m.media-amazon.com/images/I/61+Evme+0DL._AC_SX679_.jpg', badge: 'Capricho', badgeColor: '#EC4899', scores: { Suavidad: 90, Ligereza: 92, Precio: 90, Durabilidad: 84 }, stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B0CH17TQL1?th=1&psc=1&tag=pescatch-21', price: '55,00€' }], slug: 'daiwa-ninja-23-lt-2500-xh---carrete-spinning' },
  { title: 'PENN Surfblaster III 7000', rating: 4.5, image: 'https://m.media-amazon.com/images/I/718wS6uEdQS._AC_SL1500_.jpg', badge: 'Regalo serio', badgeColor: '#EF4444', scores: { Lance: 95, Sal: 92, Precio: 90, Durabilidad: 88 }, stores: [{ name: 'Amazon', url: 'https://www.amazon.es/dp/B08MPM7SC9?th=1&psc=1&tag=pescatch-21', price: '99,99€' }], slug: 'penn-surfblaster-iii-carrete-de-pesca-de-lanzamiento-largo-para-surf-playa-y-pes' },
]

const CONTENT = `# Regalos de Reyes para pescadores: 10 ideas por presupuesto (2027)

> Quedan seis días para Reyes y el pescador de tu casa ya tiene una caja de señuelos que no cabe en el armario. Aun así, hay regalos de pesca que se usan el primer fin de semana y otros que acaban en un cajón. La diferencia no es el precio: es saber qué pesca, desde dónde y qué le falta. Esta guía va de eso. Diez fichas verificadas una a una contra Amazon el 31 de diciembre de 2026, ordenadas de menos a más presupuesto. Hoy solo queda un descuento real: el Shakespeare Salt 7000 (39,99€ → 24,83€, −38 %). Y solo tres de los diez llegan antes del 6 de enero. Sin packs de relleno ni porcentajes inventados.

## Antes de comprar: las tres preguntas

**¿Mar o agua dulce?** No es lo mismo un carrete de surfcasting que un señuelo de trucha. Si no lo sabes, mira las fotos: playa, barco o rocas suele ser mar; río, embalse y caña ligera, agua dulce. Los señuelos de esta guía funcionan en las dos aguas salvo que te digamos lo contrario.

**¿Desde orilla, barco o río?** La orilla pide lances largos y carretes con buena bobina; el barco perdona más; el río pide equipo ligero. Si no lo tienes claro, un señuelo o un kit nunca falla.

**¿Qué tiene ya?** Si tiene tres cañas y cinco carretes, no le compres otro carrete barato: un señuelo bueno o un surtido para probar acierta más. Si se está montando el equipo, una caña o un carrete de 40-55€ es un salto real.

Si no sabes responder a ninguna, tira por la opción segura: un señuelo clásico o el kit Vicloon. No hay pescador que devuelva un Rapala.

## ¿Qué llega antes del 6 de enero?

Comprobado el 31 de diciembre de 2026 con envío a España peninsular:

- **Sí llega antes de Reyes (entrega el 5 de enero):** Savage Gear Sandeel V2 (11,93€), Rapala Original Floating (14,24€), Rapala Jointed (16,79€, quedan 3 unidades) y, fuera de la lista, el [Rapala Kit Trucha 3,5 cm](https://www.pescatch.es/deals/rapala-kit-trucha-35-cm) (32,17€, 5 de enero) y el [PENN Spinfisher VII 4500](https://www.pescatch.es/deals/penn-spinfisher-vii-carrete-giratorio-live-liner-y-longcast-carrete-para-pesca-e) (169,99€, 5 de enero).
- **Llega después de Reyes:** Vicloon (11 de enero), Daiwa Ninja 23 LT (11 de enero), Shakespeare Salt 7000 (12 de enero), X-Rap Saltwater (20-22 de enero) y los equipos de A&M Angelsport —Ninja X, Pursuit IV y Surfblaster III— (12-14 de enero, con 29,99€ de envío).
- **En el límite:** el [Shimano Baitrunner ST 10000](https://www.pescatch.es/deals/carrete-de-pesca-shimano-baitrunner-st-10000-6000-rb) (89,92€) da entrega entre el 5 y el 8 de enero.

Si buscas un regalo que esté seguro debajo del árbol el día 6, ve a los tres primeros o al Kit Trucha. El resto de la guía sigue valiendo para entregarlo tarde, para un cumpleaños o para un "vale" de regalo.

## Tabla resumen

| # | Producto | Precio | Descuento | ¿Llega antes de Reyes? | Para quién |
|---|----------|--------|-----------|------------------------|------------|
| 1 | Savage Gear Sandeel V2 — imitación de lanzón | 11,93€ | — | Sí, 5 ene | Lubina, lucio y agua fría |
| 2 | Rapala Original Floating 9 cm — el clásico de balsa | 14,24€ | — | Sí, 5 ene | Quien pesca de todo en agua dulce |
| 3 | Rapala Jointed 9 cm — articulado de balsa | 16,79€ | — | Sí, 5 ene | El regalo más seguro |
| 4 | Rapala X-Rap Saltwater 10 cm Baitfish — slashbait suspending | 17,42€ | — | No, 20-22 ene | Mar, lubina y palometón |
| 5 | Vicloon kit 123 piezas — señuelos y accesorios | 18,59€ | — | No, 11 ene | Quien empieza o quiere probar |
| 6 | Shakespeare Salt 7000 — carrete de mar con línea | 24,83€ | −38 % | No, 12 ene | Mar desde orilla o barco |
| 7 | Daiwa Ninja X Spin 2,10 m — caña de spinning | 39,99€ | — | No, 12-14 ene | Quien necesita caña ligera |
| 8 | PENN Pursuit IV 2500 — carrete de agua salada | 44,99€ | — | No, 12-14 ene | Reel todo uso para mar y río |
| 9 | Daiwa Ninja 23 LT 2500 XH — carrete de spinning | 55,00€ | — | No, 11 ene | Quien quiere subir de nivel |
| 10 | PENN Surfblaster III 7000 — carrete de surfcasting | 99,99€ | — | No, 12-14 ene | Playa y lances largos |

<!-- PRODUCTS_DATA: ${JSON.stringify(PRODUCTS)} -->

## Hasta 20€: cuatro señuelos y un kit para empezar

### 1. Savage Gear Sandeel V2 — 11,93€

<!--PRODUCT_IMG:1-->

**Pros:** 11,93€ a precio de ficha por una imitación de lanzón de 12 cm con cabeza plomada y una acción de patada que funciona en la caída y en la recogida. Vale para lubina, lucio y lucioperca, en mar y en agua dulce, y es de los señuelos que siguen entrando cuando el agua está fría y el pez bajo. 4,3★ con 211 valoraciones. A menos de 12€ es el relleno perfecto para una caja de regalo. **Contras:** Es un señuelo montado (cabeza, cuerpo y una cola de repuesto), no un pack de varios. El vinilo se rasga con los dientes del lucio y hay que cambiarlo cada temporada. La ficha tiene varias tallas y colores: el precio de 11,93€ es el de la talla de 12 cm en color caqui; las demás suben. Sin tachado: 11,93€ es el precio de la ficha.

**Para quién:** Para quien pesca lubina o lucio con vinilos y ya tiene cabezas y anzuelos. Si es su primer señuelo, mejor el kit Vicloon.

**Entrega:** 5 de enero. En stock.

### 2. Rapala Original Floating 9 cm — 14,24€

<!--PRODUCT_IMG:2-->

**Pros:** 14,24€ por el Original Floating F09, el señuelo de balsa que lleva décadas en las cajas de medio mundo. 9 cm, flota y nada entre 0,9 y 1,2 m, y funciona en río, embalse y costa. 4,7★ con 2.726 valoraciones: es el mejor valorado de esta guía. **Contras:** Los anzuelos de serie se quedan pequeños para lucios grandes y la balsa se marca con los golpes. No es un señuelo para pelear en roca. Sin tachado: hoy 14,24€ es el precio de la ficha; en diciembre llegó a verse con descuento, pero Amazon lo ha retirado.

**Para quién:** Si solo vas a comprar un señuelo y no sabes qué pesca, este. Es el que más gente reconoce y el que menos se equivoca, y llega antes de Reyes.

**Entrega:** 5 de enero. En stock.

### 3. Rapala Jointed 9 cm — 16,79€

<!--PRODUCT_IMG:3-->

**Pros:** 16,79€ por el Jointed J09S, el articulado de balsa de 9 cm y 7 g que flota y nada entre 0,9 y 1,2 m. La articulación le da una acción de arriba abajo que los depredadores leen como un pez herido, y la balsa trabaja especialmente bien en agua fría. 4,6★ con 307 valoraciones. Es el regalo que cualquier pescador reconoce y usa. Quedan 3 unidades en stock. **Contras:** 9 cm se queda corto para lucios grandes; para eso mejor un señuelo de 12-13 cm. La balsa no perdona el maltrato. Sin tachado: 16,79€ es el precio de la ficha.

**Para quién:** Para el pescador que ya tiene de todo, porque siempre pierde o rompe un Jointed. Y para quien no entiende de pesca: es difícil fallar con él.

**Entrega:** 5 de enero. Quedan 3 unidades.

### 4. Rapala X-Rap Saltwater 10 cm Baitfish — 17,42€

<!--PRODUCT_IMG:4-->

**Pros:** 17,42€ a precio de ficha por el X-Rap Saltwater de 10 cm y 13 g en color Baitfish, un slashbait suspending pensado para agua salada. Es el señuelo para lubina, palometón, barracuda y caballa cuando hay viento y el pez está receloso; su peso permite lances largos desde orilla. 4,4★ con 96 valoraciones. **Contras:** Llega tarde: envío en 7-8 días, entre el 20 y el 22 de enero. Es el Rapala más caro de la guía y no lleva tachado hoy: 17,42€ es el precio de la ficha. Si pescas en roca, revisa los triples antes de usarlo.

**Para quién:** Para quien pesca en mar. Si el pescador es de agua dulce, el Original Floating o el Jointed le van a servir más.

**Entrega:** 20-22 de enero. No llega para Reyes.

### 5. Vicloon kit 123 piezas — 18,59€

<!--PRODUCT_IMG:5-->

**Pros:** 18,59€ por 123 piezas: señuelos duros y blandos, anzuelos, plomos, gametas y accesorios para agua dulce y salada. Sale a 0,15€ la pieza, y para quien empieza o quiere probar colores y tamaños nuevos es la forma más barata de llenar una caja. 4,5★ con 121 valoraciones. **Contras:** La calidad es la que es: anzuelos y acabados no son Rapala, y algunos señuelos hay que retocarlos antes de usarlos. Es un kit para probar y perder sin pena, no para competir. El precio ha subido: el 17 de diciembre estaba a 13,77€ y hoy la ficha marca 18,59€ sin tachado. El 0,15€/unidad es el precio por pieza, no un descuento extra.

**Para quién:** Para quien empieza, para un niño que se inicia o para el pescador que quiere un surtido para probar. No para quien ya sabe exactamente qué señuelo quiere.

**Entrega:** 11 de enero. No llega para Reyes.

## De 20 a 30€: el carrete de mar con descuento

### 6. Shakespeare Salt 7000 — 24,83€ (−38 %)

<!--PRODUCT_IMG:6-->

**Pros:** 24,83€ frente a 39,99€ (−38 %) por un carrete de mar con cuerpo anticorrosión, rodamientos de acero inoxidable y monofilamento ya puesto. La talla 7000 (600 g, relación 6.2:1) tiene bobina grande para lanzar lejos y pescar desde orilla o barco; sirve para lubina, caballa y bacalao. 4,4★ con 236 valoraciones. El tachado es real: precio recomendado 39,99€. Es el único descuento real que queda hoy en la guía. **Contras:** La línea de fábrica es básica y la talla 7000 es grande para spinning ligero; si pesca solo en río, es demasiado carrete. Queda 1 unidad en stock, lo vende un vendedor externo (Claumar Fishing) y llega el 12 de enero, después de Reyes.

**Para quién:** Para quien pesca en mar y no quiere complicarse: saca el carrete de la caja, lo monta y pesca. Es el regalo práctico para un pescador de barco o de orilla.

**Entrega:** 12 de enero. Queda 1 unidad. No llega para Reyes.

## De 30 a 60€: el salto a equipo que dura

### 7. Daiwa Ninja X Spin 2,10 m — 39,99€

<!--PRODUCT_IMG:7-->

**Pros:** 39,99€ por una caña de spinning de 2,10 m y acción 10-30 g, en carbono, con punta sensible y potencia suficiente para mover señuelos de 10 a 30 g. 4,7★ con 452 valoraciones, el mejor valorado de las cañas de esta guía. Se lleva bien con carretes 2500-3000 y sirve para río, embalse y costa resguardada. **Contras:** Es solo la caña, sin carrete. 2,10 m se queda corta para surfcasting y los 10-30 g no son para señuelos de 40 g. Lo vende un vendedor externo (A&M Angelsport GmbH) con 29,99€ de envío y entrega entre el 12 y el 14 de enero. Sin tachado: 39,99€ es el precio de la ficha, sin contar el envío.

**Para quién:** Para quien necesita una caña ligera de spinning y ya tiene un carrete 2500-3000. Si no sabes qué carrete tiene, no la regales: mejor un señuelo.

**Entrega:** 12-14 de enero, con 29,99€ de envío. No llega para Reyes.

### 8. PENN Pursuit IV 2500 — 44,99€

<!--PRODUCT_IMG:8-->

**Pros:** 44,99€ por un carrete de agua salada de la talla 2500, con arrastre suave para su precio y tamaño manejable para spinning ligero y medio. 4,6★ con 746 valoraciones. Es un carrete todo uso, desde lubina en orilla hasta lucio en embalse. **Contras:** La talla 2500 no es para peces grandes ni para barco profundo, y no está sellado como el Spinfisher. Lo vende A&M Angelsport GmbH con 29,99€ de envío y entrega entre el 12 y el 14 de enero. Sin tachado: 44,99€ es el precio de la ficha, sin contar el envío.

**Para quién:** Para quien empieza o quiere un segundo carrete. Con la Ninja X 2,10 m hace un combo de 84,98€ más 29,99€ de envío del vendedor, que se usa desde el primer día.

**Entrega:** 12-14 de enero, con 29,99€ de envío. No llega para Reyes.

### 9. Daiwa Ninja 23 LT 2500 XH — 55,00€

<!--PRODUCT_IMG:9-->

**Pros:** 55,00€ por un carrete Daiwa de la gama Ninja, con cuerpo LT ligero, talla 2500 XH de recogida rápida y un funcionamiento suave que se nota al mover señuelos pequeños. 4,6★ con 548 valoraciones. Es el salto natural para quien ya pesca y quiere un carrete fino sin irse a 100€. **Contras:** La recogida XH es rápida para cranks profundos y la talla 2500 se queda corta para peces grandes. La oferta de 55,00€ es de vendedor externo (FISHERNATOR) con envío gratis y entrega el 11 de enero. Sin tachado: el precio es el de la ficha.

**Para quién:** Para el pescador que ya tiene equipo y quiere subir de nivel en agua dulce o mar ligero. Es el regalo de pescador a pescador.

**Entrega:** 11 de enero. No llega para Reyes.

## Más de 60€: el regalo serio

### 10. PENN Surfblaster III 7000 — 99,99€

<!--PRODUCT_IMG:10-->

**Pros:** 99,99€ por un carrete de surfcasting de la talla 7000, con bobina grande para lances largos, cuerpo resistente y arrastre pensado para pelear desde la playa. 4,5★ con 259 valoraciones. **Contras:** Es pesado para spinning y pide una caña de surf a juego. Si el pescador no hace surfcasting, no es su carrete. Hoy no tiene tachado: 99,99€ es el precio de la ficha (la talla 8000 sí cuesta 169,99€). Lo vende A&M Angelsport GmbH con 29,99€ de envío y entrega entre el 12 y el 14 de enero.

**Para quién:** Para quien pesca en playa o en roca con lance largo. Es el regalo que se siente de verdad sin llegar a los 200€.

**Entrega:** 12-14 de enero, con 29,99€ de envío. No llega para Reyes.

## Regalos por presupuesto

**Hasta 20€:** el Sandeel V2 (11,93€) si pesca lubina o lucio; el Original Floating (14,24€) si quieres el clásico de agua dulce; el Jointed (16,79€) si buscas el regalo más seguro; el X-Rap Saltwater (17,42€) si es de mar; y el kit Vicloon (18,59€) si empieza o quiere probar.

**De 20 a 30€:** el Shakespeare Salt 7000 (24,83€, −38 %) si necesita carrete de mar.

**De 30 a 60€:** la Ninja X 2,10 m (39,99€) si necesita caña; el Pursuit IV 2500 (44,99€) si necesita un carrete todo uso; el Ninja 23 LT (55,00€) si quiere subir de nivel. Los tres son de vendedor externo y llegan después de Reyes.

**Más de 60€:** el Surfblaster III 7000 (99,99€) si es de surfcasting. Si es de carpfishing, el [Shimano Baitrunner ST 10000](https://www.pescatch.es/deals/carrete-de-pesca-shimano-baitrunner-st-10000-6000-rb) (89,92€; el 6000 está a 75,00€; entrega entre el 5 y el 8 de enero) es el carrete con free spool de referencia. Si es de trucha, el [Kit Trucha de Rapala](https://www.pescatch.es/deals/rapala-kit-trucha-35-cm) (32,17€, llega el 5 de enero). Y si quiere el tope de agua salada y que llegue antes de Reyes, el [PENN Spinfisher VII 4500](https://www.pescatch.es/deals/penn-spinfisher-vii-carrete-giratorio-live-liner-y-longcast-carrete-para-pesca-e) (169,99€, 5 de enero) es el siguiente escalón.

**Si solo compras uno y tiene que llegar antes de Reyes:** el Original Floating (14,24€) o el Jointed (16,79€). Cualquier pescador los reconoce, funcionan en agua dulce y salada y no necesitan talla ni instrucciones. Si el presupuesto llega y aceptas entregarlo después de Reyes, el Surfblaster III (99,99€) es el que no se olvida.

## Cómo no cagarla

- **No regales aparejos sueltos.** Anzuelos, plomos y gametas se compran por cientos y no hacen ilusión. Un señuelo o un kit sí.
- **No regales una caña sin saber el carrete.** La Ninja X 2,10 m pide un 2500-3000; con un 7000 no está equilibrada.
- **Los packs de 100 señuelos baratos no son un regalo.** El Vicloon es la excepción: 123 piezas por 18,59€ para probar, no para competir.
- **Mar no es agua dulce.** Si pesca en mar, prioriza fichas de sal: X-Rap Saltwater, Shakespeare Salt, Surfblaster. Un carrete de agua dulce sin sellado dura poco.
- **Mira el stock y la fecha de entrega antes de pagar.** En Reyes todo se agota. En la comprobación del 31 de diciembre, solo el Sandeel V2, el Original Floating y el Jointed llegaban antes del 6 de enero; el resto, entre el 11 y el 22 de enero. Si la ficha no da entrega antes del 6 de enero, mejor otro regalo.

## FAQ

### ¿Los descuentos son reales?

Hoy, 31 de diciembre de 2026, solo uno de los diez lleva tachado real en Amazon: el Shakespeare Salt 7000 (39,99€ → 24,83€, −38 %). Los otros nueve van a precio de ficha, sin porcentaje inventado. El 17 de diciembre había cinco descuentos; con el paso de los días Amazon ha retirado tachados y ha movido algún precio, y esta guía refleja lo que se ve hoy en la ficha.

### ¿Cuánto cuesta un regalo de pesca que no dé vergüenza?

Desde 11,93€ (Sandeel V2) hay regalo útil. Con 20€ cubres un señuelo o el kit Vicloon; con 40-55€ entras en caña o carrete que duran años; y con 100€ el Surfblaster III es el regalo serio para quien hace surfcasting. No hace falta gastar 200€ para acertar.

### ¿Qué regalar a alguien que empieza?

El kit Vicloon (18,59€) y un Sandeel V2 (11,93€): 30,52€ y tiene señuelos para probar en agua dulce y salada. Si quieres un equipo completo, la Ninja X 2,10 m (39,99€) con el Pursuit IV 2500 (44,99€) son 84,98€ más 29,99€ de envío del vendedor, y es un combo que se usa desde el primer día (llega entre el 12 y el 14 de enero).

### ¿Qué regalar a un pescador de mar?

Si pesca desde orilla o barco con señuelos, el X-Rap Saltwater 10 cm Baitfish (17,42€, llega del 20 al 22 de enero). Si quiere un carrete con línea puesta y cero complicaciones, el Shakespeare Salt 7000 (24,83€, −38 %, llega el 12 de enero). Y si es de surfcasting, el Surfblaster III (99,99€, 12-14 de enero). Para un capricho de agua salada que sí llega antes de Reyes, el Spinfisher VII 4500 (169,99€, 5 de enero).

### ¿Y si ya tiene de todo?

Los señuelos se pierden, se rasgan y se quedan sin anzuelos: un Sandeel o un Original Floating siempre entran en la caja. Si quieres algo que no se repita, el kit Vicloon es un surtido para probar; y si tiene carretes de agua dulce, el Ninja 23 LT (55,00€) es una mejora real.

### ¿Llega antes del 6 de enero?

Solo tres de los diez llegan antes de Reyes con envío a España peninsular, y los tres el 5 de enero: el Sandeel V2 (11,93€), el Original Floating (14,24€) y el Jointed (16,79€, quedan 3). Fuera de la lista también llegan el Kit Trucha de Rapala (32,17€) y el Spinfisher VII 4500 (169,99€). El Vicloon (11 de enero), el Ninja 23 LT (11 de enero), el Shakespeare Salt (12 de enero), los equipos de A&M Angelsport (Ninja X, Pursuit IV y Surfblaster III: 12-14 de enero) y el X-Rap Saltwater (20-22 de enero) llegan después. Los plazos cambian con la dirección de envío: comprueba en el checkout la fecha antes de pagar. Si no llega, mejor un señuelo de los tres primeros o el Kit Trucha.

### ¿Por qué no hay AliExpress?

Porque el precio de ficha de AliExpress cambia según la variante y el cupón, y en Reyes el plazo de entrega no es fiable. Esta guía es toda Amazon para que el precio, el stock y la devolución sean los mismos que ves en el enlace.

### ¿Los precios pueden cambiar?

Sí. Están verificados el 31 de diciembre de 2026 contra la página de cada producto. Si algo se mueve, la ficha de PesCatch y el enlace de Amazon muestran el precio actualizado.

## Conclusión: qué compraría yo

Si solo compras uno y tiene que llegar antes de Reyes, el **Rapala Original Floating (14,24€)**: llega el 5 de enero y es el mejor valorado de la guía. El **Jointed (16,79€)** es igual de seguro si quedan unidades (quedaban 3 el 31 de diciembre). Si el pescador es de mar y aceptas entregarlo después de Reyes, el **Shakespeare Salt 7000 (24,83€, −38 %)** es el único chollo real de la lista, y el **X-Rap Saltwater 10 cm Baitfish (17,42€)** el señuelo de mar. Y si quieres un regalo que se sienta completo, la **Ninja X 2,10 m (39,99€)** con el **Pursuit IV 2500 (44,99€)** son 84,98€ de equipo que se usa desde el primer día; para playa, el **Surfblaster III (99,99€)**. Todos estos últimos llegan después del 6 de enero.

Ninguno de los diez es un juguete ni un pack de relleno. Son fichas que se usan, con stock comprobado y precios verificados el 31 de diciembre. El resto es preguntar qué pesca y no tener miedo a preguntar dos veces.`

const META = {
  excerpt: 'Diez regalos de pesca verificados el 31 de diciembre, de 11,93€ a 99,99€. Solo tres llegan antes de Reyes y queda un descuento real del 38 %.',
  metaTitle: 'Regalos de Reyes para pescadores 2027: 10 ideas desde 11,93€',
  metaDescription: 'Diez regalos de pesca verificados el 31 de diciembre, desde 11,93€: qué llega antes de Reyes y un descuento real del 38 % en Amazon.',
}

async function fixDeals(db: Client, label: string) {
  const now = new Date().toISOString()
  for (const f of FIXES) {
    const cur = (await db.execute({ sql: 'SELECT id, productId, salePrice, originalPrice, discountPercent, rating, reviewCount FROM deals WHERE asin=?', args: [f.asin] })).rows[0]
    if (!cur) { console.log(`  — [${label}] ${f.asin} (${f.label}): sin deal`); continue }
    const same = Number(cur.salePrice) === f.price && Number(cur.originalPrice) === f.original && Number(cur.discountPercent) === f.dto && Number(cur.rating) === f.rating && Number(cur.reviewCount) === f.reviews
    if (same) { console.log(`  ✓ [${label}] ${f.asin} ${f.label}: al día`); continue }
    console.log(`  ${APPLY ? '✎' : '·'} [${label}] ${f.asin} ${f.label}: ${cur.salePrice}€/${cur.originalPrice}€/${cur.discountPercent}% ${cur.rating}★/${cur.reviewCount} → ${f.price}€/${f.original}€/${f.dto}% ${f.rating}★/${f.reviews}`)
    if (!APPLY) continue
    await db.execute({
      sql: 'UPDATE deals SET salePrice=?, originalPrice=?, discountPercent=?, rating=?, reviewCount=?, updatedAt=? WHERE id=?',
      args: [f.price!, f.original!, f.dto!, f.rating, f.reviews, now, String(cur.id)],
    })
    if (cur.productId) {
      await db.execute({ sql: 'UPDATE products SET rating=?, reviewCount=?, updatedAt=? WHERE id=?', args: [f.rating, f.reviews, now, String(cur.productId)] })
    }
  }
}

async function fixPost(db: Client, label: string) {
  const row = (await db.execute({ sql: 'SELECT id FROM posts WHERE slug=?', args: [SLUG] })).rows[0]
  if (!row) { console.log(`  — [${label}] post ${SLUG}: no existe`); return }
  const products = JSON.parse(CONTENT.match(/<!-- PRODUCTS_DATA: ([\s\S]*?) -->/)![1]) as unknown[]
  const markers = [...CONTENT.matchAll(/<!--PRODUCT_IMG:(\d+)-->/g)].map(m => Number(m[1]))
  if (JSON.stringify(markers) !== JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])) throw new Error('Marcadores inesperados: ' + JSON.stringify(markers))
  if (products.length !== 10) throw new Error('PRODUCTS_DATA no tiene 10 productos')
  const bad = ['8,39', '15,38', '20,37', 'cinco descuentos reales', '17 de diciembre de 2026, ordenadas'].filter(x => CONTENT.includes(x))
  if (bad.length) throw new Error('Restos de precios viejos: ' + bad.join(', '))
  console.log(`  ${APPLY ? '✎' : '·'} [${label}] post ${SLUG}: ${CONTENT.length} chars | metaTitle ${META.metaTitle.length} | metaDescription ${META.metaDescription.length}`)
  if (APPLY) {
    await db.execute({
      sql: 'UPDATE posts SET content=?, excerpt=?, metaTitle=?, metaDescription=?, updatedAt=? WHERE id=?',
      args: [CONTENT, META.excerpt, META.metaTitle, META.metaDescription, new Date().toISOString(), String(row.id)],
    })
  }
}

async function main() {
  console.log(`[${APPLY ? 'APPLY' : 'DRY-RUN'}]`)
  const ldb = localDb()
  await fixDeals(ldb, 'local')
  await fixPost(ldb, 'local')
  const pdb = prodDb()
  if (pdb) { await fixDeals(pdb, 'turso'); await fixPost(pdb, 'turso') }
  else console.log('Sin TURSO_DATABASE_URL — no se toca Turso')
  if (!APPLY) console.log('\n[DRY-RUN] usa --apply para escribir')
}

main().catch(e => { console.error(e); process.exit(1) })
