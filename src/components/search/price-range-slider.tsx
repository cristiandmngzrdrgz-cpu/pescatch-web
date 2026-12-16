'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useTransition, useCallback } from 'react'
import * as Slider from '@radix-ui/react-slider'

interface PriceRangeSliderProps {
  min: number
  max: number
  step?: number
  basePath?: string
}

export function PriceRangeSlider({ min, max, step = 5, basePath = '/search' }: PriceRangeSliderProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isPending, startTransition] = useTransition()

  const currentMin = Number(searchParams.get('minPrice')) || min
  const currentMax = Number(searchParams.get('maxPrice')) || max

  const [value, setValue] = useState<[number, number]>([currentMin, currentMax])

  const updateUrl = useCallback((newMin: number, newMax: number) => {
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString())
      if (newMin > min) params.set('minPrice', String(newMin))
      else params.delete('minPrice')
      if (newMax < max) params.set('maxPrice', String(newMax))
      else params.delete('maxPrice')
      params.delete('page')
      router.push(`${basePath}?${params.toString()}`, { scroll: false })
    })
  }, [router, searchParams, min, max, basePath])

  const handleValueCommit = (newValue: number[]) => {
    updateUrl(newValue[0], newValue[1])
  }

  return (
    <div className="w-full max-w-xs">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-marea-muted">
          {value[0]}€
        </span>
        <span className="text-xs font-medium text-marea-muted">
          {value[1]}€
        </span>
      </div>
      <Slider.Root
        className="relative flex h-5 w-full touch-none select-none items-center"
        value={value}
        onValueChange={(v) => setValue([v[0], v[1]])}
        onValueCommit={handleValueCommit}
        min={min}
        max={max}
        step={step}
        minStepsBetweenThumbs={1}
      >
        <Slider.Track className="relative h-1.5 grow rounded-full bg-marea-border">
          <Slider.Range className="absolute h-full rounded-full bg-marea-action" />
        </Slider.Track>
        <Slider.Thumb
          className="block h-4 w-4 rounded-full bg-marea-action shadow-md transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-marea-action/40"
          aria-label="Precio mínimo"
        />
        <Slider.Thumb
          className="block h-4 w-4 rounded-full bg-marea-action shadow-md transition-transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-marea-action/40"
          aria-label="Precio máximo"
        />
      </Slider.Root>
      {isPending && (
        <div className="mt-1 text-center text-xs text-marea-action">
          Actualizando...
        </div>
      )}
    </div>
  )
}
