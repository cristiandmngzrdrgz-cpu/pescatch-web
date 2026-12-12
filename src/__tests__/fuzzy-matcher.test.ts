import { describe, it, expect, beforeAll, beforeEach } from 'vitest'
import { initSchema, migrateSchema, getDb } from '@/lib/db'
import { insertProduct } from '@/lib/sync/matcher'
import { findFuzzyMatch } from '@/lib/sync/fuzzy-matcher'

async function makeProduct(id: string, name: string, brand: string, category: string) {
  await insertProduct(id, name, id, '', brand, category, '', '', '', new Date().toISOString())
}

beforeAll(async () => {
  await initSchema()
  await migrateSchema()
})

beforeEach(async () => {
  await getDb().execute("DELETE FROM products WHERE id LIKE 'prod_test_fuzzy_%'")
})

describe('fuzzy-matcher: identidad de modelo', () => {
  it('no empareja dos modelos distintos que comparten marca, talla y genéricos', async () => {
    await makeProduct('prod_test_fuzzy_sienna', 'SHIMANO Sienna FG 4000 - Carrete Spinning', 'Shimano', 'carretes')

    const match = await findFuzzyMatch('Shimano Sedona 17 4000 XG - carrete de spinning', 'Shimano', 'carretes')

    expect(match.matchType).toBe('none')
    expect(match.productId).toBe('')
  })

  it('empareja el mismo modelo aunque el nombre lleve un sufijo genérico', async () => {
    await makeProduct('prod_test_fuzzy_slammer', 'PENN Slammer III - carrete de agua salada', 'Penn', 'carretes')

    const match = await findFuzzyMatch('PENN Slammer III 9500', 'Penn', 'carretes')

    expect(match.productId).toBe('prod_test_fuzzy_slammer')
  })

  it('no empareja la serie Ninja 23 LT con la Ninja X', async () => {
    await makeProduct('prod_test_fuzzy_ninjax', 'Daiwa Ninja X Spin 2,10 m 10-30 g', 'Daiwa', 'canas')

    const match = await findFuzzyMatch('Daiwa Ninja 23 LT 2500 XH - carrete spinning', 'Daiwa', 'carretes')

    expect(match.matchType).toBe('none')
    expect(match.productId).toBe('')
  })

  it('mantiene el match de nombres idénticos aunque solo tengan palabras genéricas', async () => {
    await makeProduct('prod_test_fuzzy_generic', 'Carrete de pesca', '', 'carretes')

    const match = await findFuzzyMatch('Carrete de pesca', '', 'carretes')

    expect(match.productId).toBe('prod_test_fuzzy_generic')
  })
})
