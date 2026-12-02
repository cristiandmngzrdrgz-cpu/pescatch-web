// PROPÓSITO: importar a la DB local un post que solo existe en Turso (divergencia 30-nov:
//            2 posts publicados en prod que nunca volvieron a local).
// FECHA: 2026-12-02
// USO: npx tsx scripts/_archive/import-post-from-prod.ts <slug> [--apply]
// Sin --apply hace dry-run. Aborta si el id o el slug ya existen en local.
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'

const COLUMNS = [
  'id', 'title', 'slug', 'excerpt', 'content', 'featuredImage', 'author', 'category', 'tags',
  'relatedAsins', 'publishedAt', 'createdAt', 'updatedAt', 'hidden', 'status',
  'metaTitle', 'metaDescription', 'canonicalUrl', 'focusKeyword',
]

function loadProdEnv() {
  const prod = config({ path: '.env.vercel' }).parsed || {}
  for (const [key, value] of Object.entries(prod)) {
    if (value !== '' && process.env[key] === undefined) process.env[key] = value
  }
}

async function main() {
  loadProdEnv()
  const apply = process.argv.includes('--apply')
  const slug = process.argv.slice(2).find((a) => !a.startsWith('--'))
  if (!slug) {
    console.error('Uso: npx tsx scripts/_archive/import-post-from-prod.ts <slug> [--apply]')
    process.exit(1)
  }
  if (!process.env.TURSO_DATABASE_URL) {
    console.error('TURSO_DATABASE_URL no definido. Revisa .env.vercel')
    process.exit(1)
  }

  const local = createClient({ url: 'file:data/pescatch.db' })
  const prod = createClient({
    url: process.env.TURSO_DATABASE_URL,
    authToken: process.env.TURSO_AUTH_TOKEN,
  })

  const remote = await prod.execute({ sql: 'SELECT * FROM posts WHERE slug = ?', args: [slug] })
  if (remote.rows.length === 0) {
    console.error(`Post no encontrado en Turso: ${slug}`)
    process.exit(1)
  }
  const post = remote.rows[0] as Record<string, unknown>

  const byId = await local.execute({ sql: 'SELECT slug FROM posts WHERE id = ?', args: [String(post.id)] })
  const bySlug = await local.execute({ sql: 'SELECT id FROM posts WHERE slug = ?', args: [slug] })
  if (byId.rows.length > 0 || bySlug.rows.length > 0) {
    console.error(`Ya existe en local (id="${String(post.id)}", slug="${slug}"). Nada que importar.`)
    process.exit(1)
  }

  console.log(`=== import-post-from-prod (${apply ? 'APPLY' : 'DRY-RUN'}) ===`)
  console.log(`Post: ${post.title}`)
  console.log(`ID: ${post.id} | estado: ${post.status} | hidden: ${post.hidden}`)
  console.log(`Publicado: ${post.publishedAt} | actualizado: ${post.updatedAt}`)
  console.log(`Contenido: ${String(post.content || '').length} chars`)

  if (!apply) {
    console.log('\n[DRY-RUN] Se insertaría en local con esas 19 columnas. Añade --apply.')
    return
  }

  const values = COLUMNS.map((c) => (post[c] ?? '') as string | number)
  const placeholders = COLUMNS.map(() => '?').join(', ')
  await local.execute({
    sql: `INSERT INTO posts (${COLUMNS.join(', ')}) VALUES (${placeholders})`,
    args: values,
  })
  console.log(`\n✅ Importado a local: ${slug}`)
}

main().catch((e) => { console.error(e); process.exit(1) })
