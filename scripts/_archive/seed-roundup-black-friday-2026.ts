// PROPÓSITO: crear en local el roundup de Black Friday 2026 (semana 48) en draft,
//            con 9 fichas de Amazon verificadas contra la página del producto el 23-nov-2026.
// FECHA: 2026-11-23
// Se publica con `npm run publish:post -- chollos-pesca-black-friday-2026 -- --apply`.
import 'dotenv/config'
import { createPost, getPostBySlug } from '../../src/data/blog-queries'

const slug = 'chollos-pesca-black-friday-2026'
const publishedAt = '2026-11-23T10:00:00.000Z'

const content = `# Chollos de pesca para Black Friday 2026: 9 fichas comprobadas (hasta −41%)

> Black Friday es el viernes 27, pero los descuentos buenos no esperan. Hemos revisado una por una nueve fichas de Amazon esta misma mañana: ocho tienen tachado real en la página y una se queda a precio de ficha porque no había descuento que enseñar. Ni un porcentaje inventado. La lista va de los 12 € del kit de señuelos a los 126 € del Spinfisher VII, con carretes para surf, carpa y spinning ligero, una caña y un vadeador para el frío que ya está aquí.

## Tabla resumen

| # | Producto | Precio | Descuento | Tienda |
|---|----------|--------|-----------|--------|
| 1 | Mitchell MX2 6000 — carrete de agua salada | 40,99€ | −41% (69,99€) | Amazon |
| 2 | PENN Surfblaster III — carrete de lance largo | 99,99€ | −38% (159,99€) | Amazon |
| 3 | Abu Garcia ORRA Predator — caña de spinning | 53,09€ | −34% (79,99€) | Amazon |
| 4 | Mitchell Avocet Black — carrete de carpa | 29,49€ | −34% (44,99€) | Amazon |
| 5 | PENN Combat III — carrete polivalente de mar | 60,59€ | −33% (89,90€) | Amazon |
| 6 | Daiwa Fuego LT — carrete ligero | 95,00€ | −19% (117,78€) | Amazon |
| 7 | PENN Spinfisher VII — carrete sellado IPX5 | 126,39€ | −26% (169,99€) | Amazon |
| 8 | Shakespeare Sigma — vadeador con botas | 65,49€ | −18% (79,99€) | Amazon |
| 9 | Vicloon — kit de señuelos y accesorios | 12,10€ | precio de ficha | Amazon |

<!-- PRODUCTS_DATA: [{"title":"Mitchell MX2 6000","rating":4.5,"image":"https://m.media-amazon.com/images/I/716e1cd7CzL._AC_SL1500_.jpg","badge":"−41%","badgeColor":"#F59E0B","scores":{"Potencia":82,"Freno":78,"Resistencia":84,"Precio":96},"stores":[{"name":"Amazon","url":"https://www.amazon.es/dp/B0CDLY1JP7?th=1&psc=1&tag=pescatch-21","price":"40,99€"}],"slug":"mitchell-carrete-giratorio-de-agua-salada-mx2-el-carrete-de-pesca-de-mar-ideal-p"},{"title":"PENN Surfblaster III","rating":4.5,"image":"https://m.media-amazon.com/images/I/718wS6uEdQS._AC_SL1500_.jpg","badge":"−38%","badgeColor":"#F59E0B","scores":{"Lance":94,"Freno":88,"Resistencia":86,"Precio":82},"stores":[{"name":"Amazon","url":"https://www.amazon.es/dp/B08MPM7SC9?th=1&psc=1&tag=pescatch-21","price":"99,99€"}],"slug":"penn-surfblaster-iii-carrete-de-pesca-de-lanzamiento-largo-para-surf-playa-y-pes"},{"title":"Abu Garcia ORRA Predator","rating":4.4,"image":"https://m.media-amazon.com/images/I/41TT8zficTL._AC_SL1500_.jpg","badge":"−34%","badgeColor":"#F59E0B","scores":{"Sensibilidad":88,"Ligereza":84,"Lance":82,"Precio":90},"stores":[{"name":"Amazon","url":"https://www.amazon.es/dp/B0DFRJRN6X?th=1&psc=1&tag=pescatch-21","price":"53,09€"}],"slug":"abu-garcia-orra-predator-spinning-rod---premium-caa-de-pescar-para-los-pescadore"},{"title":"Mitchell Avocet Black","rating":4.2,"image":"https://m.media-amazon.com/images/I/61QCz0pfArL._AC_SL1500_.jpg","badge":"−34%","badgeColor":"#F59E0B","scores":{"Freno":80,"Robustez":82,"Precio":94,"Carpa":90},"stores":[{"name":"Amazon","url":"https://www.amazon.es/dp/B0789PHHTJ?th=1&psc=1&tag=pescatch-21","price":"29,49€"}],"slug":"mitchell-avocet-black-edition-carrete-de-carpa-y-bagre"},{"title":"PENN Combat III","rating":4.3,"image":"https://m.media-amazon.com/images/I/61rLu5BPLNL._AC_SL1500_.jpg","badge":"−33%","badgeColor":"#F59E0B","scores":{"Versatilidad":90,"Freno":84,"Sal":86,"Precio":88},"stores":[{"name":"Amazon","url":"https://www.amazon.es/dp/B0BDS3B7CR?th=1&psc=1&tag=pescatch-21","price":"60,59€"}],"slug":"penn-combat-iii---carrete-giratorio-de-agua-salada---carrete-verstil-de-pesca-ma"},{"title":"Daiwa Fuego LT","rating":4.7,"image":"https://m.media-amazon.com/images/I/61eDeU+OrFL._AC_SL1500_.jpg","badge":"−19%","badgeColor":"#F59E0B","scores":{"Suavidad":92,"Ligereza":94,"Freno":82,"Precio":86},"stores":[{"name":"Amazon","url":"https://www.amazon.es/dp/B0CTKCDGJY?th=1&psc=1&tag=pescatch-21","price":"95,00€"}],"slug":"daiwa-fuego-lt-spinning-reel-size-1000-6000-lightweight-zaion-v-carbon-body-aird"},{"title":"PENN Spinfisher VII","rating":4.5,"image":"https://m.media-amazon.com/images/I/71itlOhrnOL._AC_SL1500_.jpg","badge":"−26%","badgeColor":"#F59E0B","scores":{"Sal":94,"Freno":92,"Robustez":90,"Precio":74},"stores":[{"name":"Amazon","url":"https://www.amazon.es/dp/B0CDLWBPN4?th=1&psc=1&tag=pescatch-21","price":"126,39€"}],"slug":"penn-spinfisher-vii-carrete-giratorio-live-liner-y-longcast-carrete-para-pesca-e"},{"title":"Shakespeare Sigma vadeador","rating":4.3,"image":"https://m.media-amazon.com/images/I/41nzMOBOudL._AC_SL1500_.jpg","badge":"−18%","badgeColor":"#F59E0B","scores":{"Impermeabilidad":88,"Comodidad":80,"Precio":90,"Abrigo":82},"stores":[{"name":"Amazon","url":"https://www.amazon.es/dp/B00FZ08FUM?th=1&psc=1&tag=pescatch-21","price":"65,49€"}],"slug":"shakespeare-sigma-vadeador-de-pesca-con-botas"},{"title":"Vicloon kit de señuelos","rating":4.5,"image":"https://m.media-amazon.com/images/I/81pyRdk+hYL._AC_SX679_.jpg","badge":"Precio de ficha","badgeColor":"#22C55E","scores":{"Variedad":90,"Precio":96,"Acabado":74,"Versatilidad":84},"stores":[{"name":"Amazon","url":"https://www.amazon.es/dp/B0FVSYNCBT?th=1&psc=1&tag=pescatch-21","price":"12,10€"}],"slug":"vicloon-kits-de-seuelos-pescakits-de-seuelos-artificialeskits-de-seuelos-pesca-a"}] -->

## Los 9, uno a uno

### 1. Mitchell MX2 6000

<!--PRODUCT_IMG:1-->

Mitchell MX2 6000

**Pros:** El descuento más gordo de la lista: 40,99€ frente a 69,99€, un −41% que está en la ficha. Es un 6000 de agua salada con cuerpo y rotor de grafito, 5+1 rodamientos de acero inoxidable y acabado anticorrosión. Para playa, espigón o barca es un carrete que no te da miedo mojar, y el pomo grande de la talla 6000 ayuda cuando toca recoger con fuerza. 4,5★ con 201 valoraciones. **Contras:** El grafito flexa más que un cuerpo de aluminio bajo carga fuerte. Y un 6000 no es un carrete fino: para lubina en río o spinning ligero, mejor un 2500-3000.

### 2. PENN Surfblaster III

<!--PRODUCT_IMG:2-->

PENN Surfblaster III

**Pros:** 99,99€ frente a 159,99€ (−38%) por un carrete diseñado para lanzar lejos: bobina cónica, oscilación lenta y 5 rodamientos sellados. El freno HT-100 de PENN es de los que aguantan sin cristalizarse, y el cuerpo está pensado para surf, playa y roca. Si lanzas plomo de verdad, esta es la compra de la semana. 4,5★ con 251 valoraciones. **Contras:** Sigue siendo un carrete grande y pesado; para spinning ligero desde orilla sobra. Y a 99,99€ no es una compra impulsiva: es inversión.

### 3. Abu Garcia ORRA Predator

<!--PRODUCT_IMG:3-->

Abu Garcia ORRA Predator

**Pros:** 53,09€ frente a 79,99€ (−34%) por una caña de carbono 24T de acción moderadamente rápida, pensada para depredadores de agua dulce y salada. El portacarretes WTS con construcción "blank touch" deja el blank casi en la mano, y las guías antienredos de acero inoxidable ayudan en lances con viento. Mango de corcho, que para sesiones largas sigue siendo lo más cómodo. 4,4★ con 112 valoraciones. **Contras:** Es una caña sensible, no un palo para levantar peces por el aire; trabaja con el freno. Y conviene mirar bien la talla y el peso de lance en la ficha antes de comprar, porque hay varias versiones.

### 4. Mitchell Avocet Black

<!--PRODUCT_IMG:4-->

Mitchell Avocet Black

**Pros:** 29,49€ frente a 44,99€ (−34%) por un carrete de carpa con freno de bobina libre, el sistema que te deja el cebo suelto con el freno abierto y cerrar en el picado. Por menos de 30 € es la forma más barata de montar una caña de carpa sin comprar un carrete de spinning y adaptarlo. 4,2★ con 534 valoraciones: no es un carrete de gama alta, pero hay mucha gente usándolo. **Contras:** El freespool y el peso lo hacen torpe para lanzar señuelos; si no pescas a carpa, no es tu carrete. Y el freno es básico: para peces grandes, sube de gama.

### 5. PENN Combat III

<!--PRODUCT_IMG:5-->

PENN Combat III

**Pros:** 60,59€ frente a 89,90€ (−33%) por el carrete que PENN vende como "todo uso" de agua salada: barco, kayak, orilla, spinning, jigging y surf. Es el punto medio de la lista: más robusto que un carrete de entrada y mucho más barato que un Spinfisher, con el freno HT-100 de la casa. Si quieres un solo carrete para casi todo el año, este es el candidato. 4,3★ con 156 valoraciones. **Contras:** No está sellado como el Spinfisher; para mojarlo todos los días en roca, mejor subir. Y el cuerpo de grafito no es un carrete para pelear con bichos grandes desde embarcación.

### 6. Daiwa Fuego LT

<!--PRODUCT_IMG:6-->

Daiwa Fuego LT

**Pros:** 95,00€ frente a 117,78€ (−19%) por uno de los carretes ligeros más interesantes de Daiwa: cuerpo ZAION V, rotor AIRDRIVE y eje MAGSEALED. Tecnología de gama alta bajada a precio medio, y un peso que se agradece en sesiones de spinning de muchas horas. La talla 2500 es la polivalente para lubina, trucha y perca. 4,7★ con 64 valoraciones. **Contras:** La ficha lo orienta a agua dulce; el MAGSEALED ayuda, pero no es un carrete IPX para sal pesada. Y quedan solo 3 unidades cuando escribimos esto.

### 7. PENN Spinfisher VII

<!--PRODUCT_IMG:7-->

PENN Spinfisher VII

**Pros:** 126,39€ frente a 169,99€ (−26%) por el carrete de agua salada más serio de la lista: sellado IPX5, engranajes CNC y freno HT-100. Es el que aguanta sal, arena y uso diario sin pedir permiso, y el que te llevas a roca o a barco cuando el día no es bonito. Si pescas en mar de verdad, el desembolso se recupera en años de servicio. 4,5★ con 295 valoraciones. **Contras:** Es el más caro y el más pesado de la lista. Para agua dulce o spinning ligero es matar moscas a cañonazos; ahí mejor el Fuego LT.

### 8. Shakespeare Sigma vadeador

<!--PRODUCT_IMG:8-->

Shakespeare Sigma vadeador

**Pros:** 65,49€ frente a 79,99€ (−18%) por un vadeador de pecho con botas, justo cuando empieza el frío de verdad. Es la prenda que separa pescar en diciembre de quedarse en casa: te permite entrar al agua sin mojarte y sin pasar frío en las piernas. 4,3★ con 902 valoraciones, que en ropa de pesca es un dato serio. **Contras:** Las botas de goma no son transpirables; si caminas mucho, acabarás con el pie sudado. Y no es un vadeador de neopreno para agua helada: para invierno duro, mira uno más grueso.

### 9. Vicloon kit de señuelos

<!--PRODUCT_IMG:9-->

Vicloon kit de señuelos

**Pros:** 12,10€ a precio de ficha, sin tachado: lo incluimos porque es la forma más barata de llenar la caja con variedad de cebos blandos, duros y accesorios para agua dulce y salada. Para alguien que empieza o para tener repuestos que no duelan si se pierden, cumple. 4,5★ con 110 valoraciones. **Contras:** No lleva descuento real, así que no es un chollo de Black Friday: es un precio justo. Los anzuelos y acabados son de gama básica; si pescas mucho, acabarás cambiando los triples.

## Conclusión: qué comprar según presupuesto

**Menos de 30 €:** el **Mitchell Avocet Black (29,49€)** si vas a carpa, o el **kit Vicloon (12,10€)** si lo que necesitas es llenar la caja. Para un carrete polivalente de verdad, el **Mitchell MX2 6000 (40,99€)** es el salto de calidad más barato de la lista.

**Entre 50 y 70 €:** el **PENN Combat III (60,59€)** es el mejor equilibrio para un solo carrete de mar, y la **caña ORRA Predator (53,09€)** es la compra si lo que te falta es la caña. El **vadeador Sigma (65,49€)** no es un capricho: es temporada.

**Más de 90 €:** el **Daiwa Fuego LT (95,00€)** si pescas fino y ligero, y el **PENN Surfblaster III (99,99€)** si lanzas desde playa. El **Spinfisher VII (126,39€)** es el que compras una vez y te dura años de sal.

Una nota: los precios de esta lista están comprobados hoy, 23 de noviembre. En Black Friday pueden bajar más o volver a subir; la ficha de PesCatch y el enlace de Amazon muestran siempre el precio vigente.

## FAQ

### ¿Los descuentos son reales?

Sí. Ocho de los nueve llevan el tachado de la propia ficha de Amazon, comprobado uno a uno esta mañana: MX2 6000 (69,99€ a 40,99€), Surfblaster III (159,99€ a 99,99€), ORRA Predator (79,99€ a 53,09€), Avocet Black (44,99€ a 29,49€), Combat III (89,90€ a 60,59€), Fuego LT (117,78€ a 95,00€), Spinfisher VII (169,99€ a 126,39€) y Sigma (79,99€ a 65,49€). El noveno, el kit Vicloon, se publica a precio de ficha porque no tiene descuento: preferimos decirlo antes que inventar un porcentaje.

### ¿Por qué no hay AliExpress en la lista?

Porque no hemos podido verificar los precios de ficha hoy: AliExpress sigue bloqueando el acceso con su muro anti-bot. Publicar un precio que no hemos comprobado es la forma más rápida de perder la confianza, así que esta semana la lista es solo de Amazon.

### ¿Los precios pueden cambiar durante el Black Friday?

Sí, y de hecho cambian. Están verificados el 23 de noviembre de 2026 contra la página de cada producto. Si el precio se mueve, la ficha de PesCatch se actualiza con el refresco y el enlace de Amazon siempre muestra el precio vigente. Si ves una diferencia grande, avísanos y lo revisamos.

### ¿Qué carrete elijo para empezar en el mar?

Un 2500-3000 para spinning ligero desde orilla, y un 6000-7000 si vas a lanzar plomo o pescar desde barca. El **Combat III** es el punto medio si quieres un solo carrete, el **Surfblaster III** si tu pesca es lance largo y el **Spinfisher VII** si vas a mojarlo en serio. El **MX2 6000** es la opción barata para empezar en playa.

### ¿Merece la pena comprar en Black Friday?

Solo si el precio es real. Un "−50%" sobre un PVPR inflado no es un chollo. En esta lista todos los porcentajes salen del tachado de Amazon, no de un precio recomendado inventado, y el único producto sin descuento lo dice claro.`

async function main() {
  const existing = await getPostBySlug(slug)
  if (existing) {
    console.log(`Ya existe el post ${slug} (${existing.status}). No se toca.`)
    return
  }

  const post = await createPost({
    title: 'Chollos de pesca para Black Friday 2026: 9 fichas comprobadas (hasta −41%)',
    slug,
    excerpt: 'Nueve fichas de Amazon verificadas hoy: Mitchell MX2 6000 al −41%, PENN Surfblaster III al −38%, caña ORRA Predator al −34%, Avocet Black, Combat III, Fuego LT, Spinfisher VII, vadeador Sigma y un kit de señuelos a precio de ficha.',
    content,
    featuredImage: 'https://m.media-amazon.com/images/I/716e1cd7CzL._AC_SL1500_.jpg',
    author: 'PesCatch',
    category: 'Guias',
    tags: ['black friday', 'chollos', 'ofertas', 'descuentos', 'carretes', 'cañas', 'ropa', 'penn', 'daiwa', 'mitchell', 'abu garcia'],
    relatedAsins: ['B0CDLY1JP7', 'B08MPM7SC9', 'B0DFRJRN6X', 'B0789PHHTJ', 'B0BDS3B7CR', 'B0CTKCDGJY', 'B0CDLWBPN4', 'B00FZ08FUM', 'B0FVSYNCBT'],
    status: 'draft',
    metaTitle: 'Chollos de pesca Black Friday 2026: hasta −41%',
    metaDescription: 'Nueve fichas de Amazon comprobadas para Black Friday: MX2 6000 −41%, Surfblaster III −38%, ORRA Predator −34%, Fuego LT, Spinfisher VII y vadeador Sigma.',
    canonicalUrl: '',
    focusKeyword: 'chollos pesca black friday',
    publishedAt,
  })

  console.log(`Creado ${post.slug} (${post.status}, hidden=${post.hidden}, publishedAt=${post.publishedAt})`)
  console.log(`Longitud del contenido: ${post.content.length}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
