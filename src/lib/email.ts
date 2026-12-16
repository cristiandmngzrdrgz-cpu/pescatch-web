import { Resend } from 'resend'

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null

const FROM_EMAIL = process.env.EMAIL_FROM || 'PesCatch <noreply@pescatch.es>'
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || ''

export function isEmailConfigured(): boolean {
  return Boolean(resend)
}

export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  if (!resend) {
    console.warn('Resend not configured. Set RESEND_API_KEY in .env')
    return false
  }

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to,
      subject,
      html,
    })
    return true
  } catch (err) {
    console.error('Error sending email:', err)
    return false
  }
}

export async function sendAdminNotification(subject: string, html: string): Promise<boolean> {
  if (!ADMIN_EMAIL) {
    console.warn('ADMIN_EMAIL not configured')
    return false
  }
  return sendEmail(ADMIN_EMAIL, `[PesCatch Admin] ${subject}`, html)
}

// Paleta «Marea»: hueso #F4F1E9, tinta #0B1A30, borde #E3DED2, navy #0F1B2D.
// Naranja #D9480F solo descuento, teal #0E7490 solo acción, verde #15803D solo éxito.
function emailStyles() {
  return `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700&family=Barlow:wght@400;500;600;700&display=swap');
      body { font-family: 'Barlow', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif; background: #F4F1E9; color: #0B1A30; margin: 0; padding: 0; -webkit-font-smoothing: antialiased; }
      .container { max-width: 600px; margin: 0 auto; padding: 24px 16px; }
      .header { text-align: center; padding: 28px 24px; background: #0F1B2D; border-radius: 16px 16px 0 0; }
      .header h1 { font-family: 'Barlow Condensed', 'Arial Narrow', Arial, sans-serif; color: #F4F1E9; margin: 0; font-size: 30px; font-weight: 700; letter-spacing: -0.01em; }
      .header p { color: #C7D0DB; margin: 8px 0 0; font-size: 14px; }
      .content { background: #FFFFFF; padding: 28px 24px; border: 1px solid #E3DED2; border-top: 0; border-radius: 0 0 16px 16px; }
      .deal-card { background: #FFFFFF; border: 1px solid #E3DED2; border-radius: 14px; padding: 18px; margin-bottom: 16px; }
      .deal-title { color: #0B1A30; font-size: 16px; font-weight: 700; line-height: 1.35; margin: 0 0 10px; }
      .deal-price { color: #0B1A30; font-size: 24px; font-weight: 800; }
      .deal-original { color: #5B6B7C; text-decoration: line-through; font-size: 14px; margin-left: 8px; }
      .deal-discount { background: #D9480F; color: #FFFFFF; padding: 2px 8px; border-radius: 999px; font-size: 12px; font-weight: 700; }
      .deal-store { color: #5B6B7C; font-size: 13px; margin: 4px 0; }
      .btn { display: inline-block; padding: 12px 22px; background: #0E7490; color: #FFFFFF; text-decoration: none; border-radius: 10px; font-weight: 700; font-size: 14px; }
      .btn-secondary { background: #F4F1E9; color: #0B1A30; border: 1px solid #E3DED2; }
      .footer { text-align: center; padding: 20px; color: #5B6B7C; font-size: 12px; }
      .footer a { color: #0E7490; }
    </style>
  `
}

function discountBadge(discountPercent: number, originalPrice: number, salePrice: number): string {
  if (discountPercent <= 0 || originalPrice <= salePrice) return ''
  return `<span class="deal-discount">-${discountPercent}%</span>`
}

function originalPriceTag(originalPrice: number, salePrice: number): string {
  if (originalPrice <= salePrice) return ''
  return `<span class="deal-original">${originalPrice.toFixed(2).replace('.', ',')}€</span>`
}

export function buildNewsletterHtml(deals: Array<{
  title: string
  salePrice: number
  originalPrice: number
  discountPercent: number
  storeName: string
  slug: string
  imageUrl?: string
}>, unsubscribeUrl: string): string {
  const BASE_URL = 'https://www.pescatch.es'
  const dealsHtml = deals.map(deal => `
    <div class="deal-card">
      <p class="deal-title">${deal.title}</p>
      <div style="margin: 8px 0;">
        <span class="deal-price">${deal.salePrice.toFixed(2).replace('.', ',')}€</span>
        ${originalPriceTag(deal.originalPrice, deal.salePrice)}
        ${discountBadge(deal.discountPercent, deal.originalPrice, deal.salePrice)}
      </div>
      <p class="deal-store">${deal.storeName}</p>
      <a href="${BASE_URL}/deals/${deal.slug}" class="btn" style="margin-top: 8px;">Ver chollo</a>
    </div>
  `).join('')

  return `
    <!DOCTYPE html>
    <html>
    <head>${emailStyles()}</head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎣 Chollos de la semana</h1>
          <p>Los mejores descuentos en material de pesca</p>
        </div>
        <div class="content">
          ${dealsHtml}
          <div style="text-align: center; margin-top: 28px;">
            <a href="${BASE_URL}/search" class="btn">Ver todos los chollos</a>
            <a href="https://t.me/pescatch" class="btn btn-secondary" style="margin-left: 8px;">Canal de Telegram</a>
          </div>
        </div>
        <div class="footer">
          <p>Recibes este email porque te suscribiste a PesCatch.</p>
          <p><a href="${unsubscribeUrl}">Cancelar suscripción</a></p>
        </div>
      </div>
    </body>
    </html>
  `
}

export function buildPriceAlertHtml(deal: {
  title: string
  salePrice: number
  originalPrice: number
  previousPrice: number
  storeName: string
  slug: string
}, unsubscribeUrl: string): string {
  const BASE_URL = 'https://www.pescatch.es'
  const savings = deal.previousPrice - deal.salePrice

  return `
    <!DOCTYPE html>
    <html>
    <head>${emailStyles()}</head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🔔 ¡Bajada de precio!</h1>
          <p>Un producto que sigues ha bajado de precio</p>
        </div>
        <div class="content">
          <div class="deal-card">
            <p class="deal-title">${deal.title}</p>
            <div style="margin: 12px 0;">
              <span class="deal-price">${deal.salePrice.toFixed(2).replace('.', ',')}€</span>
              ${originalPriceTag(deal.originalPrice, deal.salePrice)}
            </div>
            <p style="color: #15803D; font-size: 14px; font-weight: 600;">
              ⬇️ Ha bajado ${savings.toFixed(2).replace('.', ',')}€ (antes ${deal.previousPrice.toFixed(2).replace('.', ',')}€)
            </p>
            <p class="deal-store">${deal.storeName}</p>
            <a href="${BASE_URL}/deals/${deal.slug}" class="btn" style="margin-top: 12px;">Ver chollo ahora</a>
          </div>
        </div>
        <div class="footer">
          <p>Recibes este email porque activaste una alerta de precio.</p>
          <p><a href="${unsubscribeUrl}">Desactivar esta alerta</a></p>
        </div>
      </div>
    </body>
    </html>
  `
}

export function buildAdminNotificationHtml(title: string, body: string): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>${emailStyles()}</head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⚙️ ${title}</h1>
        </div>
        <div class="content">
          ${body}
        </div>
        <div class="footer">
          <p>Notificación automática de PesCatch Admin.</p>
        </div>
      </div>
    </body>
    </html>
  `
}

export function buildWelcomeHtml(deals: Array<{
  title: string
  salePrice: number
  originalPrice: number
  discountPercent: number
  storeName: string
  slug: string
  imageUrl?: string
}>, guideUrl: string): string {
  const BASE_URL = 'https://www.pescatch.es'
  const dealsHtml = deals.slice(0, 3).map(deal => `
    <div class="deal-card">
      <p class="deal-title">${deal.title}</p>
      <div style="margin: 8px 0;">
        <span class="deal-price">${deal.salePrice.toFixed(2).replace('.', ',')}€</span>
        ${originalPriceTag(deal.originalPrice, deal.salePrice)}
        ${discountBadge(deal.discountPercent, deal.originalPrice, deal.salePrice)}
      </div>
      <p class="deal-store">${deal.storeName}</p>
      <a href="${BASE_URL}/deals/${deal.slug}" class="btn" style="margin-top: 8px;">Ver chollo</a>
    </div>
  `).join('')

  return `
    <!DOCTYPE html>
    <html>
    <head>${emailStyles()}</head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎣 ¡Bienvenido a PesCatch!</h1>
          <p>Los mejores chollos de pesca, directos a tu bandeja de entrada</p>
        </div>
        <div class="content">
          <p style="font-size: 16px; line-height: 1.7; color: #0B1A30;">
            Gracias por suscribirte. Cada semana te enviaremos los mejores descuentos en material de pesca
            que encontramos en Amazon y AliExpress, verificados por nuestro equipo.
          </p>

          <h2 style="color: #0B1A30; margin-top: 30px; margin-bottom: 20px; font-family: 'Barlow Condensed', 'Arial Narrow', Arial, sans-serif; font-size: 22px;">🔥 Top chollos de bienvenida</h2>
          ${dealsHtml}

          <div style="text-align: center; margin: 30px 0;">
            <a href="${guideUrl}" class="btn">
              📖 Guía: Cómo elegir tu equipo de pesca
            </a>
          </div>

          <div style="text-align: center; margin: 20px 0; padding: 20px; background: #F4F1E9; border-radius: 14px; border: 1px solid #E3DED2;">
            <p style="color: #0E7490; font-weight: 700; margin: 0 0 10px;">📱 Únete a nuestro canal de Telegram</p>
            <p style="color: #5B6B7C; font-size: 14px; margin: 0;">Recibe alertas instantáneas de chollos flash</p>
            <a href="https://t.me/pescatch" class="btn" style="margin-top: 10px;">Entrar al canal</a>
          </div>

          <div style="text-align: center; margin-top: 30px;">
            <a href="${BASE_URL}/search" class="btn btn-secondary">Ver todos los chollos</a>
          </div>
        </div>
        <div class="footer">
          <p>Recibes este email porque te suscribiste a PesCatch.</p>
          <p><a href="${BASE_URL}/api/newsletter/unsubscribe?email={{email}}">Cancelar suscripción</a></p>
        </div>
      </div>
    </body>
    </html>
  `
}
