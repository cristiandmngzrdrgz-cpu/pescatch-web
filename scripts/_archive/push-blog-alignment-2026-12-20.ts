// PROPÓSITO: empujar a Turso los 30 posts alineados en local el 19-dic-2026
// (precios/ratings/descuentos + prosa, title, excerpt, metas). Solo esos slugs.
// FECHA: 2026-12-20
// Uso: npx tsx scripts/_archive/push-blog-alignment-2026-12-20.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import fs from 'fs'
import { createClient } from '@libsql/client'

const prodEnv = config({ path: '.env.vercel' }).parsed || {}
for (const [k, v] of Object.entries(prodEnv)) {
  if (v !== '' && !process.env[k]) process.env[k] = v
}

const BACKUP = 'temp/posts-backup-2026-12-19-pre-align.json'
const COLUMNS = ['title', 'excerpt', 'content', 'metaTitle', 'metaDescription', 'updatedAt'] as const

async function main() {
  const apply = process.argv.includes('--apply')
  const local = createClient({ url: 'file:data/pescatch.db' })
  const prod = createClient({ url: process.env.TURSO_DATABASE_URL!, authToken: process.env.TURSO_AUTH_TOKEN })

  const backup = JSON.parse(fs.readFileSync(BACKUP, 'utf8')) as Array<Record<string, unknown>>
  const backupBySlug = new Map(backup.map((r) => [String(r.slug), r]))
  const localRows = (await local.execute({ sql: 'SELECT * FROM posts', args: [] })).rows

  const changed = localRows.filter((r) => {
    const b = backupBySlug.get(String(r.slug))
    return b && String(b.content) !== String(r.content)
  })

  console.log(`=== push-blog-alignment ${apply ? 'APPLY' : 'DRY-RUN'} ===`)
  console.log(`Posts locales cambiados vs backup: ${changed.length}`)

  let errors = 0
  let toUpdate = 0
  for (const row of changed) {
    const slug = String(row.slug)
    const prodRow = (await prod.execute({ sql: 'SELECT slug, content, title, excerpt, metaTitle, metaDescription, updatedAt FROM posts WHERE slug = ?', args: [slug] })).rows[0]
    if (!prodRow) {
      console.error(`[ERROR] no existe en Turso: ${slug}`)
      errors++
      continue
    }
    const diffs = COLUMNS.filter((c) => String(prodRow[c] ?? '') !== String(row[c] ?? ''))
    console.log(`  ${slug} -> ${diffs.join(', ') || '(sin cambios)'}`)
    if (!diffs.length) continue
    toUpdate++
    if (!apply) continue
    const setSql = COLUMNS.map((c) => `${c} = ?`).join(', ')
    await prod.execute({
      sql: `UPDATE posts SET ${setSql} WHERE slug = ?`,
      args: [...COLUMNS.map((c) => row[c] as string), slug],
    })
  }

  if (errors) {
    console.error(`Errores: ${errors}. No se aplica nada.`)
    process.exit(1)
  }
  console.log(apply ? `Posts actualizados en Turso: ${toUpdate}` : `[DRY-RUN] ${toUpdate} posts se actualizarían. Usa --apply.`)
  local.close()
  prod.close()
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
