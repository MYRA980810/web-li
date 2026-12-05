import type { BuyerProductCardView } from '@/lib/types'
import { discountBadgeText } from '../_lib/storeShowcase'

export type DiscountBadgeProps = { product: BuyerProductCardView; className?: string }

export function DiscountBadge({ product, className = '' }: DiscountBadgeProps) {
  const text = discountBadgeText(product)
  if (!text) return null
  return <span className={`store-discount-badge ${className}`}>{text}</span>
}
