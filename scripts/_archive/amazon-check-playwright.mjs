// PROPÓSITO: Comprobación puntual de fichas Amazon (título, precio, tachado, stock)
//            con navegador real cuando el fetch directo devuelve 404 por bloqueo.
// FECHA: 2026-11-26
// USO: node scripts/_tmp-amazon-check.mjs B000CC96VK B00EQAGC70 ...
import { chromium } from 'playwright'

const asins = process.argv.slice(2)
if (!asins.length) {
  console.error('Faltan ASINs')
  process.exit(1)
}

const browser = await chromium.launch({ headless: true })
const context = await browser.newContext({
  locale: 'es-ES',
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
  viewport: { width: 1366, height: 900 },
  extraHTTPHeaders: { 'Accept-Language': 'es-ES,es;q=0.9,en;q=0.8' },
})
const page = await context.newPage()

for (const asin of asins) {
  const url = `https://www.amazon.es/dp/${asin}?th=1&psc=1`
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 45000 })
    await page.waitForTimeout(1200)

    const title = (await page.locator('#productTitle').first().textContent().catch(() => ''))?.trim() || ''
    const price = (await page
      .locator('#corePriceDisplay_desktop_feature_div .a-price .a-offscreen, #corePrice_feature_div .a-price .a-offscreen')
      .first()
      .textContent()
      .catch(() => ''))?.trim() || ''
    const strike = (await page
      .locator('#corePriceDisplay_desktop_feature_div [data-a-strike="true"] .a-offscreen, #corePriceDisplay_desktop_feature_div .a-text-price .a-offscreen')
      .first()
      .textContent()
      .catch(() => ''))?.trim() || ''
    const availability = (await page.locator('#availability').first().textContent().catch(() => ''))?.replace(/\s+/g, ' ').trim() || ''
    const body = (await page.locator('body').innerText().catch(() => '')) || ''
    const flags = ['Descatalogado', 'No disponible', 'no está disponible', 'Robot Check', 'introduce los caracteres']
      .filter(f => body.toLowerCase().includes(f.toLowerCase()))
    const descIdx = body.toLowerCase().indexOf('descatalogado')
    const descContext = descIdx >= 0 ? body.slice(Math.max(0, descIdx - 120), descIdx + 160).replace(/\s+/g, ' ') : ''

    console.log(JSON.stringify({ asin, finalUrl: page.url(), title, price, strike, availability, flags, descContext }))
  } catch (err) {
    console.log(JSON.stringify({ asin, error: err instanceof Error ? err.message : String(err) }))
  }
  await page.waitForTimeout(5000)
}

await browser.close()
