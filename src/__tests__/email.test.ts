import { describe, it, expect } from 'vitest'
import {
  buildNewsletterHtml,
  buildPriceAlertHtml,
  buildWelcomeHtml,
  buildAdminNotificationHtml,
} from '@/lib/email'

const OLD_THEME_RE = /#0B1120|#111827|#1E3A5F|#00D4FF|#FFB800|#26DE81|#8BA3C7|#E8F0FE|#4A6080|#FF4757|rgba\(0,\s*212,\s*255/

const deal = {
  title: 'Carrete de prueba',
  salePrice: 49.9,
  originalPrice: 79.9,
  discountPercent: 38,
  storeName: 'Amazon',
  slug: 'carrete-prueba',
}

describe('email templates (Marea)', () => {
  it('newsletter uses Marea palette and Spanish price format', () => {
    const html = buildNewsletterHtml([deal], 'https://www.pescatch.es/unsub')
    expect(html).toContain('#F4F1E9')
    expect(html).toContain('#0E7490')
    expect(html).toContain('#D9480F')
    expect(html).toContain('49,90€')
    expect(html).toContain('79,90€')
    expect(html).toContain('-38%')
    expect(html).toContain('https://www.pescatch.es/deals/carrete-prueba')
    expect(html).not.toMatch(OLD_THEME_RE)
  })

  it('newsletter hides strike-through and badge when there is no real discount', () => {
    const html = buildNewsletterHtml(
      [{ ...deal, salePrice: 49.9, originalPrice: 49.9, discountPercent: 0 }],
      'https://www.pescatch.es/unsub',
    )
    expect(html).not.toContain('class="deal-original"')
    expect(html).not.toContain('class="deal-discount"')
    expect(html).not.toContain('-0%')
  })

  it('price alert includes savings and uses success green', () => {
    const html = buildPriceAlertHtml(
      { ...deal, previousPrice: 69.9 },
      'https://www.pescatch.es/unsub-alert',
    )
    expect(html).toContain('20,00€ (antes 69,90€)')
    expect(html).toContain('#15803D')
    expect(html).toContain('Desactivar esta alerta')
    expect(html).not.toMatch(OLD_THEME_RE)
  })

  it('welcome email caps at three deals and keeps guide and unsubscribe links', () => {
    const deals = [deal, { ...deal, slug: 'd2' }, { ...deal, slug: 'd3' }, { ...deal, slug: 'd4' }]
    const html = buildWelcomeHtml(deals, 'https://www.pescatch.es/blog/guia')
    expect(html).toContain('/deals/carrete-prueba')
    expect(html).toContain('/deals/d3')
    expect(html).not.toContain('/deals/d4')
    expect(html).toContain('https://www.pescatch.es/blog/guia')
    expect(html).toContain('api/newsletter/unsubscribe?email={{email}}')
    expect(html).not.toMatch(OLD_THEME_RE)
  })

  it('admin notification uses Marea styling', () => {
    const html = buildAdminNotificationHtml('Sync completado', '<p>45 deals</p>')
    expect(html).toContain('Sync completado')
    expect(html).toContain('<p>45 deals</p>')
    expect(html).not.toMatch(OLD_THEME_RE)
  })
})
