import { Ambient } from '@/components/Ambient'
import type { BuyerProductCardView, BuyerStoreView } from '@/lib/types'
import { groupCategories, rankBestSellers, selectOffers } from '../_lib/storeShowcase'
import { getMockMonthlySoldCount, selectMockFeaturedProducts } from '../_lib/storeShowcaseMocks'
import { BestSellersSection } from './BestSellersSection'
import { FeaturedCarousel } from './FeaturedCarousel'
import { StoreCatalogCard } from './StoreCatalogCard'
import { StoreNotFound } from './StoreNotFound'
import { StoreOffersSection } from './StoreOffersSection'
import { StoreSearchForm } from './StoreSearchForm'
import { StoreShowcaseHeader } from './StoreShowcaseHeader'
import { BackButton } from './BackButton'

export type TiendaBuyerScreenProps = { store: BuyerStoreView | null; products: BuyerProductCardView[] }

/** Store "escaparate continuo": featured, offers, best sellers and a catalog entry point. */
export function TiendaBuyerScreen({ store, products }: TiendaBuyerScreenProps) {
  if (!store) {
    return (
      <>
        <Ambient />
        <div className="stage screen-enter">
          <div className="buyer-store-top-bar">
            <BackButton fallbackHref="/buyer/buscar" />
          </div>
          <StoreNotFound />
        </div>
      </>
    )
  }

  const featured = selectMockFeaturedProducts(products)
  const offers = selectOffers(products)
  const bestSellers = rankBestSellers(products, getMockMonthlySoldCount)
  const categories = groupCategories(products)

  return (
    <>
      <Ambient />
      <div className="stage screen-enter">
        <StoreShowcaseHeader store={store} productCount={products.length} />

        <div className="mx-auto w-full max-w-3xl px-5 pt-4 pb-32 flex flex-col gap-8 reveal d1">
          <StoreSearchForm storeId={store.id} storeName={store.name} />

          {products.length === 0 ? (
            <p className="text-[13px] text-(--ink-3) text-center py-10">Esta tienda todavía no tiene productos.</p>
          ) : (
            <>
              {featured.length > 0 && <FeaturedCarousel items={featured} />}
              {offers.length > 0 && <StoreOffersSection storeId={store.id} offers={offers} />}
              {bestSellers.length > 0 && <BestSellersSection ranked={bestSellers} />}
              <StoreCatalogCard storeId={store.id} productCount={products.length} categories={categories} />
            </>
          )}
        </div>
      </div>
    </>
  )
}
