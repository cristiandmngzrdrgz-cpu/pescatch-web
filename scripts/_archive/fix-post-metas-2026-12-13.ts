// PROPÓSITO: normalizar metas de posts y cerrar los 4 huecos de SEO on-page.
//   - Quita el sufijo "| PesCatch" / "| PesCatch Blog" del metaTitle guardado
//     (el layout ya lo añade: salía "… | PesCatch | PesCatch").
//   - Rellena metaTitle/metaDescription/focusKeyword de los 4 posts con huecos.
// FECHA: 2026-12-13
// Uso: npx tsx scripts/_archive/fix-post-metas-2026-12-13.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'
import path from 'path'

const prodEnv = config({ path: '.env.vercel' }).parsed || {}
for (const [k, v] of Object.entries(prodEnv)) {
  if (v !== '' && process.env[k] === undefined) process.env[k] = v
}

type PostRow = { id: string; slug: string; metaTitle: string | null; metaDescription: string | null; focusKeyword: string | null }

const EXPLICIT: Record<string, { metaTitle: string; metaDescription: string; focusKeyword: string }> = {
  'como-elegir-equipo-pesca': {
    metaTitle: 'Cómo elegir equipo de pesca sin tirar el dinero (2026)',
    metaDescription:
      'Qué caña, carrete y línea necesitas según dónde y qué pescas, con precios reales y modelos concretos que funcionan. Guía honesta, sin tecnicismos.',
    focusKeyword: 'cómo elegir equipo de pesca',
  },
  'mejores-senuelos-spinning-2026': {
    metaTitle: 'Mejores señuelos de spinning 2026: 5 con precio real',
    metaDescription:
      'Cinco señuelos de spinning a precio actualizado: Rapala Original, YO-ZURI Crystal, Realure y minnows de AliExpress. Pros, contras y dónde comprar.',
    focusKeyword: 'mejores señuelos spinning',
  },
  'mejores-senuelos-eging-baratos-2026': {
    metaTitle: 'Mejores señuelos eging baratos 2026',
    metaDescription:
      '5 señuelos de eging baratos que funcionan: Rapala Original, Realure 3D, Vicloon goma y YO-ZURI Deep Diver. Comparativa honesta por menos de 14 €.',
    focusKeyword: 'señuelos eging baratos',
  },
  'mejores-carretes-baratos-aliexpress-2026': {
    metaTitle: 'Los 5 mejores carretes baratos de AliExpress 2026',
    metaDescription:
      'Comparativa de los 5 mejores carretes baratos de AliExpress 2026: precio, tallas, pros y contras para elegir sin arrepentirte. Enlaces de afiliado.',
    focusKeyword: 'carretes baratos AliExpress',
  },
  // Los siguientes solo recortan la descripción: al pasar de ~160 caracteres Google
  // cortaba la última idea de la frase.
  'mejor-carrete-spinning-100-2026': {
    metaTitle: 'Mejor carrete spinning <100€ 2026: 6 opciones probadas',
    metaDescription:
      'Los 6 mejores carretes de spinning por menos de 100 €: Mx1, Crossfire LT, Sienna, Ninja LT, Revros LT y Sahara FJ, con precios y pros reales.',
    focusKeyword: 'mejor carrete spinning',
  },
  'mejores-cajas-mochilas-pesca-2026': {
    metaTitle: 'Mejores cajas y mochilas de pesca 2026: 3 cajas + 2 mochilas',
    metaDescription:
      'Cajas y mochilas de pesca 2026: 3 cajas (Plano 3450 9,99 €, EDGE 3600, Flambeau) y 2 mochilas (MATEIN 45L y Daiwa Carryall 40L). Precios verificados.',
    focusKeyword: 'cajas y mochilas de pesca',
  },
  'mejores-poteras-egi-calamar-2026': {
    metaTitle: 'Mejores poteras de eging 2026: guía para pescar calamares',
    metaDescription:
      'Las 5 mejores poteras para eging en 2026: Yamashita, Daiwa, Seika y Hart. Precios reales, tallas 3.5, colores Keimura/Glow y recomendación por presupuesto.',
    focusKeyword: 'mejores poteras eging',
  },
  'kit-completo-empezar-pescar-2026': {
    metaTitle: 'Kit completo para empezar a pescar 2026: caña, carrete y señuelos',
    metaDescription:
      'El kit de pesca para empezar en 2026: caña + carrete + señuelos por presupuesto. Precios actualizados, errores de principiante y FAQ para no pagar de más.',
    focusKeyword: 'kit completo para empezar a pescar',
  },
  'mejores-carretes-surfcasting-2026': {
    metaTitle: 'Los mejores carretes de surfcasting de 2026',
    metaDescription:
      'Carretes de surfcasting con precios reales: Ultegra 14000, PENN Surfblaster III, Ninja LT 6000, MX2, Sienna y Joinus. Tamaño, freno y resistencia salada.',
    focusKeyword: 'mejores carretes surfcasting',
  },
}

function stripSuffix(title: string): string {
  return title.replace(/\s*\|\s*PesCatch(?:\s+Blog)?\s*$/i, '').trim()
}

async function main() {
  const apply = process.argv.includes('--apply')
  const local = createClient({ url: 'file:///' + path.resolve('data', 'pescatch.db').replace(/\\/g, '/') })
  const prod = process.env.TURSO_DATABASE_URL
    ? createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN })
    : null

  const rows = (await local.execute('SELECT id, slug, metaTitle, metaDescription, focusKeyword FROM posts')).rows as unknown as PostRow[]

  const updates: Array<{ slug: string; metaTitle: string; metaDescription: string; focusKeyword: string }> = []

  for (const row of rows) {
    const explicit = EXPLICIT[row.slug]
    const currentTitle = row.metaTitle ?? ''
    const currentDesc = row.metaDescription ?? ''
    const currentKeyword = row.focusKeyword ?? ''

    let metaTitle = explicit ? explicit.metaTitle : stripSuffix(currentTitle)
    let metaDescription = explicit ? explicit.metaDescription : currentDesc
    const focusKeyword = explicit ? explicit.focusKeyword : currentKeyword

    if (!metaTitle) continue // sin título no se inventa nada aquí

    if (metaTitle === currentTitle && metaDescription === currentDesc && focusKeyword === currentKeyword) continue

    updates.push({ slug: row.slug, metaTitle, metaDescription, focusKeyword })
  }

  console.log(`=== fix-post-metas (${apply ? 'APPLY' : 'DRY-RUN'}) — ${updates.length} posts a actualizar ===`)
  for (const u of updates) {
    console.log(`\n[${u.slug}]`)
    console.log(`  T: ${u.metaTitle} (${u.metaTitle.length})`)
    console.log(`  D: ${u.metaDescription.slice(0, 90)}${u.metaDescription.length > 90 ? '…' : ''} (${u.metaDescription.length})`)
    console.log(`  K: ${u.focusKeyword || '—'}`)
  }

  if (!apply) {
    console.log('\n[DRY-RUN] Añade --apply para escribir en local y Turso.')
    return
  }

  for (const u of updates) {
    await local.execute({
      sql: 'UPDATE posts SET metaTitle = ?, metaDescription = ?, focusKeyword = ? WHERE slug = ?',
      args: [u.metaTitle, u.metaDescription, u.focusKeyword, u.slug],
    })
  }
  console.log(`\nLocal actualizado: ${updates.length}`)

  if (prod) {
    let mirrored = 0
    for (const u of updates) {
      const r = await prod.execute({
        sql: 'UPDATE posts SET metaTitle = ?, metaDescription = ?, focusKeyword = ? WHERE slug = ?',
        args: [u.metaTitle, u.metaDescription, u.focusKeyword, u.slug],
      })
      mirrored += r.rowsAffected
    }
    console.log(`Turso actualizado por slug: ${mirrored}`)
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
