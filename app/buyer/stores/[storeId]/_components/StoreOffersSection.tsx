import Link from 'next/link'
import type { BuyerProductCardView } from '@/lib/types'
import { offersHref } from '../_lib/storeShowcase'
import { OfferCard } from './OfferCard'
import { OfferCountdownPill } from './OfferCountdown'

export type StoreOffersSectionProps = { storeId: string; offers: BuyerProductCardView[] }

export function StoreOffersSection({ storeId, offers }: StoreOffersSectionProps) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby="store-offers-title">
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <h2 id="store-offers-title" className="font-display font-bold text-[19px] text-(--ink-0)">
            Ofertas de la tienda
          </h2>
          <OfferCountdownPill />
        </div>
        <Link href={offersHref(storeId)} className="shrink-0 text-[13px] font-semibold text-brand-400 hover:text-brand-300">
          Ver todas ›
        </Link>
      </div>
      <div className="-mx-5 px-5 scroll-px-5 flex gap-3 overflow-x-auto snap-x scrollbar-hide">
        {offers.map((p) => (
          <OfferCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  )
}
