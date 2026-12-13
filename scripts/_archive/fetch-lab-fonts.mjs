// PROPÓSITO: descargar Barlow / Barlow Condensed (latin, woff2) para el mockup del
//            laboratorio y autohospedarlas con next/font/local.
// FECHA: 2026-12-13
// Uso: node scripts/_archive/fetch-lab-fonts.mjs
import fs from 'node:fs'
import path from 'node:path'

const OUT = path.resolve('src/app/lab/fonts')
fs.mkdirSync(OUT, { recursive: true })

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'

const css = await (
  await fetch('https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Condensed:wght@600;700&display=swap', {
    headers: { 'User-Agent': UA },
  })
).text()

// Cada @font-face trae family, weight y unicode-range; nos quedamos con el bloque latin.
const blocks = css.split('@font-face').slice(1)
let saved = 0
for (const block of blocks) {
  const family = /font-family:\s*'([^']+)'/.exec(block)?.[1]
  const weight = /font-weight:\s*(\d+)/.exec(block)?.[1]
  const url = /src:\s*url\((https:[^)]+\.woff2)\)/.exec(block)?.[1]
  const range = /unicode-range:\s*([^;]+);/.exec(block)?.[1] ?? ''
  if (!family || !weight || !url) continue
  if (!range.includes('U+0000-00FF')) continue // solo latin básico
  const slug = `${family.toLowerCase().replace(/\s+/g, '-')}-${weight}`
  const file = path.join(OUT, `${slug}.woff2`)
  const res = await fetch(url)
  if (!res.ok) {
    console.error(`fallo ${slug}: ${res.status}`)
    continue
  }
  fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()))
  saved++
  console.log(`${slug}.woff2 (${Math.round(fs.statSync(file).size / 1024)} KB)`)
}
console.log(`descargadas ${saved} fuentes en ${OUT}`)
