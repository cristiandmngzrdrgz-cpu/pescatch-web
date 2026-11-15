import type { PricePoint } from '@/types'

export type VerdictTone = 'good' | 'neutral' | 'warn'

export interface PriceVerdict {
  label: string
  tone: VerdictTone
}

const WINDOW_DAYS = 90
const MIN_POINTS = 3
/** Margen para considerar "en el mínimo" (ruido de céntimos y redondeos). */
const FLOOR_TOLERANCE = 0.005
/**
 * El histórico de Amazon mezcla variantes del mismo producto (una caña de 3,0 y
 * otra de 3,6 m acaban en la misma ficha): hay deals con puntos de 30 y 77 € del
 * mismo día. Si el percentil 90 y el 10 se llevan más de esto, no hay veredicto
 * posible: mejor callar que inventar una urgencia falsa.
 */
const MAX_SPREAD = 1.6

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid]
}

/** Percentil por rango más cercano: robusto a un punto suelto en los extremos. */
function percentile(values: number[], q: number): number {
  const sorted = [...values].sort((a, b) => a - b)
  const idx = Math.min(sorted.length - 1, Math.floor(q * (sorted.length - 1)))
  return sorted[idx]
}

/**
 * Veredicto de compra a partir del histórico real de precios.
 *
 * La ficha ya enseña mínimo y máximo de todo el histórico, pero un mínimo de hace
 * dos años no ayuda a decidir. Esto mira solo los últimos 90 días y responde a la
 * única pregunta que se hace el usuario: ¿compro ahora o espero?
 *
 * Devuelve `null` cuando no hay datos suficientes o cuando el histórico mezcla
 * variantes (precios incompatibles en la misma ficha).
 */
export function getPriceVerdict(
  history: PricePoint[],
  currentPrice: number,
  now: Date = new Date(),
): PriceVerdict | null {
  if (!Number.isFinite(currentPrice) || currentPrice <= 0) return null

  const cutoff = now.getTime() - WINDOW_DAYS * 86400000
  const window = history
    .map(p => ({ price: Number(p.price), time: new Date(p.date).getTime() }))
    .filter(p => Number.isFinite(p.price) && p.price > 0 && Number.isFinite(p.time) && p.time >= cutoff)
    .map(p => p.price)

  if (window.length < MIN_POINTS) return null

  const floor = percentile(window, 0.1)
  const ceiling = percentile(window, 0.9)
  if (floor <= 0 || ceiling / floor > MAX_SPREAD) return null

  const min = floor
  const mid = median(window)
  const moved = ceiling / floor > 1.05

  if (currentPrice <= min * (1 + FLOOR_TOLERANCE)) {
    // Un precio que nunca se ha movido no es una oportunidad, es el precio.
    return moved
      ? { label: 'En su precio más bajo de los últimos 90 días', tone: 'good' }
      : { label: 'Precio estable en los últimos 90 días: no ha habido rebajas', tone: 'neutral' }
  }

  if (mid > 0 && currentPrice <= mid * 0.95) {
    const below = Math.round((1 - currentPrice / mid) * 100)
    return { label: `${below} % por debajo de su precio habitual (mediana de 90 días)`, tone: 'good' }
  }

  if (min > 0 && currentPrice >= min * 1.15) {
    const above = Math.round((currentPrice / min - 1) * 100)
    return { label: `${above} % por encima de su mínimo de 90 días: si no corre prisa, espera`, tone: 'warn' }
  }

  return { label: 'En línea con su precio habitual de los últimos 90 días', tone: 'neutral' }
}
