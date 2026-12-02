import { LiveFeedScreen } from './_components/LiveFeedScreen'
import { getActiveLiveOrder, getLiveById, getLiveProducts } from '@/lib/liveActions'
import { getFollowingStatus, getSellerProfile, getStoreBySlug, type StoreCardResponse } from '@/lib/buyerStoreActions'
import { resolveLiveHeader } from './_lib/liveHeader'

export default async function BuyerLiveDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [live, productsResult, initialOrder] = await Promise.all([
    getLiveById(id),
    getLiveProducts(id),
    getActiveLiveOrder(id),
  ])

  // getLiveById collapses "not found" and transient backend/auth failures into
  // the same null — logged here so an outage is at least visible server-side.
  // The screen itself shows a graceful fallback instead of silently redirecting
  // the buyer away, since we can't tell "gone" from "temporarily unreachable".
  if (!live) console.error('BuyerLiveDetailPage: getLiveById returned null for live', id)

  const products = productsResult.ok ? productsResult.products : []

  // Header: lives carry only sellerId. The public seller profile gives name,
  // avatar and (when open) the store slug; Follow lives at store level, so the
  // store card is needed for its id. Any failure degrades to no Follow — never
  // to a broken player.
  const profile = live ? await getSellerProfile(live.sellerId) : null
  let storeCard: StoreCardResponse | null = null
  let initialFollowing = false
  if (profile?.store) {
    storeCard = await getStoreBySlug(profile.store.slug)
    if (storeCard) initialFollowing = await getFollowingStatus(storeCard.id)
  }
  const { seller, store } = resolveLiveHeader(profile, storeCard)

  return (
    <LiveFeedScreen
      live={live}
      products={products}
      seller={seller}
      store={store}
      initialFollowing={initialFollowing}
      initialOrder={initialOrder}
    />
  )
}
