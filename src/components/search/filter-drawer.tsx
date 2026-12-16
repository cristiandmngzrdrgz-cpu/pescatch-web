'use client'

import { useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'

export function FilterDrawer({ children, activeCount = 0 }: { children: React.ReactNode; activeCount?: number }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Desktop: show directly */}
      <div className="hidden md:block">{children}</div>

      {/* Mobile: trigger button */}
      <div className="md:hidden">
        <button
          onClick={() => setOpen(true)}
          className={`flex w-full items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${activeCount > 0 ? 'border-marea-action/40 bg-marea-paper text-marea-action' : 'border-marea-border bg-marea-paper text-marea-ink'}`}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filtros
          {activeCount > 0 && (
            <span className="ml-auto rounded-full bg-marea-action/10 px-2 py-0.5 text-xs font-bold text-marea-action">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile: overlay drawer */}
      {open && (
        <div className="fixed inset-0 z-[60] md:hidden">
          <div
            className="absolute inset-0 bg-marea-navy/50"
            onClick={() => setOpen(false)}
          />
          <div className="absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-2xl border border-marea-border bg-marea-paper p-5 pb-8 shadow-[0_-10px_40px_rgba(11,26,48,0.2)]">
            <div className="mb-5 flex items-center justify-between">
              <span className="text-sm font-bold text-marea-ink">Filtros</span>
              <button
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-marea-bone"
              >
                <X className="h-4 w-4 text-marea-muted" />
              </button>
            </div>
            <div className="space-y-5">
              {children}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
