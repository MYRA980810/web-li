import { Ambient } from '@/components/Ambient'
import { getStoreById } from '@/lib/buyerStoreActions'
import { getProductsByStore } from '@/lib/buyerProductActions'
import { toBuyerStoreView, toBuyerProductCardView } from '@/lib/buyerViewMappers'
import { storeHref } from '../_lib/storeShowcase'
import { StoreNotFound } from '../_components/StoreNotFound'
import { StoreSubpageHeader } from '../_components/StoreSubpageHeader'
import { CatalogoCompletoScreen } from './_components/CatalogoCompletoScreen'

function firstParam(value: string | string[] | undefined): string | null {
  const v = Array.isArray(value) ? value[0] : value
  return v && v.trim() ? v : null
}

export default async function BuyerStoreCatalogPage({
  params,
  searchParams,
}: {
  params: Promise<{ storeId: string }>
  searchParams: Promise<{ category?: string | string[]; q?: string | string[] }>
}) {
  const [{ storeId }, query] = await Promise.all([params, searchParams])
  const [storeResponse, products] = await Promise.all([getStoreById(storeId), getProductsByStore(storeId)])

  const store = storeResponse ? toBuyerStoreView(storeResponse) : null
  const productCards = products.map((p) => toBuyerProductCardView(p, store?.name ?? ''))

  return (
    <>
      <Ambient />
      {/* Fixed-height shell: header, search and category sidebar stay put; only the product grid scrolls. */}
      <div className={`stage screen-enter${store ? ' h-dvh overflow-hidden flex flex-col' : ''}`}>
        {store ? (
          <>
            <StoreSubpageHeader title="Catálogo" subtitle={store.name} backHref={storeHref(store.id)} />
            <CatalogoCompletoScreen
              store={store}
              products={productCards}
              initialCategory={firstParam(query.category)}
              initialQuery={firstParam(query.q) ?? ''}
            />
          </>
        ) : (
          <StoreNotFound />
        )}
      </div>
    </>
  )
}
