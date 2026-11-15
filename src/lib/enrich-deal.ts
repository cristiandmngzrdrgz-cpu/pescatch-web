import { getDb } from './db'
import type { InValue } from '@libsql/client'

interface EnrichmentResult {
  technicalSpecs: Record<string, string>
  review: string
  pros: string[]
  cons: string[]
}

/**
 * Enriquecimiento heurístico de respaldo (solo cuando la IA no está disponible).
 *
 * Regla de oro: aquí NUNCA se inventa nada. Antes este generador rellenaba pros y
 * contras con plantilla ("Marca reconocida", "Garantía no especificada", "Accesorios
 * no incluidos") y copiaba los primeros 300 caracteres de la descripción de Amazon en
 * el campo `review`, lo que acabó publicando frases como "Destaca por Descatalogado
 * por el fabricante" en fichas vivas. Una ficha sin análisis es mejor que una ficha
 * con relleno falso: si no hay IA, solo se guardan specs y pros con evidencia textual.
 */
export function generateEnrichment(
  title: string,
  brand: string,
  description: string,
  features: string[],
): EnrichmentResult {
  const technicalSpecs: Record<string, string> = {}
  for (const feat of features) {
    const parts = feat.split(/[:：]/)
    if (parts.length >= 2) {
      technicalSpecs[parts[0].trim()] = parts.slice(1).join(':').trim()
    }
  }

  return {
    technicalSpecs,
    review: '',
    pros: extractPros(features, technicalSpecs),
    cons: [],
  }
}

/**
 * Solo pros que se puedan señalar con el dedo en la ficha del fabricante.
 * Si el texto no lo dice, no hay pro. Marca, precio y "calidad" genérica no cuentan.
 */
function extractPros(features: string[], specs: Record<string, string>): string[] {
  const pros: string[] = []
  const lower = [...features, ...Object.values(specs)].join(' ').toLowerCase()

  if (lower.includes('liger') || lower.includes('light') || lower.includes('ultralight')) {
    pros.push('Diseño ligero para largas jornadas')
  }
  if (lower.includes('cómod') || lower.includes('comfort') || lower.includes('ergonóm')) {
    pros.push('Diseño ergonómico y cómodo')
  }
  if (lower.includes('acer') || lower.includes('inox') || lower.includes('stainless') || lower.includes('corros')) {
    pros.push('Materiales resistentes a la corrosión')
  }
  if (lower.includes('sellad') || lower.includes('sealed') || lower.includes('ipx')) {
    pros.push('Construcción sellada contra agua y polvo')
  }
  if (lower.includes('carbono') || lower.includes('carbon')) {
    pros.push('Componentes de carbono')
  }

  return pros.slice(0, 4)
}

export interface EnrichedFields {
  technicalSpecs: string
  review: string
  pros: string
  cons: string
  brand?: string
  imageUrl?: string
  description?: string
}

export async function enrichDealInDb(dealId: string, data: EnrichedFields): Promise<void> {
  const db = getDb()

  const sets: string[] = []
  const args: InValue[] = []

  if (data.technicalSpecs && data.technicalSpecs !== '{}') {
    sets.push('technicalSpecs = ?')
    args.push(data.technicalSpecs)
  }
  if (data.review) {
    sets.push('review = ?')
    args.push(data.review)
  }
  if (data.pros && data.pros !== '[]') {
    sets.push('pros = ?')
    args.push(data.pros)
  }
  if (data.cons && data.cons !== '[]') {
    sets.push('cons = ?')
    args.push(data.cons)
  }
  if (data.brand) {
    sets.push('brand = ?')
    args.push(data.brand)
  }
  if (data.imageUrl) {
    sets.push('imageUrl = ?')
    args.push(data.imageUrl)
  }
  if (data.description) {
    sets.push('description = ?')
    args.push(data.description)
  }

  if (sets.length > 0) {
    sets.push("updatedAt = datetime('now')")
    args.push(dealId)
    await db.execute({
      sql: `UPDATE deals SET ${sets.join(', ')} WHERE id = ?`,
      args,
    })
  }
}

export function extractAsin(url: string): string | null {
  const m = url.match(/(?:dp|product|gp\/product)\/(B0[A-Z0-9]{8,})/i)
  return m?.[1] || null
}
