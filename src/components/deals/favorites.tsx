'use client'

import { useState } from 'react'
import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/button'

const FAVORITES_KEY = 'pescatch_favorites'

export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  })

  const toggle = (dealId: string) => {
    setFavorites(prev => {
      const next = prev.includes(dealId)
        ? prev.filter(id => id !== dealId)
        : [...prev, dealId]
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(next))
      return next
    })
  }

  const isFavorite = (dealId: string) => favorites.includes(dealId)

  return { favorites, toggle, isFavorite }
}

interface FavoriteButtonProps {
  dealId: string
}

export function FavoriteButton({ dealId }: FavoriteButtonProps) {
  const { isFavorite, toggle } = useFavorites()
  const active = isFavorite(dealId)

  return (
    <Button
      variant="outline"
      size="sm"
      className={`h-11 flex-1 rounded-xl ${active ? 'border-red-500 bg-red-50 text-red-600' : 'border-marea-border bg-marea-paper text-marea-ink hover:border-red-300 hover:text-red-600'}`}
      onClick={() => toggle(dealId)}
    >
      <Heart className={`mr-1.5 h-4 w-4 ${active ? 'fill-red-600' : ''}`} />
      {active ? 'Guardado' : 'Favorito'}
    </Button>
  )
}
