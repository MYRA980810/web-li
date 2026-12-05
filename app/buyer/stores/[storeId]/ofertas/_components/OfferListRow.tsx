import Link from 'next/link'
import type { BuyerProductCardView } from '@/lib/types'
import { productHref, soldPercent } from '../../_lib/storeShowcase'
import { DiscountBadge } from '../../_components/DiscountBadge'
import { PriceLine } from '../../_components/PriceLine'
import { ProductThumb } from '../../_components/ProductThumb'
import { QuickAddButton } from '../../_components/QuickAddButton'

export type OfferListRowProps = { product: BuyerProductCardView }

export function OfferListRow({ product }: OfferListRowProps) {
  const pct = soldPercent(product.soldCount, product.availableQuantity)
  return (
    <li className="flex gap-3 rounded-[20px] border border-(--line) bg-white/[0.03] p-3">
      <Link href={productHref(product)} className="relative size-24 shrink-0 overflow-hidden rounded-[14px]" aria-label={product.name}>
        <ProductThumb productId={product.id} imageUrl={product.imageUrl} alt={product.name} sizes="96px" />
        <DiscountBadge product={product} className="absolute top-1.5 left-1.5" />
      </Link>
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <Link href={productHref(product)} className="text-[14px] font-semibold text-(--ink-0) line-clamp-1">
          {product.name}
        </Link>
        <PriceLine price={product.price} compareAtPrice={product.compareAtPrice} currency={product.currency} size="sm" />
        <div className="mt-auto flex items-end gap-3">
          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
            <div
              className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label="Porcentaje vendido"
            >
              <div className="store-sold-progress-fill h-full rounded-full" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-[11px] text-(--ink-3)">
              {pct}% vendido · quedan {product.availableQuantity}
            </span>
          </div>
          <QuickAddButton product={product} />
        </div>
      </div>
    </li>
  )
}
