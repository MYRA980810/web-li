import Link from 'next/link'
import type { BuyerProductCardView } from '@/lib/types'
import { productHref } from '../../_lib/storeShowcase'
import { DiscountBadge } from '../../_components/DiscountBadge'
import { FavoriteButton } from '../../_components/FavoriteButton'
import { PriceLine } from '../../_components/PriceLine'
import { ProductThumb } from '../../_components/ProductThumb'
import { QuickAddButton } from '../../_components/QuickAddButton'

export type CatalogProductTileProps = { product: BuyerProductCardView }

export function CatalogProductTile({ product }: CatalogProductTileProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-[20px] border border-(--line) bg-(--bg-2)">
      <div className="relative aspect-square">
        <Link href={productHref(product)} className="absolute inset-0" aria-label={product.name}>
          <ProductThumb productId={product.id} imageUrl={product.imageUrl} alt={product.name} sizes="(min-width: 1024px) 240px, 40vw" />
        </Link>
        <DiscountBadge product={product} className="absolute top-2 left-2 z-[1] pointer-events-none" />
        {product.isLive && (
          <span className="absolute bottom-2 left-2 z-[1] live-badge pointer-events-none">
            <span className="dot" />
            Live
          </span>
        )}
        <FavoriteButton productId={product.id} />
      </div>
      <div className="flex flex-col gap-1.5 p-2.5">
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
