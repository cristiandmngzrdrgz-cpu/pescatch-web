'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface SearchPaginationProps {
  currentPage: number
  totalPages: number
  total: number
  pageSize: number
  basePath?: string
}

export function SearchPagination({ currentPage, totalPages, total, pageSize, basePath }: SearchPaginationProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  if (totalPages <= 1) return null

  const goToPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('page', String(page))
    router.push(`${basePath || '/search'}?${params.toString()}`)
  }

  const start = Math.min((currentPage - 1) * pageSize + 1, total)
  const end = Math.min(currentPage * pageSize, total)

  return (
    <div className="mt-6 flex items-center justify-between rounded-xl border border-marea-border bg-marea-paper px-5 py-4">
      <p className="text-sm text-marea-muted">
        {start}–{end} de {total}
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost" size="sm"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage <= 1}
          className="h-8 w-8 rounded-lg p-0 text-marea-muted hover:text-marea-ink"
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        {Array.from({ length: totalPages }, (_, i) => i + 1)
          .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
          .map((p, idx, arr) => (
            <span key={p} className="flex items-center">
              {idx > 0 && arr[idx - 1] !== p - 1 && <span className="px-1 text-marea-muted">...</span>}
              <Button
                variant="ghost" size="sm"
                onClick={() => goToPage(p)}
                className={`h-8 min-w-[32px] rounded-lg px-2 text-sm font-medium ${p === currentPage ? 'bg-marea-action/10 text-marea-action' : 'text-marea-muted hover:text-marea-ink'}`}
              >
                {p}
              </Button>
            </span>
          ))}
        <Button
          variant="ghost" size="sm"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage >= totalPages}
          className="h-8 w-8 rounded-lg p-0 text-marea-muted hover:text-marea-ink"
          aria-label="Página siguiente"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
