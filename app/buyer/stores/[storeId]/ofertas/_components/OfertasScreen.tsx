import { Ambient } from '@/components/Ambient'
import type { BuyerProductCardView, BuyerStoreView } from '@/lib/types'
import { selectOffers, storeHref } from '../../_lib/storeShowcase'
import { OfferCountdownBoxes } from '../../_components/OfferCountdown'
import { StoreNotFound } from '../../_components/StoreNotFound'
import { StoreSubpageHeader } from '../../_components/StoreSubpageHeader'
import { OfferListRow } from './OfferListRow'

export type OfertasScreenProps = { store: BuyerStoreView | null; products: BuyerProductCardView[] }

export function OfertasScreen({ store, products }: OfertasScreenProps) {
  if (!store) {
    return (
      <>
        <Ambient />
        <div className="stage screen-enter">
          <StoreNotFound />
        </div>
      </>
    )
  }

  const offers = selectOffers(products)

  return (
    <>
      <Ambient />
      <div className="stage screen-enter">
        <StoreSubpageHeader title={`Ofertas · ${offers.length}`} subtitle={store.name} backHref={storeHref(store.id)} />

        <div className="mx-auto w-full max-w-3xl px-5 pt-5 pb-32 flex flex-col gap-5 reveal d1">
          <div className="store-countdown-banner flex flex-col gap-3 p-4">
            <span className="font-mono text-[11px] font-bold tracking-[0.18em] text-brand-300 uppercase">Termina en</span>
            <OfferCountdownBoxes />
          </div>

          {offers.length === 0 ? (
            <p className="text-[13px] text-(--ink-3) text-center py-10">Esta tienda no tiene ofertas activas.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {offers.map((p) => (
                <OfferListRow key={p.id} product={p} />
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  )
}
