'use client'

import { ShoppingCart } from 'lucide-react'
import { trackDealClick } from '@/lib/analytics'

interface MobileCtaButtonProps {
  href: string
  storeName: string
  price: string
  dealId: string
  category: string
  discountPercent: number
}

export function MobileCtaButton({ href, storeName, price, dealId, category, discountPercent }: MobileCtaButtonProps) {
  return (
    <div className="bg-gradient-to-t from-marea-bone via-marea-bone/95 to-transparent pt-6">
      <div className="px-4 pb-4 pt-1">
        <a
          href={href}
          target="_blank"
          rel="nofollow sponsored"
          onClick={() => trackDealClick(dealId, storeName, category)}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-marea-action text-base font-semibold text-white shadow-[0_6px_20px_rgba(14,116,144,0.28)] transition-colors duration-300 hover:bg-[#0B5E75] active:scale-95"
        >
          <ShoppingCart className="h-5 w-5" />
          {discountPercent >= 30 ? 'Chollazo — ' : ''}Comprar en {storeName} — {price}
        </a>
      </div>
    </div>
  )
}
