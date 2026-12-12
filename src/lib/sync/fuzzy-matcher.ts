import { getDb } from '../db'
import { normalizeCategory } from '../normalize-category'

export interface FuzzyMatchResult {
  productId: string
  confidence: number
  matchType: 'exact' | 'fuzzy' | 'none'
}

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractKeyWords(text: string): string[] {
  const normalized = normalizeText(text)
  const stopWords = new Set([
    'de', 'del', 'la', 'el', 'los', 'las', 'un', 'una', 'y', 'o', 'con', 'para',
    'the', 'and', 'or', 'with', 'for', 'in', 'on', 'at', 'to',
  ])
  return normalized.split(' ').filter(w => w.length > 2 && !stopWords.has(w))
}

// Solapamiento mínimo de palabras entre dos nombres para considerarlos el mismo
// producto, antes de sumar los bonus de marca/categoría.
const MIN_NAME_OVERLAP = 0.6

// Palabras de categoría o uso que no identifican un modelo. Al contarlas, dos
// modelos distintos de la misma marca y talla se daban por iguales: "Shimano
// Sedona 17 4000 XG" y "SHIMANO Sienna FG 4000" compartían 4 de 6 palabras
// (marca + 4000 + carrete + spinning) y el sync omitía el Sedona como variante.
const GENERIC_WORDS = new Set([
  'carrete', 'carretes', 'cana', 'canas', 'spinning', 'spinnings',
  'pesca', 'pescar', 'pescador', 'pescadores', 'senuelo', 'senuelos',
  'sedal', 'hilo', 'hilos', 'combo', 'combos', 'equipo', 'equipos',
  'juego', 'juegos', 'set', 'kit', 'rod', 'reel', 'fishing', 'fish', 'tackle',
  'agua', 'dulce', 'salada', 'salado', 'saltwater', 'freshwater', 'mar', 'rio',
  'giratorio', 'giratoria', 'ligero', 'ligera', 'resistente', 'profesional',
])

function jaccardSimilarity(set1: Set<string>, set2: Set<string>): number {
  const intersection = new Set([...set1].filter(x => set2.has(x)))
  const union = new Set([...set1, ...set2])
  return union.size === 0 ? 0 : intersection.size / union.size
}

/** Palabras del nombre que identifican el modelo (sin categoría ni uso). */
function extractIdentityWords(text: string): Set<string> {
  return new Set(extractKeyWords(text).filter(w => !GENERIC_WORDS.has(w)))
}

function calculateSimilarity(name1: string, name2: string, brand1: string, brand2: string): number {
  const words1 = new Set(extractKeyWords(name1))
  const words2 = new Set(extractKeyWords(name2))

  let score = jaccardSimilarity(words1, words2)

  if (brand1 && brand2) {
    const normBrand1 = normalizeText(brand1)
    const normBrand2 = normalizeText(brand2)
    if (normBrand1 === normBrand2) {
      score += 0.3
    } else if (normBrand1.includes(normBrand2) || normBrand2.includes(normBrand1)) {
      score += 0.15
    }
  }

  return Math.min(1, score)
}

export function dealMatchSimilarity(name1: string, brand1: string, name2: string, brand2: string): number {
  return calculateSimilarity(name1, name2, brand1, brand2)
}

export async function findFuzzyMatch(
  name: string,
  brand: string,
  category: string,
): Promise<FuzzyMatchResult> {
  const db = getDb()

  const result = await db.execute(
    'SELECT id, name, brand, category FROM products'
  )

  if (result.rows.length === 0) {
    return { productId: '', confidence: 0, matchType: 'none' }
  }

  const normalizedCategory = normalizeCategory(category)
  let bestMatch: { id: string; confidence: number; overlap: number } | null = null

  for (const row of result.rows) {
    const existingName = row.name as string
    const existingBrand = row.brand as string
    const existingCategory = normalizeCategory(row.category as string)

    // El bonus por marca (+0,3) y categoría (+0,1) hace que dos modelos
    // distintos de la misma marca parezcan el mismo producto (Saragosa vs
    // Socorro: 95%). Se exige además un solapamiento real de palabras, sin
    // contar las genéricas de categoría/uso (ver GENERIC_WORDS).
    const identityA = extractIdentityWords(name)
    const identityB = extractIdentityWords(existingName)
    const overlap = identityA.size > 0 && identityB.size > 0
      ? jaccardSimilarity(identityA, identityB)
      : jaccardSimilarity(
          new Set(extractKeyWords(name)),
          new Set(extractKeyWords(existingName)),
        )
    let similarity = calculateSimilarity(name, existingName, brand, existingBrand)

    if (normalizedCategory && existingCategory === normalizedCategory) {
      similarity = Math.min(1, similarity + 0.1)
    }

    if (!bestMatch || similarity > bestMatch.confidence) {
      bestMatch = { id: row.id as string, confidence: similarity, overlap }
    }
  }

  if (!bestMatch) {
    return { productId: '', confidence: 0, matchType: 'none' }
  }

  if (bestMatch.overlap < MIN_NAME_OVERLAP) {
    return { productId: '', confidence: bestMatch.confidence, matchType: 'none' }
  }

  if (bestMatch.confidence >= 0.85) {
    return { productId: bestMatch.id, confidence: bestMatch.confidence, matchType: 'exact' }
  }

  if (bestMatch.confidence >= 0.70) {
    return { productId: bestMatch.id, confidence: bestMatch.confidence, matchType: 'fuzzy' }
  }

  return { productId: '', confidence: bestMatch.confidence, matchType: 'none' }
}
