// PROPÓSITO: crear el roundup de la semana 48 (23-29 nov 2026) con 9 fichas verificadas
//            el 30-nov (4 con descuento real + 5 a precio de ficha). Se crea en draft.
// FECHA: 2026-11-30
// USO: npx tsx scripts/create-week-48-post.ts [--apply]
import 'dotenv/config'
import { createPost, getPostBySlug } from '../src/data/blog-queries'

const APPLY = process.argv.includes('--apply')
const SLUG = 'chollos-pesca-semana-48-2026'

const AMZ = 'https://www.amazon.es/dp'

const products = [
  {
    title: 'Mitchell MX2 SW 6000',
    rating: 4.5,
    image: 'https://m.media-amazon.com/images/I/716e1cd7CzL._AC_SL1500_.jpg',
    badge: '−41%',
    badgeColor: '#F59E0B',
    scores: { Potencia: 84, Freno: 78, Sal: 88, Precio: 96 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B0CDLY1JP7?th=1&psc=1&tag=pescatch-21`, price: '40,99€' }],
    slug: 'mitchell-carrete-giratorio-de-agua-salada-mx2-el-carrete-de-pesca-de-mar-ideal-p',
  },
  {
    title: 'PENN Surfblaster III 7000',
    rating: 4.5,
    image: 'https://m.media-amazon.com/images/I/718wS6uEdQS._AC_SL1500_.jpg',
    badge: '−38%',
    badgeColor: '#F59E0B',
    scores: { Lance: 94, Capacidad: 92, Freno: 90, Precio: 88 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B08MPM7SC9?th=1&psc=1&tag=pescatch-21`, price: '99,99€' }],
    slug: 'penn-surfblaster-iii-carrete-de-pesca-de-lanzamiento-largo-para-surf-playa-y-pes',
  },
  {
    title: 'Abu Garcia Cardinal X 5000',
    rating: 4.3,
    image: 'https://m.media-amazon.com/images/I/81uFYqSQFqL._AC_SL1500_.jpg',
    badge: '−37%',
    badgeColor: '#F59E0B',
    scores: { Versatilidad: 88, Suavidad: 82, Precio: 96, Sal: 78 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B09DGPD7ZZ?th=1&psc=1&tag=pescatch-21`, price: '31,25€' }],
    slug: 'abu-garcia-cardinal-x---carrete-giratorio-completo-carrete-de-agua-dulce-para-pe',
  },
  {
    title: 'Abu Garcia ORRA Predator',
    rating: 4.4,
    image: 'https://m.media-amazon.com/images/I/41TT8zficTL._AC_SL1500_.jpg',
    badge: '−34%',
    badgeColor: '#F59E0B',
    scores: { Sensibilidad: 90, Lance: 86, Ligereza: 88, Precio: 90 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B0DFRJRN6X?th=1&psc=1&tag=pescatch-21`, price: '53,09€' }],
    slug: 'abu-garcia-orra-predator-spinning-rod---premium-caa-de-pescar-para-los-pescadore',
  },
  {
    title: 'Mitchell MX Surf',
    rating: 4.4,
    image: 'https://m.media-amazon.com/images/I/51yWzWVwARL._AC_SL1500_.jpg',
    badge: 'Mar',
    badgeColor: '#22C55E',
    scores: { Sal: 90, Lance: 88, Suavidad: 84, Precio: 78 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B0CDLY3G4B?th=1&psc=1&tag=pescatch-21`, price: '67,39€' }],
    slug: 'mitchell-mx-surf',
  },
  {
    title: 'Shakespeare Salt',
    rating: 4.4,
    image: 'https://m.media-amazon.com/images/I/815H82ar+PL._AC_SL1500_.jpg',
    badge: 'Precio de ficha',
    badgeColor: '#22C55E',
    scores: { Precio: 96, Sal: 86, Robustez: 82, Versatilidad: 80 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B09G31YDRC?th=1&psc=1&tag=pescatch-21`, price: '28,49€' }],
    slug: 'shakespeare-salt-carrete',
  },
  {
    title: 'Abu Garcia GT Boat',
    rating: 4.2,
    image: 'https://m.media-amazon.com/images/I/71bxsQqWRxL._AC_SL1500_.jpg',
    badge: 'Barco',
    badgeColor: '#3B82F6',
    scores: { Precio: 94, Potencia: 86, Barco: 90, Robustez: 84 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B004O6LQ3Q?th=1&psc=1&tag=pescatch-21`, price: '39,39€' }],
    slug: 'abu-garcia-gt-boat',
  },
  {
    title: 'Savage Gear Gravity Stick Kit',
    rating: 4.7,
    image: 'https://m.media-amazon.com/images/I/815WFE5-PQL._AC_SL1500_.jpg',
    badge: 'Señuelos blandos',
    badgeColor: '#22C55E',
    scores: { Versatilidad: 94, Realismo: 88, Duración: 86, Precio: 88 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B08SJ16MNH?th=1&psc=1&tag=pescatch-21`, price: '39,12€' }],
    slug: 'savage-gear-gravity-stick-kit',
  },
  {
    title: 'Rapala Deep Tail Dancer',
    rating: 4.7,
    image: 'https://m.media-amazon.com/images/I/61sftaq6Y5L._AC_SL1500_.jpg',
    badge: 'Fondo',
    badgeColor: '#3B82F6',
    scores: { Profundidad: 92, Natación: 90, Acabado: 88, Precio: 90 },
    stores: [{ name: 'Amazon', url: `${AMZ}/B002UPKQVG?th=1&psc=1&tag=pescatch-21`, price: '15,95€' }],
    slug: 'rapala-deep-tail-dancer',
  },
]

const content = `# 9 chollos de pesca de la semana 48 (23-29 nov 2026): cuatro descuentos reales tras el Black Friday

> El Black Friday ya pasó, pero cuatro fichas de Amazon siguen con el tachado real este lunes 30 de noviembre: el Mitchell MX2 SW al −41%, el PENN Surfblaster III al −38%, el Abu Garcia Cardinal X 5000 al −37% y la caña ORRA Predator al −34%. Las otras cinco son precios de ficha que aguantan solos: dos cañas, dos carretes de mar y dos juegos de señuelos. Todo comprobado hoy contra la página del producto. Cuando no hay tachado, verás "—" en la tabla: no inventamos porcentajes.

## Tabla resumen

| # | Producto | Precio | Descuento | Tienda |
|---|----------|--------|-----------|--------|
| 1 | Mitchell MX2 SW 6000 — carrete de agua salada | 40,99€ | −41% | Amazon |
| 2 | PENN Surfblaster III 7000 — carrete de surf | 99,99€ | −38% | Amazon |
| 3 | Abu Garcia Cardinal X 5000 — carrete polivalente | 31,25€ | −37% | Amazon |
| 4 | Abu Garcia ORRA Predator — caña de spinning | 53,09€ | −34% | Amazon |
| 5 | Mitchell MX Surf — carrete de mar | 67,39€ | — | Amazon |
| 6 | Shakespeare Salt — carrete de mar con línea | 28,49€ | — | Amazon |
| 7 | Abu Garcia GT Boat — caña de barco | 39,39€ | — | Amazon |
| 8 | Savage Gear Gravity Stick Kit — señuelos blandos | 39,12€ | — | Amazon |
| 9 | Rapala Deep Tail Dancer — señuelo de fondo | 15,95€ | — | Amazon |

<!-- PRODUCTS_DATA: ${JSON.stringify(products)} -->

## Los 9, uno a uno

### 1. Mitchell MX2 SW 6000

<!--PRODUCT_IMG:1-->

Mitchell MX2 SW 6000

**Pros:** El mejor descuento de la semana: 40,99€ frente a 69,99€ en la ficha (−41%). Es un 6000 de agua salada con cuerpo y rotor de grafito, 5+1 rodamientos de acero inoxidable y acabado anticorrosión. Para playa, espigón o barca es el carrete que no te da miedo mojar y que recoge con fuerza cuando el pez pesa. 4,5★ con 202 valoraciones. **Contras:** El grafito flexa más que un cuerpo de aluminio bajo carga fuerte, y un 6000 no es un carrete fino para spinning ligero: para lubina en río, mejor un 2500.

### 2. PENN Surfblaster III 7000

<!--PRODUCT_IMG:2-->

PENN Surfblaster III 7000

**Pros:** 99,99€ frente a 159,99€ (−38%) por un 7000 de lance largo pensado para surf y playa. La bobina de perfil cónico y el cuerpo robusto están hechos para lanzar plomo lejos y recoger con par. Es el carrete de una caña de surfcasting de verdad, no un 4000 estirado. 4,5★ con 253 valoraciones. **Contras:** Es grande y pesado para spinning ligero; si tu pesca es señuelo desde roca, sobra carrete. Y a este precio conviene comprobar la talla exacta antes de pedir.

### 3. Abu Garcia Cardinal X 5000

<!--PRODUCT_IMG:3-->

Abu Garcia Cardinal X 5000

**Pros:** 31,25€ frente a 49,99€ (−37%) por un carrete polivalente de agua dulce con fama de duradero: 1.159 valoraciones y 4,3★. La talla 5000 va bien para lucio, bass, trucha grande y salmón, y también aguanta salpicaduras en agua salada ligera. Por ese precio es el carrete que dejas montado en la caña de repuesto. **Contras:** No es un carrete sellado para sal: si lo vas a mojar todos los días en roca, mira el MX2 SW. Y un 5000 es demasiado para ultraligero.

### 4. Abu Garcia ORRA Predator

<!--PRODUCT_IMG:4-->

Abu Garcia ORRA Predator

**Pros:** La caña de la semana: 53,09€ frente a 79,99€ (−34%). Es una spinning de Abu Garcia pensada para depredadores de agua dulce y salada —bass, lucio, trucha— con blank sensible y ligero. 4,4★ con 113 valoraciones. Si estabas buscando una caña para montar el Cardinal X o el MX2 SW, esta es la pareja natural. **Contras:** Es solo la caña: el carrete no va incluido. Y hay varias tallas y acciones en la ficha; elige la que encaje con el peso de tus señuelos antes de comprar.

### 5. Mitchell MX Surf

<!--PRODUCT_IMG:5-->

Mitchell MX Surf

**Pros:** 67,39€ a precio de ficha por un carrete de agua salada con 10 rodamientos, pensado para surf, playa, orilla, barco y jigging ligero. Es el punto intermedio entre el Salt económico y el Surfblaster: más suave que el primero y menos específico que el segundo. 4,4★ con 136 valoraciones. **Contras:** Sin tachado, el atractivo es el precio de por sí. Y no es un carrete de lance extremo: para plomo pesado, el Surfblaster III es mejor.

### 6. Shakespeare Salt

<!--PRODUCT_IMG:6-->

Shakespeare Salt

**Pros:** 28,49€ por un carrete de mar con cuerpo anticorrosión, rodamientos de acero inoxidable y línea de monofilamento ya enrollada. Para empezar en playa o desde espigón sin gastar, es de lo más sensato: 4,4★ con 222 valoraciones. **Contras:** La línea que trae es básica; cámbiala por una buena si vas a pescar en serio. Y el freno está en la liga de entrada, no en la de un carrete de competición.

### 7. Abu Garcia GT Boat

<!--PRODUCT_IMG:7-->

Abu Garcia GT Boat

**Pros:** 39,39€ por una caña de barco de Abu Garcia con 319 valoraciones y 4,2★. Es la caña para dejar en el barco, pescar a fondo o lanzar desde cubierta sin preocuparte por el precio. La marca responde y el desembolso es bajo. **Contras:** La nota es 4,2, no 4,7: es una caña correcta, no una caña premium. Comprueba la acción y el peso de lance en la ficha según la talla.

### 8. Savage Gear Gravity Stick Kit

<!--PRODUCT_IMG:8-->

Savage Gear Gravity Stick Kit

**Pros:** 39,12€ por un kit de señuelos blandos de Savage Gear con cola de alfiler y cola de paleta, pensados para lubina, lucio y lucioperca en agua dulce y salada. 4,7★ con 170 valoraciones: es de los kits que funcionan cuando el pez está selectivo. **Contras:** El vinilo se rompe con los ataques y hay que ir reponiendo; y los colores del kit pueden variar según la talla. No es un señuelo para toda la vida, es consumible.

### 9. Rapala Deep Tail Dancer

<!--PRODUCT_IMG:9-->

Rapala Deep Tail Dancer

**Pros:** 15,95€ por un Rapala de balsa que baja hasta 12 metros, ideal para lucio y lucioperca en verano o en agua profunda. 4,7★ con 657 valoraciones y fabricado en Estonia. Es el señuelo que marca la diferencia cuando los peces están abajo y no quieren subir. **Contras:** Solo queda 1 unidad en stock, así que puede volar. La balsa exige cuidado: no lo dejes al sol ni lo golpees contra las piedras.

## Conclusión

**Si buscas descuento real:** Mitchell MX2 SW 6000 (40,99€) para mar y barca, o Cardinal X 5000 (31,25€) si pescas en dulce.

**Lance desde playa:** PENN Surfblaster III 7000 (99,99€), el más específico de la lista.

**Caña para depredadores:** ORRA Predator (53,09€), sola o con el Cardinal X.

**Presupuesto mínimo en el mar:** Shakespeare Salt (28,49€) para empezar, y Mitchell MX Surf (67,39€) si quieres subir de rodamientos.

**Barco:** Abu Garcia GT Boat (39,39€).

**Señuelos:** Gravity Stick Kit (39,12€) para blandos y Deep Tail Dancer (15,95€) para fondo.

## FAQ

### ¿Los descuentos son reales?

Sí. Los cuatro porcentajes salen del tachado de la ficha de Amazon hoy, 30 de noviembre: MX2 SW (69,99€ a 40,99€, −41%), Surfblaster III (159,99€ a 99,99€, −38%), Cardinal X 5000 (49,99€ a 31,25€, −37%) y ORRA Predator (79,99€ a 53,09€, −34%). Las otras cinco fichas no tienen tachado y se publican a precio de ficha, sin porcentaje inventado.

### ¿Por qué hay fichas sin descuento?

Porque el precio es bueno por sí mismo y Amazon no muestra un precio anterior. Inventar un porcentaje sería engañar al lector: el enlace y la ficha de PesCatch llevan siempre al precio vigente.

### ¿Los precios pueden cambiar?

Sí. Están verificados el 30 de noviembre de 2026 contra la página de cada producto. Si algo se mueve, la ficha de PesCatch y el enlace de Amazon muestran el precio actualizado.

### ¿Qué carrete elijo para empezar en el mar?

Con presupuesto ajustado, el Shakespeare Salt (28,49€). Si quieres 10 rodamientos y uso polivalente, el Mitchell MX Surf (67,39€). Y si tu pesca es lance largo desde playa, el PENN Surfblaster III (99,99€). El MX2 SW (40,99€) es el equilibrio si pescas desde barca.

### ¿La caña ORRA Predator incluye carrete?

No, es solo la caña. Para completarla, el Cardinal X 5000 (31,25€) o el MX2 SW 6000 (40,99€) van bien por talla y precio.
`

const post = {
  title: '9 chollos de pesca de la semana 48 (23-29 nov 2026): cuatro descuentos reales tras el Black Friday',
  slug: SLUG,
  excerpt:
    'Los 9 chollos de la semana 48: Mitchell MX2 SW al −41%, PENN Surfblaster III al −38%, Cardinal X 5000 al −37% y ORRA Predator al −34%, más cinco fichas a precio de ficha. Verificados el 30 de noviembre.',
  content,
  featuredImage: 'https://m.media-amazon.com/images/I/716e1cd7CzL._AC_SL1500_.jpg',
  author: 'PesCatch',
  category: 'Guias',
  tags: ['chollos', 'ofertas', 'descuentos', 'semana', 'black friday', 'carretes', 'cañas', 'señuelos', 'penn', 'mitchell', 'abu garcia', 'shakespeare', 'savage gear', 'rapala'],
  relatedAsins: ['B0CDLY1JP7', 'B08MPM7SC9', 'B09DGPD7ZZ', 'B0DFRJRN6X', 'B0CDLY3G4B', 'B09G31YDRC', 'B004O6LQ3Q', 'B08SJ16MNH', 'B002UPKQVG'],
  metaTitle: 'Chollos pesca semana 48: MX2 −41% y Surfblaster −38%',
  metaDescription:
    'Mitchell MX2 SW al −41%, PENN Surfblaster III al −38%, Cardinal X al −37% y ORRA Predator al −34%. Nueve precios verificados el 30-nov.',
  canonicalUrl: '',
  focusKeyword: 'chollos pesca semana',
  status: 'draft',
  publishedAt: '2026-11-30T09:00:00.000Z',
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
