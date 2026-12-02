// PROPÓSITO: rechazar los candidatos que el purge no caza (clones de familia ya publicada,
//            accesorios sueltos y fichas muertas) en local y Turso.
// FECHA: 2026-12-02
// USO: npx tsx scripts/_archive/reject-candidates-2026-12-02.ts [--apply]
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient, type Client } from '@libsql/client'

interface Target {
  key: 'asin' | 'url' | 'titleLike'
  value: string
  reason: string
}

const TARGETS: Target[] = [
  { key: 'asin', value: 'B00EQAGAAO', reason: 'clon Mitchell 300 (publicado a 75,62 €)' },
  { key: 'asin', value: 'B015UGNXIY', reason: 'variante Okuma Magda (Magda Pro publicado 42,16 €)' },
  { key: 'asin', value: 'B01EFNOFYY', reason: 'variante Socorro SW (5000/10000 publicados)' },
  { key: 'asin', value: 'B09DGQ5G2R', reason: 'clon Mitchell MX1 (publicado 22,78 €)' },
  { key: 'asin', value: 'B07CXJCMBD', reason: 'variante Sienna RE (Sienna FG publicado 38,99 €)' },
  { key: 'asin', value: 'B00QTWBB0G', reason: 'variante Abu Cardinal (Cardinal X publicados)' },
  { key: 'asin', value: 'B07N6JPNLP', reason: 'variante Kairiki (4 bobinas publicadas)' },
  { key: 'asin', value: 'B07Z6H33CX', reason: 'variante Okuma Avenger (publicado 51,53 €)' },
  { key: 'asin', value: 'B0CCN6CCFV', reason: 'variante Legalis (23 Legalis LT publicado 83 €)' },
  { key: 'asin', value: 'B0D19DV4TF', reason: 'variante PENN Battle kit (publicado 101,59 €)' },
  { key: 'asin', value: 'B0882KNTY5', reason: 'Crossfire LT multi-variante (Crossfire 26 LT en draft)' },
  { key: 'asin', value: 'B07VCN4DKY', reason: 'Crossfire LT multi-variante (Crossfire 26 LT en draft)' },
  { key: 'asin', value: 'B077G78QHB', reason: 'variante Fuego LT (Fuego LT publicado 95 €)' },
  { key: 'asin', value: 'B0DLG2GPGC', reason: 'Tormentor2 con ficha muerta (404 en oct)' },
  { key: 'asin', value: 'B0DLFZM65S', reason: 'Tormentor2 con ficha muerta (404 en oct)' },
  { key: 'asin', value: 'B0DLGBZZWL', reason: 'Tormentor2 Travel con ficha muerta (404 en oct)' },
  { key: 'asin', value: 'B0DSJQV65C', reason: 'accesorio suelto (caja Rapala)' },
  { key: 'asin', value: 'B01MA6HXY4', reason: 'accesorio suelto (bolsa Rapala)' },
  { key: 'asin', value: 'B019WHGTKG', reason: 'accesorio suelto (bolsa Rapala)' },
  { key: 'asin', value: 'B0049994HS', reason: 'accesorio suelto (Stow Line)' },
  { key: 'asin', value: 'B0BHM9LMQX', reason: 'accesorio suelto (caja Rapala)' },
  { key: 'titleLike', value: '%Soft Grip filetear%', reason: 'accesorio suelto (afilador/cuchillo Rapala)' },

  // Verificados contra ficha el 2-dic: precio subido desde el discover y/o sin tachado real.
  { key: 'asin', value: 'B06VWR2168', reason: 'verificado 2-dic: 145,21 € (+19 %), sin tachado' },
  { key: 'asin', value: 'B096G9YJ7P', reason: 'verificado 2-dic: 144,00 €, sin tachado' },
  { key: 'asin', value: 'B0BBP49LHY', reason: 'verificado 2-dic: 256,01 € (+17 %), sin tachado' },
  { key: 'asin', value: 'B001VSW2AQ', reason: 'verificado 2-dic: 134,88 € (+21 %), sin tachado' },
  { key: 'asin', value: 'B008GQ6U68', reason: 'verificado 2-dic: 155,22 €, sin tachado' },
  { key: 'asin', value: 'B09FFF6WBG', reason: 'verificado 2-dic: 44,99 €, sin tachado' },
  { key: 'asin', value: 'B0DVZDMBCJ', reason: 'verificado 2-dic: 94,99 €, sin tachado' },
  { key: 'asin', value: 'B000OYGBPK', reason: 'verificado 2-dic: 17,42 €, sin tachado real' },
  { key: 'asin', value: 'B00SZCKUCS', reason: 'verificado 2-dic: 16,97 €, sin tachado' },
  { key: 'asin', value: 'B001B2KVRS', reason: 'verificado 2-dic: 14,59 €, sin tachado' },
  { key: 'asin', value: 'B001NXCYK2', reason: 'verificado 2-dic: 17,70 €, sin tachado' },
  { key: 'asin', value: 'B07JQ52LTX', reason: 'verificado 2-dic: 16,80 €, sin tachado' },
  { key: 'asin', value: 'B001NXCNF8', reason: 'verificado 2-dic: 23,06 €, sin tachado' },
  { key: 'asin', value: 'B097LN6TZQ', reason: 'verificado 2-dic: 8,99 € (−5 %, insuficiente)' },
  { key: 'asin', value: 'B0BK5XCYKX', reason: 'verificado 2-dic: 11,99 €, sin tachado' },
  { key: 'asin', value: 'B000ALBTE0', reason: 'verificado 2-dic: 12,95 €, tachado no fiable' },
  { key: 'asin', value: 'B00688VFYI', reason: 'verificado 2-dic: 15,90 €, sin tachado' },
  { key: 'asin', value: 'B0BDRX3X7G', reason: 'accesorio suelto (bolsa Mitchell)' },
  { key: 'asin', value: 'B09M9P6P47', reason: 'accesorio suelto (sacadera)' },

  // Restos que solo viven en Turso (de pushes antiguos) y ruido del discover.
  { key: 'titleLike', value: '%RYOBI RTR18-0%', reason: 'off-topic (router de corte Ryobi)' },
  { key: 'titleLike', value: '%Mitchell Adventure 2%', reason: 'ticket bajo sin descuento' },
  { key: 'titleLike', value: '%Daiwa Black Widow - Caña%', reason: 'variante de Black Widow publicada' },
  { key: 'titleLike', value: '%Mitchell MX Surf%', reason: 'duplicado de deal publicado (1.00)' },
  { key: 'titleLike', value: '%PENN Battle - Kit de Carrete%', reason: 'variante de Battle kit publicado' },
  { key: 'titleLike', value: '%Tanager Camuflaje - Juego%', reason: 'ya publicado (2-dic)' },
  { key: 'titleLike', value: '%Shadow Rap Deep Angelköder%', reason: 'ya publicado (2-dic)' },
  { key: 'titleLike', value: '%Sougayilang - Combo de Caña de Pescar Portátil%', reason: 'marca genérica, sin valor' },
  { key: 'titleLike', value: '%Kit completo de caña de pescar y carrete Sougayilang%', reason: 'marca genérica, sin valor' },
  { key: 'titleLike', value: '%BIUTIFU para Surfcasting, 4.25%', reason: 'variante de BIUTIFU publicada' },
  { key: 'titleLike', value: '%protector de señuelos de calamar%', reason: 'accesorio suelto' },
  { key: 'titleLike', value: '%5 piezas 3-8 #%', reason: 'ficha sin modelo' },
]

interface Row {
  id: number
  asin: string | null
  title: string
  price: number
  status: string
  url: string
}

async function loadPending(db: Client): Promise<Row[]> {
  const res = await db.execute("SELECT id, asin, title, price, status, url FROM pending_candidates WHERE status='pending'")
  return res.rows.map((r: any) => ({
    id: Number(r.id),
    asin: r.asin == null ? null : String(r.asin),
    title: String(r.title),
    price: Number(r.price),
    status: String(r.status),
    url: String(r.url),
  }))
}

function match(rows: Row[], t: Target): Row[] {
  if (t.key === 'asin') return rows.filter((r) => (r.asin || '').toUpperCase() === t.value.toUpperCase())
  if (t.key === 'url') return rows.filter((r) => r.url.startsWith(t.value))
  const needle = t.value.replace(/%/g, '').toLowerCase()
  return rows.filter((r) => r.title.toLowerCase().includes(needle))
}

async function run(label: string, db: Client, apply: boolean) {
  const pending = await loadPending(db)
  console.log(`\n=== ${label} (${pending.length} pending) ===`)
  const hits: { row: Row; reason: string }[] = []
  for (const t of TARGETS) {
    for (const row of match(pending, t)) hits.push({ row, reason: t.reason })
  }
  for (const h of hits) {
    console.log(`  #${h.row.id} ${h.row.price.toFixed(2)} € | ${h.row.title.slice(0, 62)} | ${h.reason}`)
  }
  const unmatched = TARGETS.filter((t) => !pending.some((r) => match([r], t).length > 0))
  if (unmatched.length > 0) {
    console.log('  (sin coincidencia en pending:)')
    for (const t of unmatched) console.log(`    - ${t.key}=${t.value} (${t.reason})`)
  }
  if (apply) {
    for (const h of hits) {
      await db.execute({
        sql: "UPDATE pending_candidates SET status='rejected', updated_at=datetime('now') WHERE id=? AND status='pending'",
        args: [h.row.id],
      })
    }
  }
  console.log(`  → ${hits.length} ${apply ? 'rechazados' : 'se rechazarían'}`)
  return hits.length
}

async function main() {
  const apply = process.argv.includes('--apply')
  const prodEnv = config({ path: '.env.vercel' }).parsed || {}
  for (const [k, v] of Object.entries(prodEnv)) {
    if (v && process.env[k] === undefined) process.env[k] = v
  }
  if (!process.env.TURSO_DATABASE_URL) {
    console.error('TURSO_DATABASE_URL no definido')
    process.exit(1)
  }
  const local = createClient({ url: 'file:data/pescatch.db' })
  const turso = createClient({ url: process.env.TURSO_DATABASE_URL, authToken: process.env.TURSO_AUTH_TOKEN })

  const a = await run('LOCAL', local, apply)
  const b = await run('TURSO', turso, apply)
  console.log(`\n${apply ? '✅ Rechazados' : '(DRY-RUN) Se rechazarían'} ${a} local · ${b} Turso`)
  if (!apply) console.log('Añade --apply para escribir.')
}

main().catch((e) => { console.error(e); process.exit(1) })
