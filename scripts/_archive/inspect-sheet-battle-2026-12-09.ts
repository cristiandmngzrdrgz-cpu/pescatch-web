// PROPÓSITO: localizar la fila del PENN Battle (B08BQSBYLH) en el Google Sheet y ver sus columnas.
// FECHA: 2026-12-09
import { readAllRows } from '../../src/lib/sync/google-sheets-client'

async function main() {
  const { headers, rows } = await readAllRows()
  console.log(`headers (${headers.length}): ${headers.join(' | ')}`)
  console.log(`rows: ${rows.length}`)
  rows.forEach((r, i) => {
    const flat = r.join(' ')
    if (/B08BQSBYLH|penn-battle-5000|Battle 5000/i.test(flat)) {
      console.log(`\n--- fila ${i} (sheet row ${i + 2}) ---`)
      headers.forEach((h, j) => {
        const v = String(r[j] ?? '')
        if (v) console.log(`${h}: ${v.slice(0, 220)}`)
      })
    }
  })
}

main().catch((e) => { console.error(e); process.exit(1) })
