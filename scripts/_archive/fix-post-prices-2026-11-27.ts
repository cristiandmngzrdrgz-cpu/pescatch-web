// PROPÓSITO: corregir en 4 posts los precios/tachados que quedaron desfasados tras la corrección del 27-nov.
//            Actualiza solo el content (PRODUCTS_DATA + prosa) conservando el resto de campos.
// FECHA: 2026-11-27
// USO: npx tsx scripts/fix-post-prices-2026-11-27.ts [--apply]
import 'dotenv/config'
import { getDb } from '../src/lib/db'
import { getPostBySlug, updatePost } from '../src/data/blog-queries'

const APPLY = process.argv.includes('--apply')

type Edit = { post: string; replace: Array<[string, string]> }

const EDITS: Edit[] = [
  {
    post: 'mejores-senuelos-spinning-2026',
    replace: [
      ['"price":"13.99€"', '"price":"11.99€"'],
      ['13,99€ (-18%)', '11,99€'],
      ['**13,99€ en Amazon** (antes 16,99€)', '**11,99€ en Amazon**'],
    ],
  },
  {
    post: 'mejores-carretes-surfcasting-2026',
    replace: [
      ['"price":"188,70€"', '"price":"152,99€"'],
      ['188,70€', '152,99€'],
      ['188.70€', '152.99€'],
    ],
  },
  {
    post: 'mejor-ropa-impermeable-pesca-2026',
    replace: [
      ['"price":"16,00€"', '"price":"17,82€"'],
      ['Botas Dee Calf | 16,00€ |', 'Botas Dee Calf | 17,82€ |'],
    ],
  },
  {
    post: 'mejores-gafas-sol-polarizadas-pescar-2026',
    replace: [['"price":"21€"', '"price":"20,60€"']],
  },
  {
    post: 'chollos-pesca-semana-42-2026',
    replace: ['| 9 | Realure 3 señuelos lucio | 11,99€ | −29% | Amazon |', '| 9 | Realure 3 señuelos lucio | 11,99€ | — | Amazon |'],
  },
]

async function main() {
  const db = getDb()
  for (const edit of EDITS) {
    const post = await getPostBySlug(edit.post)
    if (!post) {
      console.log(`⚠️  post no encontrado: ${edit.post}`)
      continue
    }
    let content = post.content
    const changes: string[] = []
    for (const [from, to] of edit.replace) {
      const count = content.split(from).length - 1
      if (count > 0) changes.push(`"${from}" -> "${to}" (${count})`)
      content = content.split(from).join(to)
    }
    console.log(`\n${edit.post}: ${changes.length} reglas aplicadas`)
    changes.forEach(c => console.log('  ' + c))
    if (!changes.length) continue
    if (!APPLY) continue
    await updatePost(post.id, {
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content,
      featuredImage: post.featuredImage,
      author: post.author,
      category: post.category,
      tags: post.tags,
      relatedAsins: post.relatedAsins,
      metaTitle: post.metaTitle,
      metaDescription: post.metaDescription,
      canonicalUrl: post.canonicalUrl,
      focusKeyword: post.focusKeyword,
      status: post.status,
      hidden: post.hidden,
    })
    console.log('  ✅ actualizado en local')
  }
  console.log(APPLY ? '\nListo. Ejecutar publish:post para subir a Turso.' : '\nDry-run. Usa --apply para escribir.')
}

main().catch(e => {
  console.error(e)
  process.exit(1)
})
