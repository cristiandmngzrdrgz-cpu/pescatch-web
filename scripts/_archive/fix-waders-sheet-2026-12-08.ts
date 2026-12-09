// PROPÓSITO: corregir el precio del vadeador AE de 3 capas (70,39 € / 76,66 €, 8 %)
// y el nombre del Raprance (es stockingfoot, no "con botas") en el Google Sheet.
// FECHA: 2026-12-08
import 'dotenv/config'
import { readAllRows, updateCell } from '../../src/lib/sync/google-sheets-client'

const APPLY = process.argv.includes('--apply')

async function main() {
  const sheet = await readAllRows()
  const col = (h: string) => sheet.headers.indexOf(h)
  const iName = col('name')
  const iAmazon = col('amazonUrl')
  const iAe = col('aliexpressUrl')
  const iAePrice = col('aliexpressPrice')
  const iAeOrig = col('aliexpressOriginalPrice')

  const aeRow = sheet.rows.findIndex((r) => (r[iAe] || '').includes('1005002076361952'))
  const rapRow = sheet.rows.findIndex((r) => (r[iAmazon] || '').includes('B0DKFLXF2Y'))

  console.log(`Fila 3 capas: ${aeRow >= 0 ? aeRow + 2 : 'NO ENCONTRADA'} | fila Raprance: ${rapRow >= 0 ? rapRow + 2 : 'NO ENCONTRADA'}`)
  if (aeRow < 0 || rapRow < 0) process.exit(1)

  console.log(`Antes 3 capas: price=${sheet.rows[aeRow][iAePrice]} orig=${iAeOrig >= 0 ? sheet.rows[aeRow][iAeOrig] : '(sin columna)'}`)
  console.log(`Antes Raprance: ${sheet.rows[rapRow][iName]}`)

  if (!APPLY) {
    console.log('\nDry-run. Usa --apply para escribir.')
    return
  }

  await updateCell(aeRow + 1, iAePrice, 70.39)
  if (iAeOrig >= 0) await updateCell(aeRow + 1, iAeOrig, 76.66)
  await updateCell(rapRow + 1, iName, 'Raprance Vadeador de Pesca Transpirable')

  console.log('Sheet actualizado.')
}

main().catch((e) => { console.error(e); process.exit(1) })
