'use client'

import Link from 'next/link'
import { Fish, Anchor, Wind, Target, Backpack } from 'lucide-react'

const SUGGESTED = [
  { href: '/categories/carretes', label: 'Carretes', icon: 'Anchor' },
  { href: '/categories/canas', label: 'Cañas', icon: 'Wind' },
  { href: '/categories/senuelos', label: 'Señuelos', icon: 'Target' },
  { href: '/categories/accesorios', label: 'Accesorios', icon: 'Backpack' },
]

const iconMap: Record<string, React.ReactNode> = {
  Anchor: <Anchor className="h-4 w-4" />,
  Wind: <Wind className="h-4 w-4" />,
  Target: <Target className="h-4 w-4" />,
  Backpack: <Backpack className="h-4 w-4" />,
}

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-marea-border bg-marea-paper">
          <Fish className="h-8 w-8 text-marea-action" />
        </div>
        <div className="mb-2 font-display text-6xl font-bold text-marea-border">404</div>
        <h1 className="mb-3 font-display text-2xl font-bold text-marea-ink">Página no encontrada</h1>
        <p className="mx-auto mb-8 max-w-xs text-sm leading-relaxed text-marea-muted">
          El chollo o la página que buscas no existe o ha sido eliminada.
        </p>

        <div className="mb-8">
          <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-marea-muted">Explora por categoría</p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {SUGGESTED.map((item) => (
              <Link key={item.href} href={item.href}
                className="inline-flex items-center gap-1.5 rounded-full border border-marea-border bg-marea-paper px-3.5 py-2 text-xs font-semibold text-marea-muted transition-all duration-200 hover:border-marea-action/50 hover:text-marea-action">
                {iconMap[item.icon]}
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <Link
          href="/"
          className="inline-block rounded-xl bg-marea-action px-6 py-2.5 text-sm font-semibold text-white transition-all hover:opacity-90"
        >
          Ir al inicio
        </Link>
      </div>
    </div>
  )
}
