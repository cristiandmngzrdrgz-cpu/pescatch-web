// PROPÓSITO: revisar el backlog de pending_candidates del 30-dic-2026 — títulos/precios/ratings
//            verificados contra ficha de Amazon (Invoke-WebRequest + Playwright) en los 8 aprobados
//            y rechazar el resto (duplicados/variantes, sin stock, knockoff, genéricos).
// FECHA: 2026-12-30
// Uso: npx tsx scripts/_archive/review-pending-2026-12-30.ts [--apply]
import 'dotenv/config'
import { createClient } from '@libsql/client'

const db = createClient({ url: 'file:data/pescatch.db' })

const APPROVED: Record<number, { title: string; price: number; rating: number; reviews: number }> = {
  2427: { title: 'Rapala Husky Jerk 12 cm — señuelo suspending', price: 14.9, rating: 4.6, reviews: 313 },
  2445: { title: 'Daiwa J-Braid Grand X8E 300 m 0,22 mm — trenzado multicolor', price: 35.0, rating: 4.6, reviews: 39 },
  2444: { title: 'Shakespeare Oracle 2 — caña de mosca 7 ft 6 in #4', price: 88.19, rating: 4.6, reviews: 50 },
  2436: { title: 'Abu Garcia MAX STX — carrete de baitcasting perfil bajo', price: 110.04, rating: 4.6, reviews: 186 },
  2447: { title: 'Abu Garcia Cardinal Trolling Line Counter 20 LC — carrete de curricán', price: 64.99, rating: 4.5, reviews: 27 },
  2425: { title: 'Mitchell GT Pro — bolsa portacañas 170 cm', price: 35.47, rating: 4.3, reviews: 423 },
  2428: { title: 'Savage Gear Cannibal Shad Kit — 6 shads + jig heads', price: 24.99, rating: 4.6, reviews: 51 },
  2453: { title: 'Okuma Avenger ABF-4000 — carrete spinning baitfeeder', price: 70.54, rating: 4.6, reviews: 154 },
}

async function main() {
  const apply = process.argv.includes('--apply')
  const res = await db.execute("SELECT id, title, price FROM pending_candidates WHERE status='pending' ORDER BY id")
  const pending = res.rows as unknown as { id: number; title: string; price: number }[]

  console.log(`Pending locales: ${pending.length}`)
  const toApprove = pending.filter(p => APPROVED[p.id])
  const toReject = pending.filter(p => !APPROVED[p.id])
  const missing = Object.keys(APPROVED).map(Number).filter(id => !pending.some(p => p.id === id))
  if (missing.length) console.log(`⚠️ IDs aprobados que ya no están pending: ${missing.join(', ')}`)

  console.log(`\nAprobar (${toApprove.length}):`)
  for (const p of toApprove) {
    const a = APPROVED[p.id]
    console.log(`  #${p.id} ${a.title} | ${a.price}€ | ${a.rating}★/${a.reviews} (antes: ${p.price}€ — ${p.title.slice(0, 55)})`)
  }
  console.log(`\nRechazar (${toReject.length}):`)
  for (const p of toReject) console.log(`  #${p.id} ${p.price}€ — ${p.title.slice(0, 80)}`)

  if (!apply) {
    console.log('\n[DRY-RUN] usa --apply para escribir en la DB local')
    return
  }

  for (const p of toApprove) {
    const a = APPROVED[p.id]
    await db.execute({
      sql: "UPDATE pending_candidates SET title=?, price=?, originalPrice=NULL, rating=?, reviews=?, updated_at=datetime('now') WHERE id=?",
      args: [a.title, a.price, a.rating, a.reviews, p.id],
    })
  }
  for (const p of toReject) {
    await db.execute({ sql: "UPDATE pending_candidates SET status='rejected', updated_at=datetime('now') WHERE id=?", args: [p.id] })
  }
  console.log(`\n✅ ${toApprove.length} actualizados, ${toReject.length} rechazados (local)`)
  console.log('Siguiente: npx tsx scripts/auto-approve-curated.ts --ids=' + toApprove.map(p => p.id).join(',') + ' --apply')
}

main().catch(e => { console.error(e); process.exit(1) })
