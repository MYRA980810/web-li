import { formatMxn } from '@/lib/format'

export type PriceLineProps = {
  price: number
  compareAtPrice: number | null
  currency: string
  size?: 'sm' | 'md'
}

export function PriceLine({ price, compareAtPrice, currency, size = 'md' }: PriceLineProps) {
  const showCompare = compareAtPrice != null && compareAtPrice > price
  return (
    <span className="flex flex-col min-w-0">
      <span className={`font-display font-bold text-(--ink-0) ${size === 'sm' ? 'text-[14px]' : 'text-[16px]'}`}>
        {formatMxn(price)} {currency}
      </span>
      {showCompare && (
        <span className="text-[11px] text-(--ink-3) line-through">
          {formatMxn(compareAtPrice)} {currency}
        </span>
      )}
    </span>
  )
}
