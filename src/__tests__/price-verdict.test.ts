import { describe, it, expect } from 'vitest'
import { getPriceVerdict } from '@/lib/price-verdict'

const NOW = new Date('2026-11-15T12:00:00Z')

function daysAgo(n: number): string {
  return new Date(NOW.getTime() - n * 86400000).toISOString().slice(0, 10)
}

describe('getPriceVerdict', () => {
  it('sin datos suficientes no inventa veredicto', () => {
    expect(getPriceVerdict([], 50, NOW)).toBeNull()
    expect(getPriceVerdict([{ date: daysAgo(10), price: 50 }], 50, NOW)).toBeNull()
    expect(getPriceVerdict([{ date: daysAgo(200), price: 40 }, { date: daysAgo(190), price: 45 }, { date: daysAgo(180), price: 50 }], 50, NOW)).toBeNull()
  })

  it('detecta el mínimo de los últimos 90 días', () => {
    const history = [
      { date: daysAgo(80), price: 70 },
      { date: daysAgo(60), price: 65 },
      { date: daysAgo(30), price: 60 },
      { date: daysAgo(5), price: 55 },
    ]
    const verdict = getPriceVerdict(history, 55, NOW)
    expect(verdict?.tone).toBe('good')
    expect(verdict?.label).toContain('más bajo')
  })

  it('avisa cuando está claramente por encima del mínimo', () => {
    const history = [
      { date: daysAgo(70), price: 50 },
      { date: daysAgo(40), price: 52 },
      { date: daysAgo(10), price: 90 },
    ]
    const verdict = getPriceVerdict(history, 80, NOW)
    expect(verdict?.tone).toBe('warn')
    expect(verdict?.label).toContain('mínimo')
  })

  it('reconoce un precio por debajo de la mediana', () => {
    const history = [
      { date: daysAgo(80), price: 100 },
      { date: daysAgo(50), price: 90 },
      { date: daysAgo(20), price: 100 },
    ]
    const verdict = getPriceVerdict(history, 92, NOW)
    expect(verdict?.tone).toBe('good')
    expect(verdict?.label).toContain('por debajo')
  })

  it('con histórico plano, el precio actual no es una oportunidad: es el precio', () => {
    const history = [
      { date: daysAgo(80), price: 100 },
      { date: daysAgo(50), price: 100 },
      { date: daysAgo(20), price: 100 },
    ]
    const verdict = getPriceVerdict(history, 85, NOW)
    expect(verdict?.tone).toBe('neutral')
    expect(verdict?.label).toContain('estable')
  })

  it('si el precio ha bajado de verdad, lo dice', () => {
    const history = [
      { date: daysAgo(80), price: 100 },
      { date: daysAgo(60), price: 100 },
      { date: daysAgo(30), price: 80 },
      { date: daysAgo(10), price: 70 },
    ]
    const verdict = getPriceVerdict(history, 70, NOW)
    expect(verdict?.tone).toBe('good')
    expect(verdict?.label).toContain('más bajo')
  })

  it('ignora precios inválidos', () => {
    const history = [
      { date: daysAgo(60), price: 0 },
      { date: daysAgo(30), price: 100 },
      { date: daysAgo(20), price: 100 },
      { date: daysAgo(10), price: 100 },
    ]
    const verdict = getPriceVerdict(history, 100, NOW)
    expect(verdict?.tone).toBe('neutral')
    expect(verdict?.label).toContain('estable')
  })

  it('devuelve neutro cuando está en rango normal', () => {
    const history = [
      { date: daysAgo(80), price: 60 },
      { date: daysAgo(45), price: 62 },
      { date: daysAgo(10), price: 64 },
    ]
    const verdict = getPriceVerdict(history, 63, NOW)
    expect(verdict?.tone).toBe('neutral')
  })

  it('calla cuando el histórico mezcla variantes y no explica el precio actual', () => {
    // Caso real: Daiwa Ninja X Feeder a 54,99 € con puntos de 30 a 77 € del mismo día.
    const history = [
      { date: daysAgo(60), price: 39.99 },
      { date: daysAgo(60), price: 54.99 },
      { date: daysAgo(60), price: 72 },
      { date: daysAgo(30), price: 30 },
      { date: daysAgo(30), price: 76 },
      { date: daysAgo(10), price: 54.99 },
      { date: daysAgo(5), price: 73 },
      { date: daysAgo(2), price: 45 },
    ]
    expect(getPriceVerdict(history, 54.99, NOW)).toBeNull()
  })

  it('con histórico mayoritariamente coherente ignora un punto suelto', () => {
    const history = [
      ...Array.from({ length: 20 }, (_, i) => ({ date: daysAgo(80 - i * 3), price: 100 })),
      { date: daysAgo(10), price: 60 },
    ]
    const verdict = getPriceVerdict(history, 100, NOW)
    expect(verdict?.tone).toBe('neutral')
    expect(verdict?.label).toContain('estable')
  })
})
