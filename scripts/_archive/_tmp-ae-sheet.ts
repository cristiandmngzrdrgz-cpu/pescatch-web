// PROPÓSITO: temporal — acortar los 9 nombres AE en el Sheet (fuente de verdad de slugs)
// FECHA: 2026-12-11
import 'dotenv/config'
import { readAllRows, updateRowByIndex } from '../src/lib/sync/google-sheets-client'

const CHANGES: Array<{ dataIndex: number; expect: string; name: string }> = [
  { dataIndex: 370, expect: 'Carrete de Pesca Okuma', name: 'Carrete Okuma 12+1BB 15 kg' },
  { dataIndex: 371, expect: 'Sougayilang-caña de pescar con señuelo', name: 'Caña Sougayilang carbono 1,8-2,1 m' },
  { dataIndex: 372, expect: '2023 DAIWA RS', name: 'Carrete Daiwa RS 500 ultraligero' },
  { dataIndex: 373, expect: 'Goture Tenkara', name: 'Combo Goture Tenkara 3,6 m' },
  { dataIndex: 374, expect: 'Bolsa táctica Molle', name: 'Bolsa MOLLE de pesca' },
  { dataIndex: 375, expect: 'Caja de aparejos de pesca JSFUN', name: 'Caja JSFUN de aparejos para carpfishing' },
  { dataIndex: 376, expect: '6 unidades/juego', name: 'Pack 6 poteras para calamar 70 mm' },
  { dataIndex: 377, expect: 'Ravencraft ballena', name: 'Ravencraft Ballena JR swimbait 22 g' },
  { dataIndex: 378, expect: 'Carrete de Pesca Giratorio Huidiao', name: 'Carrete Huidiao 8000 surfcasting 25 kg' },
]

async function main() {
  const { headers, rows } = await readAllRows()
  const nameCol = headers.indexOf('name')
  for (const c of CHANGES) {
    const current = String(rows[c.dataIndex]?.[nameCol] || '')
    if (!current.startsWith(c.expect)) {
      throw new Error(`Fila ${c.dataIndex + 2} no coincide: "${current.slice(0, 50)}" (esperaba "${c.expect}")`)
    }
    await updateRowByIndex(c.dataIndex, 'name', c.name)
    console.log(`fila ${c.dataIndex + 2}: ${c.name}`)
  }
}
main().catch(e => { console.error(e); process.exit(1) })
