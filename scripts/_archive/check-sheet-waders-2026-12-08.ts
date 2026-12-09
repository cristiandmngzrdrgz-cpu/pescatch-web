// PROPÓSITO: revisar filas del Sheet de los vadeadores antes de corregir precios y títulos.
// FECHA: 2026-12-08
import 'dotenv/config'
import { readAllRows } from '../../src/lib/sync/google-sheets-client'

async function main() {
  const sheet = await readAllRows()
  console.log('HEADERS:', JSON.stringify(sheet.headers))
  const iUrl = sheet.headers.indexOf('amazonUrl')
  const iAe = sheet.headers.indexOf('aliexpressUrl')
  const iName = sheet.headers.indexOf('name')
  for (let i = 0; i < sheet.rows.length; i++) {
    const u = (sheet.rows[i][iUrl] || '') + ' ' + (sheet.rows[i][iAe] || '')
    if (/B0DKFLXF2Y|1005002076361952|32890416145|B08BQSBYLH/.test(u)) {
      console.log(`fila ${i + 2} | name: ${(sheet.rows[i][iName] || '').slice(0, 80)}`)
      console.log(`   ae: ${(sheet.rows[i][iAe] || '').slice(0, 70)}`)
      console.log(`   amazon: ${(sheet.rows[i][iUrl] || '').slice(0, 70)}`)
      for (const h of ['amazonPrice', 'amazonOriginalPrice', 'aliexpressPrice', 'aliexpressOriginalPrice', 'rating', 'reviews']) {
        const c = sheet.headers.indexOf(h)
        if (c >= 0) console.log(`   ${h} = ${JSON.stringify(sheet.rows[i][c])}`)
      }
    }
  }
}

main().catch((e) => { console.error(e); process.exit(1) })
