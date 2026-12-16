import type { Metadata } from 'next'
import Link from 'next/link'
import { buildMetadata, BASE_URL } from '@/lib/seo/schemas'

export const metadata: Metadata = buildMetadata(
  {
    title: 'Canal Telegram PesCatch — 8 chollos de pesca cada lunes',
    description: 'Únete al canal de Telegram de PesCatch. Un mensaje cada lunes a las 09:05 con 8 chollos de pesca seleccionados, precios verificados y sin spam.',
    openGraph: { title: 'Telegram PesCatch', description: 'Ocho chollos de pesca seleccionados, una vez a la semana.', type: 'website', url: `${BASE_URL}/telegram` },
  },
  `${BASE_URL}/telegram`
)

export default function TelegramPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <div className="rounded-2xl border border-marea-border bg-marea-paper p-8 md:p-10">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-marea-action/25 bg-marea-action/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-marea-action">
          Telegram · @pescatch · lunes 09:05
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight text-marea-ink">Chollos de pesca seleccionados, sin spam</h1>
        <p className="mt-3 text-lg text-marea-muted">
          Cada lunes a las 09:05 recibes 8 chollos de pesca seleccionados: precio verificado, enlace directo y cero notificaciones diarias.
        </p>
        <ul className="mt-6 list-disc space-y-2 pl-5 text-sm text-marea-muted">
          <li>Cañas, carretes, señuelos y accesorios con descuento real.</li>
          <li>Precios contrastados antes de publicar y enlace directo a la tienda.</li>
          <li>Un mensaje a la semana. Sin ruido y sin spam.</li>
        </ul>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href="https://t.me/pescatch" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 rounded-xl bg-marea-action px-6 py-3 font-bold text-white transition-colors hover:opacity-90">
            Únete gratis en Telegram →
          </a>
          <Link href="/top-chollos" className="inline-flex items-center justify-center gap-2 rounded-xl border border-marea-border bg-marea-bone px-6 py-3 font-semibold text-marea-ink transition-colors hover:border-marea-action/40 hover:text-marea-action">
            Ver chollos en web
          </Link>
        </div>
        <p className="mt-4 text-xs text-marea-muted">Puedes salir del canal cuando quieras.</p>
      </div>
      <div className="mt-8 text-center text-sm text-marea-muted">
        ¿Prefieres email? <Link href="/#newsletter" className="font-medium text-marea-action hover:underline">Suscríbete al newsletter lunes 09:00</Link>
      </div>
    </div>
  )
}
