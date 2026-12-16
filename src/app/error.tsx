'use client'

import { useEffect } from 'react'
import Link from 'next/link'
import { Fish } from 'lucide-react'

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-marea-discount/10">
          <Fish className="h-8 w-8 text-marea-discount" />
        </div>
        <h1 className="mb-3 font-display text-2xl font-bold text-marea-ink">Algo salió mal</h1>
        <p className="mb-6 text-sm leading-relaxed text-marea-muted">
          Ha ocurrido un error inesperado. Puedes intentarlo de nuevo o volver al inicio.
        </p>
        <div className="flex justify-center gap-3">
          <button
            onClick={reset}
            className="rounded-xl bg-marea-action px-6 py-2.5 text-sm font-semibold text-white transition-all hover:opacity-90"
          >
            Intentar de nuevo
          </button>
          <Link
            href="/"
            className="rounded-xl border border-marea-border bg-marea-paper px-6 py-2.5 text-sm font-semibold text-marea-ink transition-all hover:border-marea-action/40 hover:text-marea-action"
          >
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  )
}
