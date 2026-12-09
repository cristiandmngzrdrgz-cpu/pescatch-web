// PROPÓSITO: retirar el PENN Battle de las fuentes que podrían revivirlo: borrar su fila del
// Google Sheet (si sigue) y rechazar el candidato aprobado 2286 (B0D19MW8K8 es una Battle IV
// 3000 a 105,00 €, no el kit 5000). Idempotente.
// FECHA: 2026-12-09
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@libsql/client'
import { readAllRows, deleteDataRows } from '../../src/lib/sync/google-sheets-client'

config({ path: '.env.vercel' })

const NOTE_ASIN = 'ASIN erróneo: B0D19MW8K8 es PENN Battle IV 3000 a 105,00 €, no el kit 5000'

async function main() {
  // 1. Sheet: borrar la fila del Battle si todavía existe
  const before = await readAllRows()
  const idx = before.rows.findIndex((r) => r.join(' ').includes('B08BQSBYLH'))
  if (idx >= 0) {
    console.log(`Fila a borrar: ${idx} (sheet ${idx + 2}) | ${before.rows[idx][1]}`)
    await deleteDataRows([idx])
    const after = await readAllRows()
    const still = after.rows.some((r) => r.join(' ').includes('B08BQSBYLH'))
    console.log(`Sheet: ${before.rows.length} -> ${after.rows.length} filas | Battle presente: ${still}`)
    if (still) throw new Error('La fila sigue en el Sheet')
  } else {
    console.log(`Sheet: sin fila del Battle (${before.rows.length} filas) — ya limpio`)
  }

  // 2. Candidato 2286 -> rejected en local y Turso (esquema snake_case)
  const local = createClient({ url: 'file:data/pescatch.db' })
  const loc = await local.execute({
    sql: "UPDATE pending_candidates SET status = 'rejected', updated_at = datetime('now') WHERE id = 2286",
    args: [],
  })
  const locRow = (await local.execute('SELECT id, asin, status, updated_at FROM pending_candidates WHERE id = 2286')).rows[0]
  console.log(`Local: ${loc.rowsAffected} fila(s) | ${JSON.stringify(locRow)}`)

  if (process.env.TURSO_DATABASE_URL) {
    const turso = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN })
    const tcols = (await turso.execute('PRAGMA table_info(pending_candidates)')).rows.map((r) => r.name as string)
    if (tcols.length === 0) {
      console.log('Turso: no tiene tabla pending_candidates')
    } else {
      const res = await turso.execute({
        sql: "UPDATE pending_candidates SET status = 'rejected', updated_at = datetime('now') WHERE id = 2286",
        args: [],
      })
      const tRow = (await turso.execute('SELECT id, asin, status, updated_at FROM pending_candidates WHERE id = 2286')).rows[0]
      console.log(`Turso: ${res.rowsAffected} fila(s) | ${tRow ? JSON.stringify(tRow) : 'no existe'}`)
    }
    turso.close()
  }

  // 3. Dejar constancia en el log (el esquema no tiene columna notes)
  console.log(`Nota: ${NOTE_ASIN}`)
  local.close()
}

main().catch((e) => { console.error(e); process.exit(1) })
