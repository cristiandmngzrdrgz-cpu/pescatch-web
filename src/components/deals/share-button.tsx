'use client'

import { Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

export function ShareButton({ url, title }: { url: string; title: string }) {
  const handleShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      await navigator.share({ title, url }).catch(() => {})
    } else {
      await navigator.clipboard.writeText(url)
      toast.success('Enlace copiado al portapapeles')
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleShare}
      className="h-11 flex-1 rounded-xl border-marea-border bg-marea-paper text-marea-ink transition-colors duration-200 hover:border-marea-action/50 hover:text-marea-action"
    >
      <Share2 className="mr-1.5 h-4 w-4" />
      Compartir
    </Button>
  )
}
