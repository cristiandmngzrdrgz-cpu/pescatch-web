// PROPÓSITO: crear el post de invierno "vadeadores: neopreno vs transpirable" con 6 fichas
// verificadas el 8-dic-2026. Se deja en draft/hidden para publicar la semana del 15-dic.
// También corrige el rating del vadeador AE de 3 capas y restaura el enlace de afiliado del JEERKOOL.
// FECHA: 2026-12-08
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'

const APPLY = process.argv.includes('--apply')
const SLUG = 'vadeadores-pesca-invierno-neopreno-transpirable'

const prodEnv = config({ path: '.env.vercel' }).parsed || {}
for (const [k, v] of Object.entries(prodEnv)) {
  if (v !== '' && process.env[k] === undefined) process.env[k] = v
}

const JEERKOOL_AFF =
  'https://s.click.aliexpress.com/s/fwx308cRD9Eny963e3KDdYxyIpNj8TXVr7saiF9Um5rMUg1kZtJALLnfa2LNXtiVgnxdD8Og6MmvwBoxhnSYQGM6r0c08U4TfX8DFGo7vviCuu3q62Q60OAhRZcqm3G8PtwM69xY7TOEWRrvulP5ukZQ4uQbBBtaVsdr6EffAqVmp3O5GyUANU2DoA3dJufNhDfh7KOlLgKIvRVhDxRESHLmea6fTE26gLUqKEUuuizJiLENrCbax94DZHDu8WhaXMN8fDE1HOLt4j1KZUcj471WKjwUetmKqCDemLAiy5b69oKqnJvrirbMP4dWVZgfoxqQXhUQXcxDhPhoOsIXintg4fxyRpUqrvb0UrxjyFgtI29jflkl5qiJXBJ69SL72dDVjwbplV1bt2n9IcBuIxBWS0Gbdb0j7y1hfetofrrdIVR7QnXvMHsGKqqo0QtDkqW6mkp9gUGBFZb2i118QgfWNXyQjkQdtgjsggzKwL2VcXAHELrcaqPCRdcVoJmscwo5TO2AffbMhDcBrlDIceI5Tt3iZkMQ3QB45kzZvp0X5YVwwaOVW1ZNYHxaQchK6zYGfO2M8hmuVxSWbA4oGasNKFAQeooel0RqXK4bEXoRy4t2GGJwBi9jKr2eVOdawdbZ6Z8g93FJHxd6PH1umk3HJiF0lz9dS8ubKMqbaqndynl3VqejcEzNBOig5tEJYKM7oidYenEgdW1VAWskPVyOJtTVTlRPML6uwqUfR3LWRwKL52jKflgBy4SODH8kIr6LMz5NMqyeKKCqcpVAR9AgJPiz3GscgDqTw12U8JE1PwA6YmLVuLyGQdDS94tSuwPhKLh99oMTVPNfRcaIOsF84n7Wfcto7atXx0kSSjwpoyXd6PW2AldKlIcjT7qAX4lBUn0FI5xxzxd5wjLKKy7iUxiDQGWzOjnoq9GzCze2U0MJY4IlE7bMCHbX5m5zqSxWyFk5fI47iZBG2n'

const SH = {
  slug: 'shakespeare-sigma-vadeador-de-pesca-con-botas',
  asin: 'B00FZ08FUM',
  title: 'Shakespeare Sigma',
  rating: 4.3,
  reviews: 905,
  price: '79,99',
  image: 'https://m.media-amazon.com/images/I/41nzMOBOudL._AC_UL320_.jpg',
  badge: 'Más probado',
  badgeColor: '#22C55E',
  scores: { Abrigo: 92, Transpirabilidad: 35, Comodidad: 80, Precio: 92 },
}
const DAM = {
  slug: 'dam-break-point-vadeador-de-neopreno-4-mm-con-tacos',
  asin: 'B093YC62T5',
  title: 'DAM Break-Point',
  rating: 0,
  reviews: 0,
  price: '78,23',
  image: 'https://m.media-amazon.com/images/I/41oIkQyNmLL._AC_SX679_.jpg',
  badge: 'Más barato',
  badgeColor: '#F59E0B',
  scores: { Abrigo: 93, Transpirabilidad: 30, Comodidad: 74, Precio: 95 },
}
const ABU = {
  slug: 'abu-garcia-vadeador-de-neopreno-con-botas-vadeador-de-pecho-impermeable-para-agu',
  asin: 'B0DVZDMBCJ',
  title: 'Abu Garcia',
  rating: 4.2,
  reviews: 110,
  price: '94,99',
  image: 'https://m.media-amazon.com/images/I/61TQfx5BF5L._AC_SX679_.jpg',
  badge: 'Mejor agarre',
  badgeColor: '#3B82F6',
  scores: { Abrigo: 94, Transpirabilidad: 32, Comodidad: 84, Precio: 84 },
}
const AE3 = {
  slug: 'vadeador-pesca-impermeable-transpirable-3-capas_aliexpress',
  asin: '',
  title: 'Vadeador 3 capas',
  rating: 4.6,
  reviews: 153,
  price: '70,39',
  image: 'https://ae-pic-a1.aliexpress-media.com/kf/S73dedb07d359423d9440e5808f734b83k.jpg',
  badge: 'Único descuento',
  badgeColor: '#EF4444',
  scores: { Abrigo: 62, Transpirabilidad: 88, Comodidad: 82, Precio: 96 },
}
const RAP = {
  slug: 'raprance-vadeador-de-pesca-transpirable',
  asin: 'B0DKFLXF2Y',
  title: 'Raprance',
  rating: 4.3,
  reviews: 34,
  price: '89,99',
  image: 'https://m.media-amazon.com/images/I/51+mi09E-XL._AC_SX679_.jpg',
  badge: 'Para caminar',
  badgeColor: '#8B5CF6',
  scores: { Abrigo: 64, Transpirabilidad: 90, Comodidad: 84, Precio: 84 },
}
const BASS = {
  slug: 'bassdash-vadeador-de-pesca-3d-con-botas-nylon-resistente',
  asin: 'B08NPCB5JV',
  title: 'Bassdash 3D',
  rating: 4.2,
  reviews: 1280,
  price: '119,98',
  image: 'https://m.media-amazon.com/images/I/61x8cyyoITL._AC_SX679_.jpg',
  badge: 'Más duradero',
  badgeColor: '#0EA5E9',
  scores: { Abrigo: 85, Transpirabilidad: 40, Comodidad: 76, Precio: 66 },
}

const content = `# Vadeadores para pescar en invierno: neopreno o transpirable

> El agua en diciembre está entre 6 y 9 °C en la mayoría de ríos y embalses. A la que te metes hasta la cintura, el frío te llega a las piernas antes que a las manos, y el vadeador decide si aguantas la tarde o te vas a casa en una hora. La duda no es qué marca es mejor: es si te conviene un neopreno de 4 mm o un transpirable de 3 capas. Hemos verificado seis modelos disponibles hoy, 8 de diciembre, entre 70,39 € y 119,98 €. Solo uno lleva descuento real; el resto va a precio de ficha y así lo contamos.

## Neopreno o transpirable: la decisión de verdad

**Neopreno de 4 mm.** Mantiene el calor aunque te mojes: el material atrapa una capa de agua que el cuerpo calienta. Es lo que quieres si el agua está fría, si pescas desde barco o si vas a estar más tiempo parado que andando. El precio es que no transpira: si caminas media hora con él puesto, sudas. Y pesa.

**Transpirable de 3 capas.** Deja salir el vapor y pesa bastante menos. Necesita capas debajo —mallas térmicas y un forro— y funciona mejor cuanto más te mueves: ríos, arroyos, kilómetros de orilla. El límite es el viento y el tiempo dentro del agua: si te quedas quieto en un charco a 5 °C, el neopreno gana.

**Botas: incorporadas o calcetín.** Los vadeadores con bota incorporada (bootfoot) son más baratos y te los pones en un minuto. Los de calcetín (stockingfoot) andan mejor, secan antes y te dejan elegir bota, pero suman 60-100 € al presupuesto.

## Tabla comparativa

| Modelo | Tipo | Precio | Valoración | Para quién |
|--------|------|--------|------------|------------|
| Shakespeare Sigma | Neopreno 4 mm + botas | 79,99 € | 4,3★ (905) | El neopreno más probado |
| DAM Break-Point | Neopreno 4 mm + tacos | 78,23 € | Sin valoraciones | El más barato, con tacos |
| Abu Garcia | Neopreno 4 mm + fieltro | 94,99 € | 4,2★ (110) | Mejor agarre en roca mojada |
| Vadeador 3 capas | Transpirable + calcetín | 70,39 € | 4,6★ (153) | El único con descuento real |
| Raprance | Transpirable + calcetín 4 mm | 89,99 € | 4,3★ (34) | Para caminar y vadear |
| Bassdash 3D | Nylon/PVC + botas | 119,98 € | 4,2★ (1.280) | El más duradero y vendido |

<!-- PRODUCTS_DATA: ${JSON.stringify([
  {
    title: SH.title,
    rating: SH.rating,
    image: SH.image,
    badge: SH.badge,
    badgeColor: SH.badgeColor,
    scores: SH.scores,
    stores: [{ name: 'Amazon', url: `https://www.amazon.es/dp/${SH.asin}?th=1&psc=1&tag=pescatch-21`, price: `${SH.price}€` }],
    slug: SH.slug,
  },
  {
    title: DAM.title,
    rating: DAM.rating,
    image: DAM.image,
    badge: DAM.badge,
    badgeColor: DAM.badgeColor,
    scores: DAM.scores,
    stores: [{ name: 'Amazon', url: `https://www.amazon.es/dp/${DAM.asin}?th=1&psc=1&tag=pescatch-21`, price: `${DAM.price}€` }],
    slug: DAM.slug,
  },
  {
    title: ABU.title,
    rating: ABU.rating,
    image: ABU.image,
    badge: ABU.badge,
    badgeColor: ABU.badgeColor,
    scores: ABU.scores,
    stores: [{ name: 'Amazon', url: `https://www.amazon.es/dp/${ABU.asin}?th=1&psc=1&tag=pescatch-21`, price: `${ABU.price}€` }],
    slug: ABU.slug,
  },
  {
    title: AE3.title,
    rating: AE3.rating,
    image: AE3.image,
    badge: AE3.badge,
    badgeColor: AE3.badgeColor,
    scores: AE3.scores,
    stores: [{ name: 'AliExpress', url: '%%AE3_URL%%', price: `${AE3.price}€` }],
    slug: AE3.slug,
  },
  {
    title: RAP.title,
    rating: RAP.rating,
    image: RAP.image,
    badge: RAP.badge,
    badgeColor: RAP.badgeColor,
    scores: RAP.scores,
    stores: [{ name: 'Amazon', url: `https://www.amazon.es/dp/${RAP.asin}?th=1&psc=1&tag=pescatch-21`, price: `${RAP.price}€` }],
    slug: RAP.slug,
  },
  {
    title: BASS.title,
    rating: BASS.rating,
    image: BASS.image,
    badge: BASS.badge,
    badgeColor: BASS.badgeColor,
    scores: BASS.scores,
    stores: [{ name: 'Amazon', url: `https://www.amazon.es/dp/${BASS.asin}?th=1&psc=1&tag=pescatch-21`, price: `${BASS.price}€` }],
    slug: BASS.slug,
  },
])} -->

## Los seis, uno a uno

### 1. Shakespeare Sigma — el neopreno más probado

<!--PRODUCT_IMG:1-->

Shakespeare Sigma

79,99 € por un vadeador de neopreno de 4 mm con botas incorporadas, fabricado por Pure Fishing. Es el que tiene más opiniones de la lista: 4,3★ con 905 valoraciones, y en una prenda que se rompe por las costuras eso no es un detalle. Si no quieres pensar, es el que compraría: precio de gama baja, marca que lleva décadas haciendo vadeadores y recambios fáciles de encontrar. **Contras:** el neopreno da calor de más si caminas; las botas no son de fieltro, así que en roca lisa mojada agradecerás un bastón. Sin tachado: 79,99 € es el precio de la ficha.

### 2. DAM Break-Point — el más barato

<!--PRODUCT_IMG:2-->

DAM Break-Point

78,23 € por un neopreno de 4 mm con suela de tacos, pensado para pesca de depredadores y sesiones de agua fría. Pesa 3,46 kg, así que no es un vadeador para caminar diez kilómetros: es para vadear, pescar y volver. **Contras:** todavía no tiene valoraciones en Amazon, y eso siempre es una incógnita; los tacos agarran en barro y hierba, pero en roca lisa el fieltro del Abu Garcia es mejor. Es el más barato de los neoprenos y por eso está aquí.

### 3. Abu Garcia — el mejor agarre

<!--PRODUCT_IMG:3-->

Abu Garcia

94,99 € por un neopreno de 4 mm con costuras selladas, rodilleras reforzadas, tirantes con hebillas de liberación rápida y botas con suela de fieltro. El fieltro es el mejor agarre que vas a encontrar en roca mojada y en losas de río, y por eso cuesta más que el Shakespeare. 4,2★ con 110 valoraciones. **Contras:** el fieltro se gasta y está prohibido en algunas aguas por normativa anti-especies invasoras; comprueba las reglas de tu coto antes de comprarlo. Sin tachado.

### 4. Vadeador de 3 capas — el único con descuento real

<!--PRODUCT_IMG:4-->

Vadeador 3 capas

70,39 € es el precio más bajo de la lista y el único con descuento real: la ficha marca 76,66 € como precio anterior, un 8 %. Es un vadeador de pecho de 3 capas transpirables, con 4,6★ y 153 valoraciones, la cifra más alta entre los transpirables. **Contras:** viene de fuera de la UE: revisa envío y posibles cargos de importación antes de pagar, y no esperes instrucciones en español. Comprueba en la ficha si la talla incluye bota o calcetín, porque el anuncio no lo deja claro.

### 5. Raprance — para el que camina

<!--PRODUCT_IMG:5-->

Raprance

89,99 € por un transpirable de 3 capas con calcetín de neopreno de 4 mm, protectores de grava, rodilleras y bolsillos. Es la opción para el que camina: pesa menos que un neopreno, seca rápido y te deja poner capas debajo. 4,3★ con 34 valoraciones. **Contras:** es stockingfoot, así que necesitas botas de vadeo aparte; con 34 opiniones todavía es un modelo joven. En agua muy fría y parado, un neopreno te dará más calor.

### 6. Bassdash 3D — el que aguanta

<!--PRODUCT_IMG:6-->

Bassdash 3D

119,98 € por un vadeador de nylon ripstop con recubrimiento de PVC, forro de malla, corte 3D en las rodillas y botas de PVC con dibujo profundo. Es el más caro y el más vendido: 4,2★ con 1.280 valoraciones. **Contras:** el PVC no transpira. En invierno te mantiene seco y corta el viento, pero si caminas vas a sudar; para eso están los transpirables. Es el que compraría si pesco entre zarzas y piedra y quiero que dure.

## Cómo elegir talla y botas

- **Talla con margen.** El neopreno va ceñido, pero no tirante: si dudas entre dos tallas, sube una. En transpirable deja sitio para mallas térmicas y un forro fino.
- **Fieltro o tacos.** El fieltro agarra en roca y losa mojada; los tacos, en barro y hierba. Si tu comunidad o coto prohíbe el fieltro, tira de tacos.
- **Cinturón de vadeo, siempre.** En corriente no es un accesorio: si entra agua por arriba, el cinturón evita que el vadeador se llene y te arrastre.
- **Capas debajo.** En transpirable, mallas térmicas y forro polar; en neopreno, una capa fina para que no roce.
- **No vadear solo.** Con agua a 7 °C, una caída sin compañía se complica en minutos. Bastón y chaleco si hay corriente.

## Qué comprar según tu caso

**Presupuesto mínimo y agua fría:** el Shakespeare Sigma (79,99 €) o el DAM (78,23 €) si quieres tacos. Los dos van a precio de ficha.

**Roca mojada y mar:** el Abu Garcia (94,99 €) por el fieltro. Si prohíben el fieltro, el DAM.

**Caminar mucho por río:** el Raprance (89,99 €) con botas de vadeo, o el de 3 capas (70,39 €) si quieres gastar menos.

**Que dure y no pensar:** el Bassdash (119,98 €). Es el más vendido y el que mejor aguanta zarzas y piedra.

**Si solo compras uno:** el Shakespeare Sigma. Es el equilibrio entre precio, calor y opiniones.

## FAQ

### ¿Neopreno o transpirable para pescar en invierno?

Neopreno si el agua está muy fría, pescas desde barco o vas a estar parado. Transpirable si caminas y te mueves: con capas debajo aguanta bien, pero el viento y el tiempo dentro del agua le pesan más.

### ¿Se puede usar un transpirable en enero?

Sí, con mallas térmicas y un forro. El límite no es el mes, es el tiempo que pases quieto dentro del agua y el viento que haga.

### ¿Fieltro o suela de tacos?

Fieltro para roca y losa mojada; tacos para barro, hierba y arena. Comprueba la normativa de tu coto: el fieltro está prohibido en algunas aguas.

### ¿Bootfoot o stockingfoot?

Bootfoot si quieres ponértelo y olvidarte. Stockingfoot si caminas mucho, quieres secar rápido y no te importa comprar botas de vadeo aparte.

### ¿Los descuentos son reales?

Hoy, 8 de diciembre, solo el vadeador de 3 capas lleva descuento real: 76,66 € → 70,39 € (−8 %). Los otros cinco van a precio de ficha, sin tachado. Si en tu visita aparece otro precio, es que ha cambiado después de la verificación.

### ¿Qué talla pido?

La de tu talla habitual con margen para capas. Mira la tabla del fabricante y, si estás entre dos, sube una en neopreno. En transpirable, la talla debe dejar sitio a las mallas.

Si lo que buscas son regalos, el [roundup de la semana 50](/blog/chollos-pesca-semana-50-2026) tiene siete fichas verificadas con precios de hoy.
`

async function main() {
  const local = createClient({ url: 'file:data/pescatch.db' })
  const prod = createClient({ url: process.env.TURSO_DATABASE_URL!, authToken: process.env.TURSO_AUTH_TOKEN })

  // URL de afiliado del vadeador AE de 3 capas (s.click real guardado en el deal).
  const aeRow = (await local.execute({ sql: 'SELECT affiliateUrl FROM deals WHERE slug = ?', args: [AE3.slug] })).rows[0]
  if (!aeRow) throw new Error(`No existe el deal ${AE3.slug}`)
  const finalContent = content.replace('%%AE3_URL%%', String(aeRow.affiliateUrl))

  console.log('Post:', SLUG)
  console.log('Caracteres:', finalContent.length)
  console.log('Productos:', 6)
  console.log('Menciones 8 %:', (finalContent.match(/8 %/g) || []).length)
  console.log('Menciones precio viejo 68,39:', (finalContent.match(/68,39/g) || []).length)
  console.log('Menciones Countdown:', (finalContent.match(/Countdown/gi) || []).length)

  if (!APPLY) {
    console.log('\nDry-run. Usa --apply para escribir.')
    local.close()
    prod.close()
    return
  }

  // 1) Rating real del vadeador AE de 3 capas (ficha: 4,6 con 153 valoraciones).
  const fixAe = "UPDATE deals SET rating = 4.6, reviewCount = 153 WHERE slug = 'vadeador-pesca-impermeable-transpirable-3-capas_aliexpress'"
  console.log('AE rating | local:', (await local.execute(fixAe)).rowsAffected, '| turso:', (await prod.execute(fixAe)).rowsAffected)

  // 2) Restaurar el enlace de afiliado del JEERKOOL (estaba en URL directa, sin comisión).
  const fixJeer = { sql: 'UPDATE deals SET affiliateUrl = ? WHERE slug = ?', args: [JEERKOOL_AFF, 'jeerkool-vadeador-pesca-mosca-pecho_aliexpress'] }
  console.log('JEERKOOL affiliate | local:', (await local.execute(fixJeer)).rowsAffected, '| turso:', (await prod.execute(fixJeer)).rowsAffected)

  // 3) Insertar el post en local (draft + hidden). Se publica con publish:post el día elegido.
  const existing = (await local.execute({ sql: 'SELECT id FROM posts WHERE slug = ?', args: [SLUG] })).rows[0]
  if (existing) {
    console.log('El post ya existe, no se inserta:', existing.id)
  } else {
    const now = new Date().toISOString()
    const id = `post_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
    await local.execute({
      sql: `INSERT INTO posts (id, title, slug, excerpt, content, featuredImage, author, category, tags, relatedAsins,
        publishedAt, createdAt, updatedAt, hidden, status, metaTitle, metaDescription, canonicalUrl, focusKeyword)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      args: [
        id,
        'Vadeadores para pescar en invierno: neopreno o transpirable',
        SLUG,
        'Seis vadeadores de 70,39 € a 119,98 € comparados con precios verificados: cuándo compensa el neopreno de 4 mm y cuándo el transpirable de 3 capas.',
        finalContent,
        ABU.image,
        'PesCatch',
        'Guias',
        JSON.stringify(['vadeadores', 'invierno', 'neopreno', 'transpirable', 'pesca', 'ropa', 'guia']),
        JSON.stringify([SH.asin, DAM.asin, ABU.asin, RAP.asin, BASS.asin]),
        '2026-12-16T09:00:00.000Z',
        now,
        now,
        1,
        'draft',
        'Vadeadores para pescar en invierno: neopreno vs transpirable',
        'Neopreno de 4 mm o transpirable de 3 capas: seis vadeadores de 70 a 120 € comparados, con precios verificados el 8 de diciembre.',
        '',
        'vadeadores para pescar en invierno',
      ],
    })
    console.log('Post insertado en local:', id)
  }

  local.close()
  prod.close()
}

main().catch((e) => { console.error(e); process.exit(1) })
