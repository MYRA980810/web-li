import Link from 'next/link'
import type { RankedProduct } from '../_lib/storeShowcase'
import { productHref } from '../_lib/storeShowcase'
import { PriceLine } from './PriceLine'
import { ProductThumb } from './ProductThumb'
import { QuickAddButton } from './QuickAddButton'
import { SectionHeading } from './SectionHeading'

export type BestSellersSectionProps = { ranked: RankedProduct[] }

export function BestSellersSection({ ranked }: BestSellersSectionProps) {
  return (
    <section className="flex flex-col gap-3">
      {/* "Este mes" is a label only: the counts are all-time (see storeShowcaseMocks). */}
      <SectionHeading title="Más vendidos" aside={<span className="text-[12px] text-(--ink-3)">Este mes</span>} />
      <ol className="flex flex-col gap-2.5">
        {ranked.map(({ rank, product, sold }) => (
          <li key={product.id} className="flex items-center gap-3 rounded-[20px] border border-(--line) bg-white/[0.03] p-3">
            <span className={`w-5 shrink-0 text-center font-display font-bold text-[17px] ${rank <= 3 ? 'text-[#fbbf6b]' : 'text-(--ink-3)'}`}>
              {rank}
            </span>
            <Link href={productHref(product)} className="relative size-16 shrink-0 overflow-hidden rounded-[14px]" aria-label={product.name}>
              <ProductThumb productId={product.id} imageUrl={product.imageUrl} alt={product.name} sizes="64px" />
            </Link>
            <Link href={productHref(product)} className="flex-1 min-w-0 flex flex-col gap-0.5">
              <span className="text-[14px] font-semibold text-(--ink-0) truncate">{product.name}</span>
              <span className="text-[12px] text-(--ink-3)">{sold.toLocaleString('es-MX')} vendidos</span>
              <PriceLine price={product.price} compareAtPrice={null} currency={product.currency} size="sm" />
            </Link>
            <QuickAddButton product={product} tone="ghost" />
          </li>
        ))}
      </ol>
    </section>
  )
}
