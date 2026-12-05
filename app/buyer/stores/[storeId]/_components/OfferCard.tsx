import Link from 'next/link'
import type { BuyerProductCardView } from '@/lib/types'
import { productHref } from '../_lib/storeShowcase'
import { DiscountBadge } from './DiscountBadge'
import { PriceLine } from './PriceLine'
import { ProductThumb } from './ProductThumb'
import { QuickAddButton } from './QuickAddButton'

export type OfferCardProps = { product: BuyerProductCardView }

export function OfferCard({ product }: OfferCardProps) {
  return (
    <article className="w-[44%] lg:w-[30%] shrink-0 snap-start flex flex-col overflow-hidden rounded-[20px] border border-(--line) bg-(--bg-2)">
      <Link href={productHref(product)} className="relative block aspect-square" aria-label={product.name}>
        <ProductThumb productId={product.id} imageUrl={product.imageUrl} alt={product.name} sizes="(min-width: 1024px) 240px, 44vw" />
        <DiscountBadge product={product} className="absolute top-2.5 left-2.5" />
      </Link>
      <div className="flex flex-col gap-2 p-3">
        <Link href={productHref(product)} className="text-[13px] font-semibold text-(--ink-1) line-clamp-1">
          {product.name}
        </Link>
        <div className="flex items-end justify-between gap-2">
          <PriceLine price={product.price} compareAtPrice={product.compareAtPrice} currency={product.currency} size="sm" />
          <QuickAddButton product={product} />
        </div>
      </div>
    </article>
  )
}
