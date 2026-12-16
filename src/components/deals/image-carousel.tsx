'use client'

import { useState, type ReactNode } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, Fish, CheckCircle2 } from 'lucide-react'
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip'

interface ImageCarouselProps {
  images: string[]
  title: string
  badge?: ReactNode
  stockBadge?: ReactNode
  verifiedBadge?: boolean
}

export function ImageCarousel({ images, title, badge, stockBadge, verifiedBadge }: ImageCarouselProps) {
  const validImages = images.filter(Boolean)
  const [activeIndex, setActiveIndex] = useState(0)

  const prev = () => setActiveIndex(i => (i === 0 ? (validImages.length - 1) : i - 1))
  const next = () => setActiveIndex(i => (i === validImages.length - 1 ? 0 : i + 1))

  const mainImage = validImages[activeIndex]

  return (
    <div>
      <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-marea-border bg-marea-img-bg">
        {mainImage ? (
          <Image
            src={mainImage}
            alt={title}
            fill
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-contain p-6 mix-blend-multiply transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <Fish className="h-20 w-20 text-marea-border" />
          </div>
        )}

        {badge && <div className="absolute left-4 top-4">{badge}</div>}
        {stockBadge && <div className="absolute right-4 top-4">{stockBadge}</div>}

        {verifiedBadge && (
          <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-marea-success/25 bg-white/95 px-3 py-1.5 text-xs font-bold text-marea-success">
            <CheckCircle2 className="h-3 w-3" />
            Precio verificado
          </div>
        )}

        {validImages.length > 1 && (
          <>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={e => { e.preventDefault(); prev() }}
                  className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-marea-border bg-white/90 opacity-0 transition-opacity group-hover:opacity-100"
                  aria-label="Imagen anterior">
                  <ChevronLeft className="h-5 w-5 text-marea-ink" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Anterior</TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  onClick={e => { e.preventDefault(); next() }}
                  className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-marea-border bg-white/90 opacity-0 transition-opacity group-hover:opacity-100"
                  aria-label="Siguiente imagen">
                  <ChevronRight className="h-5 w-5 text-marea-ink" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Siguiente</TooltipContent>
            </Tooltip>

            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
              {validImages.map((_, i) => (
                <button
                  key={i}
                  onClick={e => { e.preventDefault(); setActiveIndex(i) }}
                  className={`h-2 w-2 rounded-full transition-all duration-200 ${i === activeIndex ? 'scale-125 bg-marea-action' : 'bg-marea-ink/20'}`}
                  aria-label={`Imagen ${i + 1} de ${validImages.length}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {validImages.length > 1 && (
        <div className="scrollbar-hide mt-3 flex gap-3 overflow-x-auto pb-2">
          {validImages.map((img, i) => (
            <Tooltip key={i}>
              <TooltipTrigger asChild>
                <button
                  onClick={e => { e.preventDefault(); setActiveIndex(i) }}
                  className={`relative h-20 w-20 flex-shrink-0 cursor-pointer overflow-hidden rounded-xl bg-marea-img-bg transition-transform duration-200 hover:scale-105 ${i === activeIndex ? 'border-2 border-marea-action' : 'border-2 border-marea-border'}`}
                  aria-label={`Imagen ${i + 1}`}>
                  <Image src={img} alt={`${title} ${i + 1}`} fill sizes="80px" className="object-cover" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="top">Imagen {i + 1}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      )}
    </div>
  )
}
