import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { clickId, dealId, slug, storeId } = await request.json()

    if (!clickId || !storeId || (!dealId && !slug)) {
      return NextResponse.json({ error: 'Parámetros requeridos: clickId, storeId y dealId o slug' }, { status: 400 })
    }

    const db = getDb()

    let resolvedDealId: string | null = dealId || null
    if (!resolvedDealId && slug) {
      const found = await db.execute({ sql: 'SELECT id FROM deals WHERE slug = ?', args: [String(slug)] })
      resolvedDealId = (found.rows[0]?.id as string | undefined) ?? null
    }
    if (!resolvedDealId) {
      // El post puede citar un producto que ya no tiene ficha: no es un error.
      return NextResponse.json({ success: false, reason: 'deal no encontrado' })
    }

    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown'
    const userAgent = request.headers.get('user-agent') || ''
    const referrer = request.headers.get('referer') || ''

    await db.execute({
      sql: `INSERT OR IGNORE INTO click_tracking (clickId, dealId, storeId, timestamp, userAgent, referrer, ip)
            VALUES (?, ?, ?, datetime('now'), ?, ?, ?)`,
      args: [clickId, resolvedDealId, storeId, userAgent, referrer, ip],
    })

    return NextResponse.json({ success: true })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error desconocido'
    return NextResponse.json({ error: `Error al registrar click: ${message}` }, { status: 500 })
  }
}