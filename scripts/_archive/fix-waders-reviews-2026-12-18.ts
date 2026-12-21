// PROPÓSITO: actualizar los recuentos de valoraciones de la guía de vadeadores con lo verificado
// el 18-dic-2026 (precios sin cambios; solo suben los recuentos de Amazon).
// FECHA: 2026-12-18
// Uso: npx tsx scripts/_archive/fix-waders-reviews-2026-12-18.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'

const prodEnv = config({ path: '.env.vercel' }).parsed || {}
for (const [k, v] of Object.entries(prodEnv)) {
  if (v !== '' && process.env[k] === undefined) process.env[k] = v
}

const SLUG = 'vadeadores-pesca-invierno-neopreno-transpirable'
const REVIEW_UPDATES: Array<{ slug: string; reviews: number; expect: [string, string][] }> = [
  { slug: 'shakespeare-sigma-vadeador-de-pesca-con-botas', reviews: 909, expect: [['905', '909']] },
  { slug: 'abu-garcia-vadeador-de-neopreno-con-botas-vadeador-de-pecho-impermeable-para-agu', reviews: 115, expect: [['(110)', '(115)'], ['110 valoraciones', '115 valoraciones']] },
  { slug: 'bassdash-vadeador-de-pesca-3d-con-botas-nylon-resistente', reviews: 1287, expect: [['1.284', '1.287']] },
]

async function main() {
  const apply = process.argv.includes('--apply')
  const local = createClient({ url: 'file:data/pescatch.db' })
  const prod = createClient({ url: process.env.TURSO_DATABASE_URL!, authToken: process.env.TURSO_AUTH_TOKEN })

  const row = (await local.execute({ sql: 'SELECT content FROM posts WHERE slug = ?', args: [SLUG] })).rows[0]
  if (!row) throw new Error(`No existe el post ${SLUG}`)
  let content = String(row.content)

  const changes: Array<{ from: string; to: string; count: number }> = []
  for (const u of REVIEW_UPDATES) {
    for (const [from, to] of u.expect) {
      const re = from.startsWith('(')
        ? new RegExp(from.replace(/[()]/g, '\\$&'), 'g')
        : new RegExp(from.replace(/[.]/g, '\\.'), 'g')
      const count = (content.match(re) || []).length
      if (count === 0) throw new Error(`No se encuentra "${from}" en el contenido`)
      changes.push({ from, to, count })
      content = content.replace(re, to)
    }
  }

  console.log('=== fix-waders-reviews', apply ? 'APPLY' : 'DRY-RUN', '===')
  for (const c of changes) console.log(`  "${c.from}" → "${c.to}" ×${c.count}`)
  console.log('Longitud:', String(row.content).length, '→', content.length)

  if (!apply) {
    console.log('\n[DRY-RUN] Usa --apply para escribir en local y Turso.')
    local.close()
    prod.close()
    return
  }

  for (const [name, db] of [['local', local], ['turso', prod]] as const) {
    const r = await db.execute({ sql: 'UPDATE posts SET content = ?, updatedAt = ? WHERE slug = ?', args: [content, new Date().toISOString(), SLUG] })
    console.log(name, 'post actualizado:', r.rowsAffected)
    for (const u of REVIEW_UPDATES) {
      const d = await db.execute({ sql: 'UPDATE deals SET reviewCount = ? WHERE slug = ?', args: [u.reviews, u.slug] })
      console.log(name, u.slug.slice(0, 45), '→ reviewCount', u.reviews, '| filas:', d.rowsAffected)
    }
  }

  local.close()
  prod.close()
}

main().catch((e) => { console.error(e); process.exit(1) })
